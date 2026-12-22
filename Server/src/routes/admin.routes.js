import { Router } from 'express';
import { z } from 'zod';
import { VERIFICATION_STATUSES } from '../constants/enums.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { AuditLog } from '../models/AuditLog.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Dispute } from '../models/Dispute.js';
import { FAQ } from '../models/FAQ.js';
import { Notification } from '../models/Notification.js';
import { Order } from '../models/Order.js';
import { Policy } from '../models/Policy.js';
import { Review } from '../models/Review.js';
import { ScrapRate } from '../models/ScrapRate.js';
import { SupportTicket } from '../models/SupportTicket.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { VerificationDocument } from '../models/VerificationDocument.js';
import { recordAuditLog } from '../services/audit.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const verifyDealerSchema = z.object({
  status: z.enum(VERIFICATION_STATUSES),
  notes: z.string().optional().default(''),
});

const router = Router();
router.use(authenticate, authorize('admin'));

router.get(
  '/analytics',
  asyncHandler(async (_req, res) => {
    const [
      totalCustomers,
      totalDealers,
      pendingVerifications,
      totalOrders,
      activePickups,
      pendingDisputes,
      transactions,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      DealerProfile.countDocuments(),
      DealerProfile.countDocuments({ verificationStatus: { $in: ['pending', 'under_review'] } }),
      Order.countDocuments(),
      Order.countDocuments({ status: { $nin: ['ORDER_COMPLETED', 'CANCELLED'] } }),
      Dispute.countDocuments({ status: { $ne: 'resolved' } }),
      Transaction.find().select('finalAmount weightKg'),
    ]);

    const totalScrapCollectedKg = transactions.reduce((s, t) => s + t.weightKg, 0);
    const totalTransactionVolume = transactions.reduce((s, t) => s + t.finalAmount, 0);

    return sendResponse(res, 200, 'Platform analytics fetched', {
      totalCustomers,
      totalDealers,
      pendingVerifications,
      totalOrders,
      activePickups,
      pendingDisputes,
      totalScrapCollectedKg,
      totalTransactionVolume,
    });
  })
);

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      filter.$or = [
        { name: new RegExp(String(req.query.search), 'i') },
        { email: new RegExp(String(req.query.search), 'i') },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(filter),
    ]);
    return sendResponse(res, 200, 'Users fetched', { users, total, page, limit });
  })
);

router.patch(
  '/users/:id/status',
  asyncHandler(async (req, res) => {
    const { accountStatus } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { accountStatus } },
      { new: true }
    ).select('-passwordHash');
    if (!user) throw new ApiError(404, 'User not found');

    await recordAuditLog({
      actorId: req.user._id,
      actorRole: 'admin',
      action: 'USER_STATUS_UPDATED',
      targetType: 'User',
      targetId: user._id,
      metadata: { accountStatus },
      ipAddress: req.ip,
    });

    return sendResponse(res, 200, 'User status updated', { user });
  })
);

router.get(
  '/dealers',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.verificationStatus) filter.verificationStatus = req.query.verificationStatus;
    const dealers = await DealerProfile.find(filter).sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Dealers fetched', { dealers });
  })
);

router.get(
  '/dealers/:id/documents',
  asyncHandler(async (req, res) => {
    const documents = await VerificationDocument.find({ dealerId: req.params.id });
    return sendResponse(res, 200, 'Dealer verification documents fetched', { documents });
  })
);

