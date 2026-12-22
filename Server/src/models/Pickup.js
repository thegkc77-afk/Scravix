import mongoose from 'mongoose';

const pickupSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dealerId: { type: mongoose.Schema.Types.ObjectId, ref: 'DealerProfile', required: true },
    addressSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    scheduledDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    instructions: { type: String, default: '' },
    dealerConfirmed: { type: Boolean, default: false },
    rescheduleHistory: [
      {
        previousDate: String,
        previousSlot: String,
        newDate: String,
        newSlot: String,
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const Pickup = mongoose.model('Pickup', pickupSchema);
