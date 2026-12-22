import mongoose from 'mongoose';

const scrapCategorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    hindiName: { type: String, trim: true, default: '' },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    isProhibited: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ScrapCategory = mongoose.model('ScrapCategory', scrapCategorySchema);
