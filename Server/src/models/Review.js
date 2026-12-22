import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DealerProfile',
      required: true,
      index: true,
    },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    moderationStatus: {
      type: String,
      enum: ['published', 'hidden', 'flagged'],
      default: 'published',
      index: true,
    },
  },
  { timestamps: true }
);

export const Review = mongoose.model('Review', reviewSchema);
