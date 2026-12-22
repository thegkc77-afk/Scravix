import { z } from 'zod';
import { uploadAsset } from '../config/cloudinary.js';
import { Address } from '../models/Address.js';
import { AuditLog } from '../models/AuditLog.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { Notification } from '../models/Notification.js';
import { Order } from '../models/Order.js';
import { SavedDealer } from '../models/SavedDealer.js';
import { ScrapOffer } from '../models/ScrapOffer.js';
import { ScrapRequest } from '../models/ScrapRequest.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(20).optional(),
  language: z.enum(['en', 'hi']).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(128),
});

export const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'Profile fetched', { user: req.user });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).select('-passwordHash');
  return sendResponse(res, 200, 'Profile updated', { user });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Avatar image file is required');
  const uploaded = await uploadAsset(req.file, 'scravix/avatars', false);
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { avatarUrl: uploaded.url } },
    { new: true }
  ).select('-passwordHash');
  return sendResponse(res, 200, 'Profile photo updated', { user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.passwordHash = await User.hashPassword(req.body.newPassword);
  await user.save();
  return sendResponse(res, 200, 'Password updated successfully', {});
});

export const updateNotificationPrefs = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { notificationPreferences: { ...req.user.notificationPreferences, ...req.body } } },
    { new: true }
  ).select('-passwordHash');
  return sendResponse(res, 200, 'Notification preferences updated', { user });
});

export const getAccountActivity = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find({ actorId: req.user._id }).sort({ createdAt: -1 }).limit(30);
  return sendResponse(res, 200, 'Account activity fetched', { logs });
});

export const requestAccountDeletion = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $set: { accountStatus: 'pending_deletion' } });
  return sendResponse(res, 200, 'Account deletion request recorded', {});
});

export const getCustomerDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [requests, orders, transactions, savedDealers, unreadNotifications] = await Promise.all([
    ScrapRequest.find({ customerId: userId }).sort({ createdAt: -1 }).limit(10),
    Order.find({ customerId: userId })
      .populate('dealerId', 'businessName dealerType verificationStatus')
      .sort({ createdAt: -1 })
      .limit(10),
    Transaction.find({ customerId: userId }).sort({ createdAt: -1 }).limit(10),
    SavedDealer.find({ userId }).populate('dealerId'),
    Notification.countDocuments({ userId, isRead: false }),
  ]);

  const requestIds = requests.map((r) => r._id);
  const pendingOffers = await ScrapOffer.find({
    scrapRequestId: { $in: requestIds },
    status: 'pending',
  })
    .populate('dealerId', 'businessName dealerType verificationStatus')
    .sort({ netPayment: -1 })
    .limit(10);

  const confirmedTransactions = transactions.filter(
    (t) => t.paymentStatus === 'mutually_confirmed' || t.paymentStatus === 'provider_verified'
  );
  const totalConfirmedEarnings = confirmedTransactions.reduce((s, t) => s + t.finalAmount, 0);
  const totalScrapSoldKg = transactions.reduce((s, t) => s + t.weightKg, 0);

  return sendResponse(res, 200, 'Customer dashboard fetched', {
    metrics: {
      totalConfirmedEarnings,
      totalScrapSoldKg,
      activeRequestsCount: requests.filter((r) => r.status === 'open' || r.status === 'offers_received').length,
      pendingOffersCount: pendingOffers.length,
      upcomingPickupsCount: orders.filter((o) => !['ORDER_COMPLETED', 'CANCELLED'].includes(o.status)).length,
      completedOrdersCount: orders.filter((o) => o.status === 'ORDER_COMPLETED').length,
      unreadNotifications,
    },
    pendingOffers,
    orders,
    transactions,
    savedDealers: savedDealers.map((s) => s.dealerId).filter(Boolean),
  });
});

export const getSavedDealers = asyncHandler(async (req, res) => {
  const saved = await SavedDealer.find({ userId: req.user._id }).populate('dealerId');
  return sendResponse(res, 200, 'Saved dealers fetched', {
    dealers: saved.map((s) => s.dealerId).filter(Boolean),
  });
});

export const saveDealer = asyncHandler(async (req, res) => {
  const dealer = await DealerProfile.findById(req.params.dealerId);
  if (!dealer) throw new ApiError(404, 'Dealer not found');
  await SavedDealer.updateOne(
    { userId: req.user._id, dealerId: dealer._id },
    { $setOnInsert: { userId: req.user._id, dealerId: dealer._id } },
    { upsert: true }
  );
  return sendResponse(res, 201, 'Dealer saved', {});
});

export const removeSavedDealer = asyncHandler(async (req, res) => {
  await SavedDealer.deleteOne({ userId: req.user._id, dealerId: req.params.dealerId });
  return sendResponse(res, 200, 'Dealer removed from saved list', {});
});
