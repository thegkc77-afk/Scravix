import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ScrapCategory } from '../models/ScrapCategory.js';
import { ScrapMaterial } from '../models/ScrapMaterial.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const categorySchema = z.object({
  slug: z.string().trim().toLowerCase().min(2),
  name: z.string().trim().min(2),
  hindiName: z.string().optional().default(''),
  description: z.string().optional().default(''),
  imageUrl: z.string().optional().default(''),
  isProhibited: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().optional().default(0),
});

const materialSchema = z.object({
  slug: z.string().trim().toLowerCase().min(2),
  name: z.string().trim().min(2),
  categoryId: z.string().min(1),
  description: z.string().optional().default(''),
  imageUrl: z.string().optional().default(''),
  unit: z.enum(['kg', 'piece']).default('kg'),
  acceptedConditions: z.array(z.string()).optional(),
  safetyRequirements: z.string().optional().default(''),
  isRestricted: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const categoryRouter = Router();

categoryRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await ScrapCategory.find({ isActive: true, isProhibited: false }).sort({
      sortOrder: 1,
      name: 1,
    });
    return sendResponse(res, 200, 'Categories fetched', { categories });
  })
);

categoryRouter.post(
  '/',
  authenticate,
  authorize('admin'),
  validate(categorySchema),
  asyncHandler(async (req, res) => {
    const category = await ScrapCategory.create(req.body);
    return sendResponse(res, 201, 'Category created', { category });
  })
);

categoryRouter.patch(
  '/:id',
  authenticate,
  authorize('admin'),
  validate(categorySchema.partial()),
  asyncHandler(async (req, res) => {
    const category = await ScrapCategory.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!category) throw new ApiError(404, 'Category not found');
    return sendResponse(res, 200, 'Category updated', { category });
  })
);

export const materialRouter = Router();

materialRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { isActive: true, isRestricted: false };
    if (req.query.categoryId) filter.categoryId = req.query.categoryId;
    const materials = await ScrapMaterial.find(filter).populate('categoryId', 'name slug');
    return sendResponse(res, 200, 'Materials fetched', { materials });
  })
);

materialRouter.post(
  '/',
  authenticate,
  authorize('admin'),
  validate(materialSchema),
  asyncHandler(async (req, res) => {
    const material = await ScrapMaterial.create(req.body);
    return sendResponse(res, 201, 'Material created', { material });
  })
);
