export const USER_ROLES = ['customer', 'dealer', 'admin'];

export const ACCOUNT_STATUSES = ['active', 'suspended', 'pending_deletion'];

export const DEALER_TYPES = [
  'local_collector',
  'scrap_shop',
  'bulk_dealer',
  'recycler',
];

export const VERIFICATION_STATUSES = [
  'pending',
  'under_review',
  'approved',
  'rejected',
  'suspended',
];

export const OFFER_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'withdrawn',
  'expired',
];

export const ORDER_STATUSES = [
  'REQUEST_CREATED',
  'OFFERS_RECEIVED',
  'OFFER_ACCEPTED',
  'PICKUP_SCHEDULED',
  'COLLECTOR_ON_THE_WAY',
  'SCRAP_COLLECTED',
  'WEIGHT_CONFIRMED',
  'PAYMENT_PENDING',
  'PAYMENT_COMPLETED',
  'ORDER_COMPLETED',
  'CANCELLED',
  'DISPUTED',
];

export const VALID_ORDER_TRANSITIONS = {
  REQUEST_CREATED: ['OFFERS_RECEIVED', 'CANCELLED'],
  OFFERS_RECEIVED: ['OFFER_ACCEPTED', 'CANCELLED'],
  OFFER_ACCEPTED: ['PICKUP_SCHEDULED', 'CANCELLED'],
  PICKUP_SCHEDULED: ['COLLECTOR_ON_THE_WAY', 'CANCELLED'],
  COLLECTOR_ON_THE_WAY: ['SCRAP_COLLECTED', 'CANCELLED', 'DISPUTED'],
  SCRAP_COLLECTED: ['WEIGHT_CONFIRMED', 'DISPUTED'],
  WEIGHT_CONFIRMED: ['PAYMENT_PENDING', 'DISPUTED'],
  PAYMENT_PENDING: ['PAYMENT_COMPLETED', 'DISPUTED'],
  PAYMENT_COMPLETED: ['ORDER_COMPLETED', 'DISPUTED'],
  ORDER_COMPLETED: ['DISPUTED'],
  CANCELLED: [],
  DISPUTED: ['ORDER_COMPLETED', 'CANCELLED'],
};

export const PAYMENT_METHODS = ['cash', 'upi', 'bank_transfer'];

export const PAYMENT_STATUSES = [
  'reported',
  'mutually_confirmed',
  'provider_verified',
  'failed',
];
