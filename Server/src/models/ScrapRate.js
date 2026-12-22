import mongoose from 'mongoose';

const scrapRateSchema = new mongoose.Schema(
  {
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DealerProfile',
      required: true,
      index: true,
    },
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScrapMaterial',
      required: true,
      index: true,
    },
    city: { type: String, required: true, trim: true, index: true },
    pricePerKg: { type: Number, required: true, min: 0.5 },
    minAcceptedQtyKg: { type: Number, default: 1, min: 1 },
    maxAcceptedQtyKg: { type: Number, default: 500, max: 5000 },
    qualityRequirements: { type: String, default: '' },
    validUntil: { type: Date, default: null },
    isActive: { type: Boolean, default: true, index: true },
    history: [
      {
        pricePerKg: Number,
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

scrapRateSchema.index({ dealerId: 1, materialId: 1 }, { unique: true });

export const ScrapRate = mongoose.model('ScrapRate', scrapRateSchema);
