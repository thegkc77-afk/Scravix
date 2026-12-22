import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema(
  {
    disputeCode: { type: String, required: true, unique: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    raisedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    againstDealerId: { type: mongoose.Schema.Types.ObjectId, ref: 'DealerProfile', required: true },
    reason: { type: String, required: true, trim: true },
    amountInDispute: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved'],
      default: 'open',
      index: true,
    },
    resolutionNote: { type: String, default: '' },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Dispute = mongoose.model('Dispute', disputeSchema);
