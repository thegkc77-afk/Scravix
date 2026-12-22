import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../constants/enums.js';

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true },
    scrapRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScrapRequest',
      required: true,
      unique: true,
    },
    offerId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScrapOffer', required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DealerProfile',
      required: true,
      index: true,
    },
    materialSummary: { type: String, required: true },
    estimatedWeightKg: { type: Number, required: true },
    originalRatePerKg: { type: Number, required: true },
    originalGrossValue: { type: Number, required: true },
    pickupCharge: { type: Number, default: 0 },
    originalNetPayment: { type: Number, required: true },

    // Transparent weighing & revision fields
    actualWeights: [
      {
        materialName: String,
        actualWeightKg: Number,
        finalRatePerKg: Number,
      },
    ],
    verifiedWeightKg: { type: Number, default: null },
    weighingPhotoUrl: { type: String, default: '' },
    revisedGrossValue: { type: Number, default: null },
    revisedNetPayment: { type: Number, default: null },
    revisionReason: { type: String, default: '' },
    customerConfirmedWeight: { type: Boolean, default: false },
    weighingAuditTrail: [
      {
        actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        action: String,
        previousNet: Number,
        newNet: Number,
        note: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],

    status: { type: String, enum: ORDER_STATUSES, default: 'OFFER_ACCEPTED', index: true },
    timeline: [
      {
        status: String,
        label: String,
        description: String,
        actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    cancellationReason: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.index({ customerId: 1, status: 1, createdAt: -1 });
orderSchema.index({ dealerId: 1, status: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
