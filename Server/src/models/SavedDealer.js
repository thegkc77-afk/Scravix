import mongoose from 'mongoose';

const savedDealerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dealerId: { type: mongoose.Schema.Types.ObjectId, ref: 'DealerProfile', required: true },
  },
  { timestamps: true }
);

savedDealerSchema.index({ userId: 1, dealerId: 1 }, { unique: true });

export const SavedDealer = mongoose.model('SavedDealer', savedDealerSchema);
