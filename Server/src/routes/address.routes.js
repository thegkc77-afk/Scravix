import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Address } from '../models/Address.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const addressSchema = z.object({
  label: z.string().trim().default('Home'),
  street: z.string().trim().min(2),
  landmark: z.string().trim().optional().default(''),
  locality: z.string().trim().min(2),
  city: z.string().trim().min(2),
  state: z.string().trim().optional().default('Bihar'),
  pincode: z.string().regex(/^\d{6}$/),
  coordinates: z.tuple([z.number(), z.number()]).default([85.1376, 25.5941]),
  isDefault: z.boolean().optional().default(false),
});

const router = Router();
router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const addresses = await Address.find({ userId: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
    return sendResponse(res, 200, 'Addresses fetched', { addresses });
  })
);

router.post(
  '/',
  validate(addressSchema),
  asyncHandler(async (req, res) => {
    if (req.body.isDefault) {
      await Address.updateMany({ userId: req.user._id }, { $set: { isDefault: false } });
    }
    const address = await Address.create({
      ...req.body,
      userId: req.user._id,
      location: { type: 'Point', coordinates: req.body.coordinates },
    });
    return sendResponse(res, 201, 'Address added', { address });
  })
);

router.patch(
  '/:id',
  validate(addressSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await Address.findOne({ _id: req.params.id, userId: req.user._id });
    if (!existing) throw new ApiError(404, 'Address not found');
    Object.assign(existing, req.body);
    if (req.body.coordinates) {
      existing.location = { type: 'Point', coordinates: req.body.coordinates };
    }
    await existing.save();
    return sendResponse(res, 200, 'Address updated', { address: existing });
  })
);

router.patch(
  '/:id/default',
  asyncHandler(async (req, res) => {
    const existing = await Address.findOne({ _id: req.params.id, userId: req.user._id });
    if (!existing) throw new ApiError(404, 'Address not found');
    await Address.updateMany({ userId: req.user._id }, { $set: { isDefault: false } });
    existing.isDefault = true;
    await existing.save();
    return sendResponse(res, 200, 'Default address updated', { address: existing });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const deleted = await Address.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) throw new ApiError(404, 'Address not found');
    return sendResponse(res, 200, 'Address deleted', {});
  })
);

export default router;
