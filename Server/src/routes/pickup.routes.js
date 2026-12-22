import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Order } from '../models/Order.js';
import { Pickup } from '../models/Pickup.js';
import { ScrapRequest } from '../models/ScrapRequest.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const schedulePickupSchema = z.object({
  orderId: z.string().min(1),
  scheduledDate: z.string().min(4),
  timeSlot: z.string().min(3),
  instructions: z.string().optional().default(''),
});

const router = Router();
router.use(authenticate);

router.post(
  '/',
  authorize('customer', 'admin'),
  validate(schedulePickupSchema),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.body.orderId);
    if (!order) throw new ApiError(404, 'Order not found');
    if (req.user.role !== 'admin' && order.customerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Forbidden');
    }
    if (order.status !== 'OFFER_ACCEPTED') {
      throw new ApiError(400, 'Pickup can only be scheduled after offer acceptance');
    }

    const scrapRequest = await ScrapRequest.findById(order.scrapRequestId);
    const pickup = await Pickup.create({
      orderId: order._id,
      customerId: order.customerId,
      dealerId: order.dealerId,
      addressSnapshot: scrapRequest?.pickupAddress || {},
      scheduledDate: req.body.scheduledDate,
      timeSlot: req.body.timeSlot,
      instructions: req.body.instructions,
    });

    order.status = 'PICKUP_SCHEDULED';
    order.timeline.push({
      status: 'PICKUP_SCHEDULED',
      label: 'Pickup Scheduled',
      description: `Scheduled for ${req.body.scheduledDate} (${req.body.timeSlot})`,
      actorId: req.user._id,
    });
    await order.save();

    return sendResponse(res, 201, 'Pickup scheduled', { pickup, order });
  })
);

router.patch(
  '/:id/reschedule',
  asyncHandler(async (req, res) => {
    const pickup = await Pickup.findById(req.params.id);
    if (!pickup) throw new ApiError(404, 'Pickup not found');
    const dealer =
      req.user.role === 'dealer' ? await DealerProfile.findOne({ userId: req.user._id }) : null;
    const allowed =
      req.user.role === 'admin' ||
      pickup.customerId.toString() === req.user._id.toString() ||
      (dealer && pickup.dealerId.toString() === dealer._id.toString());
    if (!allowed) throw new ApiError(403, 'Forbidden');

    pickup.rescheduleHistory.push({
      previousDate: pickup.scheduledDate,
      previousSlot: pickup.timeSlot,
      newDate: req.body.scheduledDate,
      newSlot: req.body.timeSlot,
      changedBy: req.user._id,
    });
    pickup.scheduledDate = req.body.scheduledDate;
    pickup.timeSlot = req.body.timeSlot;
    await pickup.save();

    return sendResponse(res, 200, 'Pickup rescheduled', { pickup });
  })
);

router.patch(
  '/:id/confirm',
  authorize('dealer'),
  asyncHandler(async (req, res) => {
    const dealer = await DealerProfile.findOne({ userId: req.user._id });
    const pickup = await Pickup.findOne({ _id: req.params.id, dealerId: dealer?._id });
    if (!pickup) throw new ApiError(404, 'Pickup not found');
    pickup.dealerConfirmed = true;
    await pickup.save();
    return sendResponse(res, 200, 'Pickup confirmed by dealer', { pickup });
  })
);

export default router;
