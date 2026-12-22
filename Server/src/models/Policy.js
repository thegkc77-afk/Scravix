import mongoose from 'mongoose';

const policySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    summary: { type: String, default: '' },
    sections: [{ heading: String, body: String }],
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Policy = mongoose.model('Policy', policySchema);
