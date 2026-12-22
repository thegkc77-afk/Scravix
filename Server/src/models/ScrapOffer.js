import mongoose from 'mongoose';
import { OFFER_STATUSES } from '../constants/enums.js';

const scrapOfferSchema = new mongoose.Schema(
  {
    scrapRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScrapRequest',
      required: true,
      index: true,
    },
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DealerProfile',
      required: true,
      index: true,
    },
    materialRates: [
      {
        materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScrapMaterial' },
        materialName: String,
        ratePerKg: Number,
      },
    ],
    offeredRatePerKg: { type: Number, required: true, min: 0.5 },
    estimatedWeightKg: { type: Number, required: true, min: 1 },
    grossAmount: { type: Number, required: true, min: 0 },
    pickupCharges: { type: Number, required: true, min: 0, default: 0 },
    netPayment: { type: Number, required: true, min: 0 },
    pickupAvailability: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    conditions: { type: String, default: '' },
    status: { type: String, enum: OFFER_STATUSES, default: 'pending', index: true },
  },
  { timestamps: true }
);

scrapOfferSchema.index({ scrapRequestId: 1, status: 1, netPayment: -1 });

export const ScrapOffer = mongoose.model('ScrapOffer', scrapOfferSchema);
