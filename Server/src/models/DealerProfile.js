import mongoose from 'mongoose';
import { DEALER_TYPES, VERIFICATION_STATUSES } from '../constants/enums.js';

const dealerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    ownerName: { type: String, required: true, trim: true },
    businessName: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    dealerType: { type: String, enum: DEALER_TYPES, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: {
      street: { type: String, default: '' },
      locality: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, default: 'Bihar' },
      pincode: { type: String, required: true, match: /^\d{6}$/ },
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    serviceRadiusKm: { type: Number, required: true, min: 1, max: 100, default: 10 },
    acceptedCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ScrapCategory' }],
    acceptedMaterialSlugs: [{ type: String, trim: true }],
    minQtyKg: { type: Number, required: true, min: 1, default: 1 },
    maxQtyKg: { type: Number, required: true, min: 1, max: 5000, default: 500 },
    pickupAvailable: { type: Boolean, default: true },
    pickupChargeBase: { type: Number, min: 0, default: 0 },
    freePickupAboveKg: { type: Number, min: 0, default: 25 },
    pickupCondition: { type: String, default: '' },
    businessHours: { type: String, default: '9:00 AM – 7:00 PM' },
    coverImageUrl: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: 'pending',
      index: true,
    },
    verificationNotes: { type: String, default: '' },
    ratingAverage: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    completedOrdersCount: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

dealerProfileSchema.index({ location: '2dsphere' });
dealerProfileSchema.index({ verificationStatus: 1, isAvailable: 1 });

export const DealerProfile = mongoose.model('DealerProfile', dealerProfileSchema);
