import { Router } from 'express';
import { z } from 'zod';
import { publicFormLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { FAQ } from '../models/FAQ.js';
import { NewsletterSubscriber } from '../models/NewsletterSubscriber.js';
import { Policy } from '../models/Policy.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const newsletterSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  consentGiven: z.boolean().refine((v) => v === true, 'Subscription consent is required'),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(20).optional().default(''),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(2000),
  enquiryType: z.enum(['support', 'partnership', 'other']).optional().default('support'),
});

export const newsletterRouter = Router();

newsletterRouter.post(
  '/subscribe',
  publicFormLimiter,
  validate(newsletterSchema),
  asyncHandler(async (req, res) => {
    const existing = await NewsletterSubscriber.findOne({ email: req.body.email });
    if (existing && existing.status === 'subscribed') {
      throw new ApiError(409, 'Email is already subscribed to the newsletter');
    }
    if (existing) {
      existing.status = 'subscribed';
      existing.consentGiven = true;
      existing.unsubscribedAt = null;
      await existing.save();
      return sendResponse(res, 200, 'Newsletter subscription reactivated', { subscriber: existing });
    }
    const subscriber = await NewsletterSubscriber.create(req.body);
    return sendResponse(res, 201, 'Subscribed to Scravix updates', { subscriber });
  })
);

newsletterRouter.post(
  '/unsubscribe',
  publicFormLimiter,
  validate(z.object({ email: z.string().trim().email().toLowerCase() })),
  asyncHandler(async (req, res) => {
    await NewsletterSubscriber.updateOne(
      { email: req.body.email },
      { $set: { status: 'unsubscribed', unsubscribedAt: new Date() } }
    );
    return sendResponse(res, 200, 'Unsubscribed successfully', {});
  })
);

export const contactRouter = Router();

contactRouter.post(
  '/',
  publicFormLimiter,
  validate(contactSchema),
  asyncHandler(async (req, res) => {
    const entry = await ContactMessage.create(req.body);
    return sendResponse(res, 201, 'Enquiry submitted successfully', {
      id: entry._id,
      status: entry.status,
    });
  })
);

export const faqRouter = Router();

faqRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const faqs = await FAQ.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 });
    return sendResponse(res, 200, 'FAQs fetched', { faqs });
  })
);

export const policyRouter = Router();

policyRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const policy = await Policy.findOne({
      slug: req.params.slug.toLowerCase(),
      isPublished: true,
    });
    if (!policy) throw new ApiError(404, 'Policy not found');
    return sendResponse(res, 200, 'Policy fetched', { policy });
  })
);
