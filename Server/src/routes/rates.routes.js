import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { ScrapMaterial } from '../models/ScrapMaterial.js';
import { ScrapRate } from '../models/ScrapRate.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const upsertRateSchema = z.object({
  materialId: z.string().min(1),
  pricePerKg: z.coerce.number().min(0.5),
  minAcceptedQtyKg: z.coerce.number().min(1).default(1),
  maxAcceptedQtyKg: z.coerce.number().min(1).max(5000).default(500),
  qualityRequirements: z.string().optional().default(''),
  validUntil: z.string().optional(),
  isActive: z.boolean().optional().default(true),
});

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    if (req.query.city) {
      filter.city = new RegExp(`^${String(req.query.city).trim()}$`, 'i');
    }
    if (req.query.materialId) {
      filter.materialId = req.query.materialId;
    }

    const rates = await ScrapRate.find(filter)
      .populate('materialId', 'name slug unit imageUrl')
      .populate('dealerId', 'businessName dealerType verificationStatus address.locality address.city');

    if (rates.length === 0) {
      return sendResponse(res, 200, 'No dealer rates currently published for this filter', {
        available: false,
        rates: [],
        ranges: [],
      });
    }

    // Aggregate genuine min/max ranges per material from active dealer rates
    const rangeMap = new Map();
    for (const r of rates) {
      if (!r.materialId) continue;
      const key = r.materialId._id.toString();
      const prev = rangeMap.get(key) || {
        materialId: key,
        materialName: r.materialId.name,
        slug: r.materialId.slug,
        minRate: r.pricePerKg,
        maxRate: r.pricePerKg,
        dealerCount: 0,
        lastUpdatedAt: r.updatedAt,
      };
      prev.minRate = Math.min(prev.minRate, r.pricePerKg);
      prev.maxRate = Math.max(prev.maxRate, r.pricePerKg);
      prev.dealerCount += 1;
      if (r.updatedAt > prev.lastUpdatedAt) prev.lastUpdatedAt = r.updatedAt;
      rangeMap.set(key, prev);
    }

    return sendResponse(res, 200, 'Rates fetched', {
      available: true,
      rates,
      ranges: Array.from(rangeMap.values()),
    });
  })
);

router.get(
  '/dealer/:dealerId',
  asyncHandler(async (req, res) => {
    const rates = await ScrapRate.find({
      dealerId: req.params.dealerId,
      isActive: true,
    }).populate('materialId', 'name slug unit');

    return sendResponse(res, 200, 'Dealer rates fetched', {
      available: rates.length > 0,
      rates,
    });
  })
);

router.put(
  '/me',
  authenticate,
  authorize('dealer'),
  validate(upsertRateSchema),
  asyncHandler(async (req, res) => {
    const dealer = await DealerProfile.findOne({ userId: req.user._id });
    if (!dealer) throw new ApiError(404, 'Dealer profile not found');

    const material = await ScrapMaterial.findById(req.body.materialId);
    if (!material || material.isRestricted) {
      throw new ApiError(400, 'Invalid or restricted material');
    }

    const existing = await ScrapRate.findOne({
      dealerId: dealer._id,
      materialId: material._id,
    });

    if (existing) {
      existing.history.push({ pricePerKg: existing.pricePerKg, updatedAt: existing.updatedAt });
      existing.pricePerKg = req.body.pricePerKg;
      existing.minAcceptedQtyKg = req.body.minAcceptedQtyKg;
      existing.maxAcceptedQtyKg = req.body.maxAcceptedQtyKg;
      existing.qualityRequirements = req.body.qualityRequirements;
      existing.isActive = req.body.isActive;
      existing.city = dealer.address.city;
      if (req.body.validUntil) existing.validUntil = new Date(req.body.validUntil);
      await existing.save();
      return sendResponse(res, 200, 'Rate updated', { rate: existing });
    }

    const rate = await ScrapRate.create({
      dealerId: dealer._id,
      materialId: material._id,
      city: dealer.address.city,
      pricePerKg: req.body.pricePerKg,
      minAcceptedQtyKg: req.body.minAcceptedQtyKg,
      maxAcceptedQtyKg: req.body.maxAcceptedQtyKg,
      qualityRequirements: req.body.qualityRequirements,
      validUntil: req.body.validUntil ? new Date(req.body.validUntil) : null,
      isActive: req.body.isActive,
    });

    return sendResponse(res, 201, 'Rate created', { rate });
  })
);

export default router;
