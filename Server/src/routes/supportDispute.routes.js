import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Dispute } from '../models/Dispute.js';
import { Order } from '../models/Order.js';
import { SupportTicket } from '../models/SupportTicket.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ticketSchema = z.object({
  orderId: z.string().optional(),
  subject: z.string().trim().min(3).max(200),
  description: z.string().trim().min(5).max(2000),
  category: z.enum(['pickup', 'payment', 'account', 'dealer', 'other']).default('other'),
});

const disputeSchema = z.object({
  orderId: z.string().min(1),
  reason: z.string().trim().min(5).max(1000),
  amountInDispute: z.coerce.number().min(0).default(0),
});

export const supportRouter = Router();
supportRouter.use(authenticate);

supportRouter.post(
  '/',
  validate(ticketSchema),
  asyncHandler(async (req, res) => {
    const ticket = await SupportTicket.create({
      ticketCode: `TKT-${crypto.randomInt(10000, 99999)}`,
      userId: req.user._id,
      orderId: req.body.orderId || null,
      subject: req.body.subject,
      description: req.body.description,
      category: req.body.category,
    });
    return sendResponse(res, 201, 'Support ticket created', { ticket });
  })
);

supportRouter.get(
  '/my',
  asyncHandler(async (req, res) => {
    const tickets = await SupportTicket.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Support tickets fetched', { tickets });
  })
);

export const disputeRouter = Router();
disputeRouter.use(authenticate);

disputeRouter.post(
  '/',
  validate(disputeSchema),
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.body.orderId);
    if (!order) throw new ApiError(404, 'Order not found');

    const dealer =
      req.user.role === 'dealer' ? await DealerProfile.findOne({ userId: req.user._id }) : null;
    const isParticipant =
      req.user.role === 'admin' ||
      order.customerId.toString() === req.user._id.toString() ||
      (dealer && order.dealerId.toString() === dealer._id.toString());

    if (!isParticipant) {
      throw new ApiError(403, 'Not authorized to raise a dispute on this order');
    }

    const dispute = await Dispute.create({
      disputeCode: `DSP-${crypto.randomInt(10000, 99999)}`,
      orderId: order._id,
      raisedByUserId: req.user._id,
      againstDealerId: order.dealerId,
      reason: req.body.reason,
      amountInDispute: req.body.amountInDispute,
    });

    order.status = 'DISPUTED';
    order.timeline.push({
      status: 'DISPUTED',
      label: 'Dispute Raised',
      description: req.body.reason,
      actorId: req.user._id,
    });
    await order.save();

    return sendResponse(res, 201, 'Dispute created', { dispute });
  })
);

disputeRouter.get(
  '/my',
  asyncHandler(async (req, res) => {
    const disputes = await Dispute.find({ raisedByUserId: req.user._id }).sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Disputes fetched', { disputes });
  })
);
