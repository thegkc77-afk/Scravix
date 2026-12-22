import { Router } from 'express';
import { z } from 'zod';
import { VALID_ORDER_TRANSITIONS, ORDER_STATUSES } from '../constants/enums.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Notification } from '../models/Notification.js';
import { Order } from '../models/Order.js';
import { Pickup } from '../models/Pickup.js';
import { emitToOrder, emitToUser } from '../sockets/socketManager.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().optional().default(''),
});

const weighingSchema = z.object({
  actualWeights: z
    .array(
      z.object({
        materialName: z.string().min(1),
        actualWeightKg: z.coerce.number().min(0.1),
        finalRatePerKg: z.coerce.number().min(0.5),
      })
    )
    .min(1),
  pickupCharges: z.coerce.number().min(0).default(0),
  weighingPhotoUrl: z.string().optional().default(''),
  revisionReason: z.string().optional().default(''),
});

const router = Router();
router.use(authenticate);

const assertOrderAccess = async (order, user) => {
  if (user.role === 'admin') return { isCustomer: false, isDealer: false };
  const isCustomer = order.customerId.toString() === user._id.toString();
  let isDealer = false;
  if (user.role === 'dealer') {
    const dealer = await DealerProfile.findOne({ userId: user._id });
    isDealer = Boolean(dealer && order.dealerId.toString() === dealer._id.toString());
  }
  if (!isCustomer && !isDealer) {
    throw new ApiError(403, 'Not authorized to access this order');
  }
  return { isCustomer, isDealer };
};

router.get(
  '/my',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === 'customer') {
      filter.customerId = req.user._id;
    } else if (req.user.role === 'dealer') {
      const dealer = await DealerProfile.findOne({ userId: req.user._id });
      filter.dealerId = dealer?._id;
    }
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate('dealerId', 'businessName dealerType verificationStatus')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Orders fetched', { orders });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
      .populate('dealerId', 'businessName dealerType verificationStatus userId')
      .populate('customerId', 'name email');
    if (!order) throw new ApiError(404, 'Order not found');
    await assertOrderAccess(order, req.user);
    const pickup = await Pickup.findOne({ orderId: order._id });
    return sendResponse(res, 200, 'Order details fetched', { order, pickup });
  })
);

router.patch(
  '/:id/status',
  validate(statusSchema),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found');
    await assertOrderAccess(order, req.user);

    const allowedNext = VALID_ORDER_TRANSITIONS[order.status] || [];
    if (!allowedNext.includes(req.body.status)) {
      throw new ApiError(
        400,
        `Invalid order status transition from ${order.status} to ${req.body.status}`
      );
    }

    if (order.status === 'ORDER_COMPLETED' && req.user.role !== 'admin') {
      throw new ApiError(403, 'Completed orders cannot be modified without admin review');
    }

    order.status = req.body.status;
    order.timeline.push({
      status: req.body.status,
      label: req.body.status.replace(/_/g, ' '),
      description: req.body.note || `Status updated to ${req.body.status}`,
      actorId: req.user._id,
    });
    await order.save();

    emitToOrder(order._id.toString(), 'order_status_updated', {
      orderId: order._id,
      status: order.status,
    });
    emitToUser(order.customerId.toString(), 'order_status_updated', {
      orderId: order._id,
      status: order.status,
    });

    return sendResponse(res, 200, 'Order status updated', { order });
  })
);

/**
 * Transparent weighing submission by dealer.
 * Never silently overwrites original offer — stores revised values and audit trail,
 * requiring customer confirmation before payment/completion.
 */
router.post(
  '/:id/weighing',
  authorize('dealer'),
  validate(weighingSchema),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found');
    await assertOrderAccess(order, req.user);

    if (!['COLLECTOR_ON_THE_WAY', 'SCRAP_COLLECTED', 'PICKUP_SCHEDULED'].includes(order.status)) {
      throw new ApiError(400, `Cannot submit weighing in status ${order.status}`);
    }

    const totalActualWeight = req.body.actualWeights.reduce(
      (s, w) => s + Number(w.actualWeightKg),
      0
    );
    const revisedGross = Math.round(
      req.body.actualWeights.reduce(
        (s, w) => s + Number(w.actualWeightKg) * Number(w.finalRatePerKg),
        0
      )
    );
    const revisedNet = Math.max(0, revisedGross - req.body.pickupCharges);

    const prevNet = order.revisedNetPayment ?? order.originalNetPayment;
    order.actualWeights = req.body.actualWeights;
    order.verifiedWeightKg = totalActualWeight;
    order.weighingPhotoUrl = req.body.weighingPhotoUrl;
    order.revisedGrossValue = revisedGross;
    order.revisedNetPayment = revisedNet;
    order.revisionReason = req.body.revisionReason;
    order.customerConfirmedWeight = false;
    order.status = 'SCRAP_COLLECTED';
    order.weighingAuditTrail.push({
      actorId: req.user._id,
      action: 'WEIGHING_SUBMITTED',
      previousNet: prevNet,
      newNet: revisedNet,
      note: req.body.revisionReason || 'Actual weight submitted for customer review',
    });
    order.timeline.push({
      status: 'SCRAP_COLLECTED',
      label: 'Scrap Collected & Weighed',
      description: `Verified ${totalActualWeight} kg. Revised net ₹${revisedNet} awaiting customer confirmation.`,
      actorId: req.user._id,
    });

    await order.save();

    await Notification.create({
      userId: order.customerId,
      category: 'order',
      title: 'Confirm Final Scrap Weight',
      message: `Order ${order.orderCode} weighed at ${totalActualWeight} kg (Net ₹${revisedNet}). Please review and confirm.`,
      relatedEntityType: 'Order',
      relatedEntityId: order._id.toString(),
    }).catch(() => {});

    emitToOrder(order._id.toString(), 'weighing_submitted', { orderId: order._id, revisedNet });

    return sendResponse(res, 200, 'Weighing submitted for customer confirmation', { order });
  })
);

router.post(
  '/:id/confirm-weight',
  authorize('customer', 'admin'),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found');
    await assertOrderAccess(order, req.user);

    if (order.status !== 'SCRAP_COLLECTED') {
      throw new ApiError(400, 'Order must be in SCRAP_COLLECTED state to confirm weight');
    }

    order.customerConfirmedWeight = true;
    order.status = 'WEIGHT_CONFIRMED';
    order.weighingAuditTrail.push({
      actorId: req.user._id,
      action: 'CUSTOMER_CONFIRMED_WEIGHT',
      previousNet: order.originalNetPayment,
      newNet: order.revisedNetPayment ?? order.originalNetPayment,
      note: 'Customer approved final verified weight and payout',
    });
    order.timeline.push({
      status: 'WEIGHT_CONFIRMED',
      label: 'Final Weight & Price Confirmed',
      description: 'Customer approved the final verified weight and net payout.',
      actorId: req.user._id,
    });
    await order.save();

    return sendResponse(res, 200, 'Final weight and price confirmed', { order });
  })
);

router.patch(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found');
    await assertOrderAccess(order, req.user);

    const allowed = VALID_ORDER_TRANSITIONS[order.status] || [];
    if (!allowed.includes('CANCELLED')) {
      throw new ApiError(400, `Order cannot be cancelled in status ${order.status}`);
    }

    order.status = 'CANCELLED';
    order.cancellationReason = req.body.reason || 'Cancelled by user';
    order.timeline.push({
      status: 'CANCELLED',
      label: 'Order Cancelled',
      description: order.cancellationReason,
      actorId: req.user._id,
    });
    await order.save();
    return sendResponse(res, 200, 'Order cancelled', { order });
  })
);

export default router;
