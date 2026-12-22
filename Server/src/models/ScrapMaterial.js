import mongoose from 'mongoose';

const scrapMaterialSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScrapCategory',
      required: true,
      index: true,
    },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    unit: { type: String, enum: ['kg', 'piece'], default: 'kg' },
    acceptedConditions: {
      type: [String],
      default: ['Clean & Sorted', 'Mixed / Unsorted', 'Heavy / Industrial', 'Damaged / Old'],
    },
    safetyRequirements: { type: String, default: '' },
    isRestricted: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const ScrapMaterial = mongoose.model('ScrapMaterial', scrapMaterialSchema);
