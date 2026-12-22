import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { uploadAsset } from '../config/cloudinary.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Notification } from '../models/Notification.js';
import { ScrapMaterial } from '../models/ScrapMaterial.js';
import { ScrapRequest } from '../models/ScrapRequest.js';
import { matchDealersForRequest } from '../services/matching.service.js';
import { emitToUser } from '../sockets/socketManager.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const createRequestSchema = z.object({
  title: z.string().trim().min(2).max(160),
  items: z
    .array(
      z.object({
        materialId: z.string().min(1),
        subcategory: z.string().optional().default(''),
        estimatedWeightKg: z.coerce.number().min(0.5).max(500),
        condition: z.string().optional().default('Clean & Sorted'),
        notes: z.string().optional().default(''),
      })
    )
    .min(1),
  description: z.string().optional().default(''),
  pickupAddress: z.object({
    street: z.string().trim().min(2),
    landmark: z.string().optional().default(''),
    locality: z.string().trim().min(2),
    city: z.string().trim().min(2),
    pincode: z.string().regex(/^\d{6}$/),
  }),
  coordinates: z.tuple([z.number(), z.number()]).default([85.1376, 25.5941]),
  pickupMode: z.enum(['doorstep', 'self_delivery']).default('doorstep'),
  preferredDate: z.string().optional().default(''),
  specialInstructions: z.string().optional().default(''),
  photos: z.array(z.string()).optional().default([]),
});

const router = Router();
router.use(authenticate);

// Upload scrap photos separately or inline
router.post(
  '/upload-photos',
  authorize('customer', 'admin'),
  uploadImages.array('photos', 6),
  asyncHandler(async (req, res) => {
    const files = req.files || [];
    const uploaded = await Promise.all(
      files.map((file) => uploadAsset(file, 'scravix/scrap-requests', false))
    );
    return sendResponse(res, 201, 'Photos uploaded', {
      urls: uploaded.filter(Boolean).map((u) => u.url),
    });
  })
);

router.post(
  '/',
  authorize('customer', 'admin'),
  validate(createRequestSchema),
  asyncHandler(async (req, res) => {
    const totalEstimatedWeightKg = req.body.items.reduce(
      (s, i) => s + Number(i.estimatedWeightKg),
      0
    );
    if (totalEstimatedWeightKg < 1 || totalEstimatedWeightKg > 500) {
      throw new ApiError(400, 'Total scrap weight must be between 1 kg and 500 kg');
    }

    const resolvedItems = [];
    const materialSlugs = [];
    for (const item of req.body.items) {
      const mat = await ScrapMaterial.findById(item.materialId);
      if (!mat || !mat.isActive || mat.isRestricted) {
        throw new ApiError(400, `Material unavailable or restricted: ${item.materialId}`);
      }
      materialSlugs.push(mat.slug);
      resolvedItems.push({
        materialId: mat._id,
        materialName: mat.name,
        subcategory: item.subcategory,
        estimatedWeightKg: item.estimatedWeightKg,
        condition: item.condition,
        notes: item.notes,
      });
    }

    const matchedDealers = await matchDealersForRequest({
      coordinates: req.body.coordinates,
      materialSlugs,
      totalWeightKg: totalEstimatedWeightKg,
      pickupMode: req.body.pickupMode,
      requireApprovedOnly: true,
    });

    const requestCode = `REQ-${crypto.randomInt(10000, 99999)}`;
    const scrapRequest = await ScrapRequest.create({
      requestCode,
      customerId: req.user._id,
      title: req.body.title,
      items: resolvedItems,
      totalEstimatedWeightKg,
      photos: req.body.photos,
      description: req.body.description,
      pickupAddress: req.body.pickupAddress,
      pickupLocation: { type: 'Point', coordinates: req.body.coordinates },
      pickupMode: req.body.pickupMode,
      preferredDate: req.body.preferredDate,
      specialInstructions: req.body.specialInstructions,
      matchedDealerIds: matchedDealers.map((d) => d._id),
      status: 'open',
    });

    // Notify matched dealers without exposing private street address
    await Promise.all(
      matchedDealers.map(async (dealer) => {
        const notif = await Notification.create({
          userId: dealer.userId,
          category: 'request',
          title: 'New Scrap Request Nearby',
          message: `${totalEstimatedWeightKg} kg (${materialSlugs.join(', ')}) in ${req.body.pickupAddress.locality}`,
          relatedEntityType: 'ScrapRequest',
          relatedEntityId: scrapRequest._id.toString(),
          dedupeKey: `req:${scrapRequest._id}:dealer:${dealer._id}`,
        }).catch(() => null);

        if (notif) {
          emitToUser(dealer.userId.toString(), 'new_scrap_request', {
            requestId: scrapRequest._id,
            requestCode,
            totalEstimatedWeightKg,
            locality: req.body.pickupAddress.locality,
            distanceKm: dealer.distanceKm,
          });
        }
      })
    );

    return sendResponse(res, 201, 'Scrap request created', {
      scrapRequest,
      matchedDealersCount: matchedDealers.length,
    });
  })
);

router.get(
  '/my',
  authorize('customer', 'admin'),
  asyncHandler(async (req, res) => {
    const requests = await ScrapRequest.find({ customerId: req.user._id }).sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Customer scrap requests fetched', { requests });
  })
);

router.get(
  '/dealer/incoming',
  authorize('dealer'),
  asyncHandler(async (req, res) => {
    const dealer = await DealerProfile.findOne({ userId: req.user._id });
    if (!dealer) throw new ApiError(404, 'Dealer profile not found');

    const requests = await ScrapRequest.find({
      matchedDealerIds: dealer._id,
      status: { $in: ['open', 'offers_received'] },
    })
      .select('-pickupAddress.street') // Do not expose private street address prior to offer acceptance
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, 'Incoming matched requests fetched', { requests });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const scrapRequest = await ScrapRequest.findById(req.params.id);
    if (!scrapRequest) throw new ApiError(404, 'Scrap request not found');

    const isOwner = scrapRequest.customerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    let isMatchedDealer = false;

    if (req.user.role === 'dealer') {
      const dealer = await DealerProfile.findOne({ userId: req.user._id });
      if (dealer && scrapRequest.matchedDealerIds.some((id) => id.equals(dealer._id))) {
        isMatchedDealer = true;
      }
    }

    if (!isOwner && !isAdmin && !isMatchedDealer) {
      throw new ApiError(403, 'You are not authorized to view this scrap request');
    }

    const responseObj = scrapRequest.toObject();
    if (isMatchedDealer && !isOwner && !isAdmin) {
      delete responseObj.pickupAddress.street;
    }

    return sendResponse(res, 200, 'Scrap request fetched', { scrapRequest: responseObj });
  })
);

router.patch(
  '/:id/cancel',
  authorize('customer', 'admin'),
  asyncHandler(async (req, res) => {
    const scrapRequest = await ScrapRequest.findById(req.params.id);
    if (!scrapRequest) throw new ApiError(404, 'Scrap request not found');
    if (
      req.user.role !== 'admin' &&
      scrapRequest.customerId.toString() !== req.user._id.toString()
    ) {
      throw new ApiError(403, 'Forbidden');
    }
    if (['accepted', 'completed', 'cancelled'].includes(scrapRequest.status)) {
      throw new ApiError(400, `Cannot cancel request in status ${scrapRequest.status}`);
    }
    scrapRequest.status = 'cancelled';
    await scrapRequest.save();
    return sendResponse(res, 200, 'Scrap request cancelled', { scrapRequest });
  })
);

export default router;
