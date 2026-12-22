import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Order } from '../models/Order.js';
import { Review } from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const reviewSchema = z.object({
  orderId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  description: z.string().trim().min(3).max(1000),
});

const router = Router();

router.get(
  '/dealer/:dealerId',
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({
      dealerId: req.params.dealerId,
      moderationStatus: 'published',
    })
      .populate('customerId', 'name')
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Dealer reviews fetched', { reviews });
  })
);

router.post(
  '/',
  authenticate,
  authorize('customer'),
  validate(reviewSchema),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.body.orderId);
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.customerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You can only review your own orders');
    }
    if (order.status !== 'ORDER_COMPLETED') {
      throw new ApiError(400, 'Reviews can only be submitted after order completion');
    }

    const existing = await Review.findOne({ orderId: order._id });
    if (existing) {
      throw new ApiError(409, 'A review has already been submitted for this order');
    }

    const review = await Review.create({
      customerId: req.user._id,
      dealerId: order.dealerId,
      orderId: order._id,
      rating: req.body.rating,
      description: req.body.description,
    });

    // Recalculate genuine rating average
    const agg = await Review.aggregate([
      { $match: { dealerId: order.dealerId, moderationStatus: 'published' } },
      {
        $group: {
          _id: '$dealerId',
          avg: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (agg[0]) {
      await DealerProfile.updateOne(
        { _id: order.dealerId },
        {
          $set: {
            ratingAverage: Math.round(agg[0].avg * 10) / 10,
            reviewCount: agg[0].count,
          },
        }
      );
    }

    return sendResponse(res, 201, 'Review submitted', { review });
  })
);

export default router;
