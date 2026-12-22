import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Notification } from '../models/Notification.js';
import { Order } from '../models/Order.js';
import { ScrapOffer } from '../models/ScrapOffer.js';
import { ScrapRequest } from '../models/ScrapRequest.js';
import { emitToUser } from '../sockets/socketManager.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const submitOfferSchema = z.object({
  scrapRequestId: z.string().min(1),
  offeredRatePerKg: z.coerce.number().min(0.5),
  pickupCharges: z.coerce.number().min(0).default(0),
  pickupAvailability: z.string().trim().min(2),
  expiresInHours: z.coerce.number().min(1).max(168).default(24),
  conditions: z.string().optional().default(''),
});

const router = Router();
router.use(authenticate);

router.post(
  '/',
  authorize('dealer'),
  validate(submitOfferSchema),
  asyncHandler(async (req, res) => {
    const dealer = await DealerProfile.findOne({ userId: req.user._id });
    if (!dealer) throw new ApiError(404, 'Dealer profile not found');
    if (dealer.verificationStatus !== 'approved') {
      throw new ApiError(403, 'Only approved dealers can submit offers');
    }

    const scrapRequest = await ScrapRequest.findById(req.body.scrapRequestId);
    if (!scrapRequest) throw new ApiError(404, 'Scrap request not found');
    if (!['open', 'offers_received'].includes(scrapRequest.status)) {
      throw new ApiError(400, 'This scrap request is no longer accepting offers');
    }

    const existingActive = await ScrapOffer.findOne({
      scrapRequestId: scrapRequest._id,
      dealerId: dealer._id,
      status: 'pending',
    });
    if (existingActive) {
      throw new ApiError(409, 'You already have a pending offer on this request');
    }

    const grossAmount = Math.round(req.body.offeredRatePerKg * scrapRequest.totalEstimatedWeightKg);
    const netPayment = Math.max(0, grossAmount - req.body.pickupCharges);

    const offer = await ScrapOffer.create({
      scrapRequestId: scrapRequest._id,
      dealerId: dealer._id,
      offeredRatePerKg: req.body.offeredRatePerKg,
      estimatedWeightKg: scrapRequest.totalEstimatedWeightKg,
      grossAmount,
      pickupCharges: req.body.pickupCharges,
      netPayment,
      pickupAvailability: req.body.pickupAvailability,
      expiresAt: new Date(Date.now() + req.body.expiresInHours * 60 * 60 * 1000),
      conditions: req.body.conditions,
      status: 'pending',
    });

    if (scrapRequest.status === 'open') {
      scrapRequest.status = 'offers_received';
      await scrapRequest.save();
    }

    await Notification.create({
      userId: scrapRequest.customerId,
      category: 'offer',
      title: 'New Dealer Offer Received',
      message: `${dealer.businessName} offered ₹${netPayment} net for ${scrapRequest.requestCode}`,
      relatedEntityType: 'ScrapOffer',
      relatedEntityId: offer._id.toString(),
    }).catch(() => {});

    emitToUser(scrapRequest.customerId.toString(), 'new_offer', {
      requestId: scrapRequest._id,
      offerId: offer._id,
      dealerName: dealer.businessName,
      netPayment,
    });

    return sendResponse(res, 201, 'Offer submitted successfully', { offer });
  })
);

router.get(
  '/request/:requestId',
  asyncHandler(async (req, res) => {
    const scrapRequest = await ScrapRequest.findById(req.params.requestId);
    if (!scrapRequest) throw new ApiError(404, 'Scrap request not found');
    if (
      req.user.role !== 'admin' &&
      scrapRequest.customerId.toString() !== req.user._id.toString()
    ) {
      throw new ApiError(403, 'Forbidden');
    }

    const sortParam = req.query.sort || 'net';
    const sortObj =
      sortParam === 'availability'
        ? { pickupAvailability: 1 }
        : { netPayment: -1, createdAt: -1 };

    const offers = await ScrapOffer.find({ scrapRequestId: scrapRequest._id })
      .populate(
        'dealerId',
        'businessName dealerType verificationStatus ratingAverage reviewCount address.locality address.city location'
      )
      .sort(sortObj);

    return sendResponse(res, 200, 'Offers fetched for comparison', {
      scrapRequest,
      offers,
    });
  })
);

