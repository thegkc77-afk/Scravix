import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { ScrapMaterial } from '../models/ScrapMaterial.js';
import { ScrapRate } from '../models/ScrapRate.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const calculatorSchema = z.object({
  city: z.string().trim().optional(),
  pickupCharges: z.coerce.number().min(0).optional().default(0),
  items: z
    .array(
      z.object({
        materialId: z.string().min(1),
        weightKg: z.coerce.number().min(0.5).max(500),
        customRatePerKg: z.coerce.number().min(0.5).optional(),
      })
    )
    .min(1),
});

const router = Router();

router.post(
  '/estimate',
  validate(calculatorSchema),
  asyncHandler(async (req, res) => {
    const { city, pickupCharges, items } = req.body;
    const totalEstimatedWeightKg = items.reduce((s, i) => s + i.weightKg, 0);

    if (totalEstimatedWeightKg < 1 || totalEstimatedWeightKg > 500) {
      throw new ApiError(400, 'Total estimated weight must be between 1 kg and 500 kg');
    }

    const breakdown = [];
    let estimatedGrossAmount = 0;
    let latestUpdate = null;

    for (const item of items) {
      const material = await ScrapMaterial.findById(item.materialId);
      if (!material) throw new ApiError(404, `Material not found: ${item.materialId}`);

      const rateFilter = { materialId: material._id, isActive: true };
      if (city) rateFilter.city = new RegExp(`^${city}$`, 'i');

      const dealerRates = await ScrapRate.find(rateFilter);
      let appliedRate = item.customRatePerKg ?? null;
      let rateSource = item.customRatePerKg ? 'user_custom_rate' : 'unavailable';

      if (dealerRates.length > 0 && !item.customRatePerKg) {
        const sum = dealerRates.reduce((acc, r) => acc + r.pricePerKg, 0);
        appliedRate = Math.round((sum / dealerRates.length) * 100) / 100;
        rateSource = 'dealer_published_average';
        for (const r of dealerRates) {
          if (!latestUpdate || r.updatedAt > latestUpdate) latestUpdate = r.updatedAt;
        }
      }

      const itemGross = appliedRate !== null ? Math.round(item.weightKg * appliedRate) : null;
      if (itemGross !== null) estimatedGrossAmount += itemGross;

      breakdown.push({
        materialId: material._id,
        materialName: material.name,
        weightKg: item.weightKg,
        appliedRatePerKg: appliedRate,
        estimatedValue: itemGross,
        rateSource,
      });
    }

    const hasMissingRates = breakdown.some((b) => b.appliedRatePerKg === null);
    const estimatedNetAmount = Math.max(0, estimatedGrossAmount - pickupCharges);

    return sendResponse(res, 200, 'Scrap value estimation computed', {
      isEstimateOnly: true,
      disclaimer:
        'Estimated values are not final confirmed payment. Final payout depends on verified weight, quality, and accepted dealer offer.',
      totalEstimatedWeightKg,
      estimatedGrossAmount: hasMissingRates && estimatedGrossAmount === 0 ? null : estimatedGrossAmount,
      estimatedPickupCharges: pickupCharges,
      estimatedNetAmount: hasMissingRates && estimatedGrossAmount === 0 ? null : estimatedNetAmount,
      rateUpdatedAt: latestUpdate,
      breakdown,
    });
  })
);

export default router;
