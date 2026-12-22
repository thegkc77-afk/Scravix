import { uploadAsset } from '../config/cloudinary.js';
import { DealerProfile } from '../models/DealerProfile.js';
import { VerificationDocument } from '../models/VerificationDocument.js';
import { dealerService } from '../services/dealer.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const discoverDealers = asyncHandler(async (req, res) => {
  const result = await dealerService.discoverDealers(req.query);
  return sendResponse(res, 200, 'Dealers fetched', result);
});

export const getPublicDealerProfile = asyncHandler(async (req, res) => {
  const data = await dealerService.getPublicDealerProfile(req.params.id);
  return sendResponse(res, 200, 'Dealer profile fetched', data);
});

export const getMyDealerProfile = asyncHandler(async (req, res) => {
  const dealer = await DealerProfile.findOne({ userId: req.user._id });
  if (!dealer) throw new ApiError(404, 'Dealer profile not found');
  const documents = await VerificationDocument.find({ dealerId: dealer._id });
  return sendResponse(res, 200, 'My dealer profile fetched', { dealer, documents });
});

export const updateMyDealerProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'businessName',
    'description',
    'dealerType',
    'serviceRadiusKm',
    'acceptedMaterialSlugs',
    'minQtyKg',
    'maxQtyKg',
    'pickupAvailable',
    'pickupChargeBase',
    'freePickupAboveKg',
    'pickupCondition',
    'businessHours',
    'isAvailable',
  ];
  const updates = {};
  for (const key of allowedFields) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const dealer = await DealerProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!dealer) throw new ApiError(404, 'Dealer profile not found');
  return sendResponse(res, 200, 'Dealer profile updated', { dealer });
});

export const uploadVerificationDoc = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Verification document file is required');
  const uploaded = await uploadAsset(req.file, 'scravix/verification-docs', true);
  const doc = await dealerService.addVerificationDocument(
    req.user._id,
    { documentType: req.body.documentType || 'Trade License' },
    uploaded
  );
  return sendResponse(res, 201, 'Verification document submitted', { document: doc });
});

export const getDealerDashboard = asyncHandler(async (req, res) => {
  const data = await dealerService.getDealerDashboard(req.user._id);
  return sendResponse(res, 200, 'Dealer dashboard fetched', data);
});
