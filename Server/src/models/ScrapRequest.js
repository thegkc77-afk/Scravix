import mongoose from 'mongoose';

const scrapRequestItemSchema = new mongoose.Schema(
  {
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScrapMaterial', required: true },
    materialName: { type: String, required: true },
    subcategory: { type: String, default: '' },
    estimatedWeightKg: { type: Number, required: true, min: 0.5, max: 500 },
    condition: { type: String, default: 'Clean & Sorted' },
    notes: { type: String, default: '' },
  },
  { _id: true }
);

const scrapRequestSchema = new mongoose.Schema(
  {
    requestCode: { type: String, required: true, unique: true },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    items: { type: [scrapRequestItemSchema], validate: [(v) => v.length > 0, 'At least one item is required'] },
    totalEstimatedWeightKg: { type: Number, required: true, min: 1, max: 500 },
    photos: [{ type: String }],
    description: { type: String, default: '' },
    pickupAddress: {
      street: { type: String, required: true },
      landmark: { type: String, default: '' },
      locality: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true, match: /^\d{6}$/ },
    },
    pickupLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    pickupMode: { type: String, enum: ['doorstep', 'self_delivery'], default: 'doorstep' },
    preferredDate: { type: String, default: '' },
    specialInstructions: { type: String, default: '' },
    matchedDealerIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'DealerProfile' }],
    status: {
      type: String,
      enum: ['open', 'offers_received', 'accepted', 'completed', 'cancelled'],
      default: 'open',
      index: true,
    },
  },
  { timestamps: true }
);

scrapRequestSchema.index({ pickupLocation: '2dsphere' });
scrapRequestSchema.index({ customerId: 1, status: 1, createdAt: -1 });

export const ScrapRequest = mongoose.model('ScrapRequest', scrapRequestSchema);
