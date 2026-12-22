import mongoose from 'mongoose';
import { VERIFICATION_STATUSES } from '../constants/enums.js';

const verificationDocumentSchema = new mongoose.Schema(
  {
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DealerProfile',
      required: true,
      index: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    documentType: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String, default: '' },
    isPrivate: { type: Boolean, default: true },
    status: { type: String, enum: VERIFICATION_STATUSES, default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: '' },
  },
  { timestamps: true }
);

export const VerificationDocument = mongoose.model(
  'VerificationDocument',
  verificationDocumentSchema
);
