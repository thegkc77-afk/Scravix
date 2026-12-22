import mongoose from 'mongoose';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../constants/enums.js';

const transactionSchema = new mongoose.Schema(
  {
    receiptCode: { type: String, required: true, unique: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DealerProfile',
      required: true,
      index: true,
    },
    finalAmount: { type: Number, required: true, min: 0 },
    weightKg: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentReference: { type: String, default: '' },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'reported' },
    customerConfirmedAt: { type: Date, default: null },
    dealerRecordedAt: { type: Date, default: Date.now },
    resaleRevenueRecorded: { type: Number, default: null },
    dealerExpenseRecorded: { type: Number, default: null },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model('Transaction', transactionSchema);