router.patch(
  '/dealers/:id/verify',
  validate(verifyDealerSchema),
  asyncHandler(async (req, res) => {
    const dealer = await DealerProfile.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          verificationStatus: req.body.status,
          verificationNotes: req.body.notes,
        },
      },
      { new: true }
    );
    if (!dealer) throw new ApiError(404, 'Dealer not found');

    await VerificationDocument.updateMany(
      { dealerId: dealer._id },
      {
        $set: {
          status: req.body.status,
          reviewedBy: req.user._id,
          reviewedAt: new Date(),
        },
      }
    );

    await Notification.create({
      userId: dealer.userId,
      category: 'verification',
      title: `Dealer Verification: ${req.body.status}`,
      message: req.body.notes || `Your business verification status is now ${req.body.status}.`,
      relatedEntityType: 'DealerProfile',
      relatedEntityId: dealer._id.toString(),
    }).catch(() => {});

    await recordAuditLog({
      actorId: req.user._id,
      actorRole: 'admin',
      action: 'DEALER_VERIFICATION_UPDATED',
      targetType: 'DealerProfile',
      targetId: dealer._id,
      metadata: { status: req.body.status, notes: req.body.notes },
      ipAddress: req.ip,
    });

    return sendResponse(res, 200, 'Dealer verification updated', { dealer });
  })
);

router.get(
  '/orders',
  asyncHandler(async (_req, res) => {
    const orders = await Order.find()
      .populate('dealerId', 'businessName')
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);
    return sendResponse(res, 200, 'Orders fetched', { orders });
  })
);

router.get(
  '/transactions',
  asyncHandler(async (_req, res) => {
    const transactions = await Transaction.find()
      .populate('orderId', 'orderCode')
      .sort({ createdAt: -1 })
      .limit(100);
    return sendResponse(res, 200, 'Transactions fetched', { transactions });
  })
);

router.get(
  '/rates',
  asyncHandler(async (_req, res) => {
    const rates = await ScrapRate.find()
      .populate('dealerId', 'businessName')
      .populate('materialId', 'name');
    return sendResponse(res, 200, 'Rates fetched', { rates });
  })
);

router.get(
  '/disputes',
  asyncHandler(async (_req, res) => {
    const disputes = await Dispute.find().populate('orderId', 'orderCode').sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Disputes fetched', { disputes });
  })
);

router.patch(
  '/disputes/:id/resolve',
  asyncHandler(async (req, res) => {
    const dispute = await Dispute.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'resolved',
          resolutionNote: req.body.resolutionNote || 'Resolved by admin',
          resolvedBy: req.user._id,
          resolvedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!dispute) throw new ApiError(404, 'Dispute not found');

    await recordAuditLog({
      actorId: req.user._id,
      actorRole: 'admin',
      action: 'DISPUTE_RESOLVED',
      targetType: 'Dispute',
      targetId: dispute._id,
      ipAddress: req.ip,
    });

    return sendResponse(res, 200, 'Dispute resolved', { dispute });
  })
);

router.patch(
  '/reviews/:id/moderate',
  asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $set: { moderationStatus: req.body.moderationStatus } },
      { new: true }
    );
    if (!review) throw new ApiError(404, 'Review not found');
    return sendResponse(res, 200, 'Review moderated', { review });
  })
);

router.get(
  '/support',
  asyncHandler(async (_req, res) => {
    const tickets = await SupportTicket.find().sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Support tickets fetched', { tickets });
  })
);

router.get(
  '/contact-enquiries',
  asyncHandler(async (_req, res) => {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    return sendResponse(res, 200, 'Contact enquiries fetched', { messages });
  })
);

router.post(
  '/faqs',
  asyncHandler(async (req, res) => {
    const faq = await FAQ.create(req.body);
    return sendResponse(res, 201, 'FAQ created', { faq });
  })
);

router.put(
  '/policies/:slug',
  asyncHandler(async (req, res) => {
    const policy = await Policy.findOneAndUpdate(
      { slug: req.params.slug.toLowerCase() },
      { $set: { ...req.body, slug: req.params.slug.toLowerCase() } },
      { upsert: true, new: true }
    );
    return sendResponse(res, 200, 'Policy saved', { policy });
  })
);

router.get(
  '/audit-logs',
  asyncHandler(async (_req, res) => {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    return sendResponse(res, 200, 'Audit logs fetched', { logs });
  })
);

export default router;