router.get(
  '/my',
  authorize('dealer'),
  asyncHandler(async (req, res) => {
    const dealer = await DealerProfile.findOne({ userId: req.user._id });
    if (!dealer) throw new ApiError(404, 'Dealer profile not found');

    const filter = { dealerId: dealer._id };
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const offers = await ScrapOffer.find(filter)
      .populate('scrapRequestId', 'requestCode title totalEstimatedWeightKg status')
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Dealer offers fetched', { offers });
  })
);

/**
 * Atomic offer acceptance: locks the ScrapRequest with findOneAndUpdate
 * so simultaneous acceptance of two offers on the same request cannot succeed.
 */
router.post(
  '/:id/accept',
  authorize('customer', 'admin'),
  asyncHandler(async (req, res) => {
    const offer = await ScrapOffer.findById(req.params.id);
    if (!offer) throw new ApiError(404, 'Offer not found');
    if (offer.status !== 'pending') {
      throw new ApiError(409, `Offer is already ${offer.status}`);
    }
    if (offer.expiresAt < new Date()) {
      offer.status = 'expired';
      await offer.save();
      throw new ApiError(400, 'This offer has expired');
    }

    const scrapRequest = await ScrapRequest.findOneAndUpdate(
      {
        _id: offer.scrapRequestId,
        ...(req.user.role !== 'admin' ? { customerId: req.user._id } : {}),
        status: { $in: ['open', 'offers_received'] },
      },
      { $set: { status: 'accepted' } },
      { new: true }
    );

    if (!scrapRequest) {
      throw new ApiError(
        409,
        'Scrap request was not found, does not belong to you, or an offer was already accepted'
      );
    }

    offer.status = 'accepted';
    await offer.save();

    // Close all competing offers
    await ScrapOffer.updateMany(
      {
        scrapRequestId: scrapRequest._id,
        _id: { $ne: offer._id },
        status: 'pending',
      },
      { $set: { status: 'rejected' } }
    );

    const dealer = await DealerProfile.findById(offer.dealerId);
    const order = await Order.create({
      orderCode: `ORD-${crypto.randomInt(10000, 99999)}`,
      scrapRequestId: scrapRequest._id,
      offerId: offer._id,
      customerId: scrapRequest.customerId,
      dealerId: offer.dealerId,
      materialSummary: scrapRequest.items
        .map((i) => `${i.materialName} (${i.estimatedWeightKg} kg)`)
        .join(', '),
      estimatedWeightKg: offer.estimatedWeightKg,
      originalRatePerKg: offer.offeredRatePerKg,
      originalGrossValue: offer.grossAmount,
      pickupCharge: offer.pickupCharges,
      originalNetPayment: offer.netPayment,
      status: 'OFFER_ACCEPTED',
      timeline: [
        {
          status: 'OFFER_ACCEPTED',
          label: 'Offer Accepted',
          description: `Accepted offer from ${dealer?.businessName || 'Dealer'}`,
          actorId: req.user._id,
        },
      ],
    });

    if (dealer) {
      await Notification.create({
        userId: dealer.userId,
        category: 'offer',
        title: 'Your Offer Was Accepted',
        message: `Order ${order.orderCode} created for ${scrapRequest.requestCode}`,
        relatedEntityType: 'Order',
        relatedEntityId: order._id.toString(),
      }).catch(() => {});

      emitToUser(dealer.userId.toString(), 'offer_accepted', {
        orderId: order._id,
        orderCode: order.orderCode,
      });
    }

    return sendResponse(res, 201, 'Offer accepted and order created', { order, offer });
  })
);

router.patch(
  '/:id/withdraw',
  authorize('dealer'),
  asyncHandler(async (req, res) => {
    const dealer = await DealerProfile.findOne({ userId: req.user._id });
    const offer = await ScrapOffer.findOne({ _id: req.params.id, dealerId: dealer?._id });
    if (!offer) throw new ApiError(404, 'Offer not found');
    if (offer.status !== 'pending') {
      throw new ApiError(400, 'Only pending offers can be withdrawn');
    }
    offer.status = 'withdrawn';
    await offer.save();
    return sendResponse(res, 200, 'Offer withdrawn', { offer });
  })
);

export default router;
