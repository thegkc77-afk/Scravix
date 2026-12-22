import mongoose from 'mongoose';

const newsletterSubscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    consentGiven: { type: Boolean, required: true, default: true },
    status: { type: String, enum: ['subscribed', 'unsubscribed'], default: 'subscribed' },
    unsubscribedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const NewsletterSubscriber = mongoose.model(
  'NewsletterSubscriber',
  newsletterSubscriberSchema
);
