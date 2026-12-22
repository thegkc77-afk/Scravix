import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { PAYMENT_METHODS } from '../constants/enums.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Order } from '../models/Order.js';
import { ScrapRequest } from '../models/ScrapRequest.js';
import { Transaction } from '../models/Transaction.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const recordPaymentSchema = z.object({
  orderId: z.string().min(1),
  paymentMethod: z.enum(PAYMENT_METHODS),
  paymentReference: z.string().trim().max(120).optional().default(''),
  resaleRevenueRecorded: z.coerce.number().min(0).optional(),
  dealerExpenseRecorded: z.coerce.number().min(0).optional(),
});

const router = Router();
router.use(authenticate);

router.post(
  '/',
  authorize('dealer', 'admin'),
  validate(recordPaymentSchema),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.body.orderId);
    if (!order) throw new ApiError(404, 'Order not found');
    if (req.user.role === 'dealer') {
      const dealer = await DealerProfile.findOne({ userId: req.user._id });
      if (!dealer || order.dealerId.toString() !== dealer._id.toString()) {
        throw new ApiError(403, 'Forbidden');
      }
    }

    if (!['WEIGHT_CONFIRMED', 'PAYMENT_PENDING'].includes(order.status)) {
      throw new ApiError(
        400,
        'Customer must confirm final weight before payment can be recorded'
      );
    }

    const finalAmount = order.revisedNetPayment ?? order.originalNetPayment;
    const weightKg = order.verifiedWeightKg ?? order.estimatedWeightKg;

    const transaction = await Transaction.create({
      receiptCode: `RCPT-${crypto.randomInt(100000, 999999)}`,
      orderId: order._id,
      customerId: order.customerId,
      dealerId: order.dealerId,
      finalAmount,
      weightKg,
      paymentMethod: req.body.paymentMethod,
      paymentReference: req.body.paymentReference,
      paymentStatus: 'reported',
      resaleRevenueRecorded: req.body.resaleRevenueRecorded ?? null,
      dealerExpenseRecorded: req.body.dealerExpenseRecorded ?? null,
    });

    order.status = 'PAYMENT_COMPLETED';
    order.timeline.push({
      status: 'PAYMENT_COMPLETED',
      label: 'Payment Recorded',
      description: `Dealer recorded ₹${finalAmount} via ${req.body.paymentMethod}.`,
      actorId: req.user._id,
    });
    await order.save();

    return sendResponse(res, 201, 'Payment recorded (pending customer confirmation)', {
      transaction,
      order,
    });
  })
);

router.patch(
  '/:id/confirm',
  authorize('customer', 'admin'),
  asyncHandler(async (req, res) => {
    const txn = await Transaction.findById(req.params.id);
    if (!txn) throw new ApiError(404, 'Transaction not found');
    if (req.user.role !== 'admin' && txn.customerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Forbidden');
    }

    txn.paymentStatus = 'mutually_confirmed';
    txn.customerConfirmedAt = new Date();
    await txn.save();

    const order = await Order.findById(txn.orderId);
    if (order && order.status === 'PAYMENT_COMPLETED') {
      order.status = 'ORDER_COMPLETED';
      order.timeline.push({
        status: 'ORDER_COMPLETED',
        label: 'Order Completed',
        description: 'Customer confirmed receipt of payment and order closed.',
        actorId: req.user._id,
      });
      await order.save();

      await ScrapRequest.updateOne(
        { _id: order.scrapRequestId },
        { $set: { status: 'completed' } }
      );
      await DealerProfile.updateOne(
        { _id: order.dealerId },
        { $inc: { completedOrdersCount: 1 } }
      );
    }

    return sendResponse(res, 200, 'Payment confirmed and order completed', {
      transaction: txn,
      order,
    });
  })
);

router.get(
  '/my',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === 'customer') filter.customerId = req.user._id;
    else if (req.user.role === 'dealer') {
      const dealer = await DealerProfile.findOne({ userId: req.user._id });
      filter.dealerId = dealer?._id;
    }
    const transactions = await Transaction.find(filter)
      .populate('orderId', 'orderCode materialSummary')
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Transactions fetched', { transactions });
  })
);

router.get(
  '/:id/receipt',
  asyncHandler(async (req, res) => {
    const txn = await Transaction.findById(req.params.id)
      .populate('orderId', 'orderCode materialSummary verifiedWeightKg')
      .populate('dealerId', 'businessName dealerType address')
      .populate('customerId', 'name');
    if (!txn) throw new ApiError(404, 'Transaction not found');
    return sendResponse(res, 200, 'Digital receipt fetched', { receipt: txn });
  })
);

export default router;
