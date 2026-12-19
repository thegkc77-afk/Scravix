export type MaterialId =
  | 'newspaper'
  | 'cardboard'
  | 'iron'
  | 'steel'
  | 'copper'
  | 'aluminium'
  | 'brass'
  | 'plastic'
  | 'ewaste'
  | 'appliances'
  | 'glass'
  | 'other';

export interface MaterialCategory {
  id: MaterialId;
  name: string;
  hindiName: string;
  subcategories: string[];
  indicativeRatePerKg: number;
  rateRange: [number, number];
  unit: 'kg' | 'piece';
  image: string;
  description: string;
  lastUpdated: string;
  city: string;
  isPopular?: boolean;
}

export type BuyerType = 'Kabadiwala' | 'Scrap Shop' | 'Wholesale Dealer' | 'Recycler';

export interface BuyerRateItem {
  materialId: MaterialId;
  materialName: string;
  ratePerKg: number;
  updatedAt: string;
}

export interface BuyerReview {
  id: string;
  customerName: string;
  locality: string;
  rating: number;
  comment: string;
  date: string;
  materialSold: string;
}

export interface BuyerProfile {
  id: string;
  businessName: string;
  buyerType: BuyerType;
  verified: boolean;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  coordinates: [number, number];
  locality: string;
  city: string;
  pincode: string;
  serviceRadiusKm: number;
  photos: string[];
  acceptedMaterials: MaterialId[];
  minQtyKg: number;
  maxQtyKg: number;
  pickupAvailable: boolean;
  pickupCondition: string;
  pickupChargeBase: number;
  freePickupAboveKg: number;
  businessHours: string;
  responseTime: string;
  about: string;
  rates: BuyerRateItem[];
  reviews: BuyerReview[];
  isDemo: boolean;
}

export interface ScrapItem {
  id: string;
  materialId: MaterialId;
  materialName: string;
  subcategory: string;
  estimatedWeightKg: number;
  unit: 'kg' | 'piece';
  condition: 'Clean & Sorted' | 'Mixed / Unsorted' | 'Heavy / Industrial' | 'Damaged / Old';
  notes?: string;
}

export type ListingStatus = 'open' | 'offers_received' | 'accepted' | 'completed' | 'cancelled';

export interface ScrapListing {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  items: ScrapItem[];
  totalEstimatedWeightKg: number;
  photos: string[];
  locality: string;
  city: string;
  pincode: string;
  pickupMode: 'doorstep' | 'self_delivery';
  preferredSlot: string;
  status: ListingStatus;
  createdAt: string;
  referenceEstimateValue: number;
  isDemo?: boolean;
}

export interface Offer {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  buyerPhoto: string;
  buyerType: BuyerType;
  verified: boolean;
  rating: number;
  distanceKm: number;
  offeredRatePerKg: number;
  estimatedWeightKg: number;
  grossValue: number;
  pickupCharge: number;
  netPayment: number;
  pickupAvailability: string;
  expiresAt: string;
  notes: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  isDemo?: boolean;
}

export type OrderStatus =
  | 'offer_accepted'
  | 'pickup_scheduled'
  | 'buyer_confirmed'
  | 'collection_in_progress'
  | 'scrap_weighed'
  | 'final_price_confirmed'
  | 'payment_recorded'
  | 'order_completed';

export interface OrderTimelineEvent {
  status: OrderStatus;
  label: string;
  description: string;
  timestamp?: string;
  completed: boolean;
}

export interface PickupOrder {
  id: string;
  listingId: string;
  offerId: string;
  customerId: string;
  customerName: string;
  buyerId: string;
  buyerName: string;
  buyerType: BuyerType;
  buyerPhoto: string;
  materialSummary: string;
  estimatedWeightKg: number;
  verifiedWeightKg?: number;
  originalRatePerKg: number;
  grossOriginalValue: number;
  pickupCharge: number;
  originalNetPayment: number;
  revisedRatePerKg?: number;
  revisedNetPayment?: number;
  revisionReason?: string;
  requiresCustomerApproval: boolean;
  customerApprovedRevision?: boolean;
  pickupMode: 'doorstep' | 'self_delivery';
  scheduledSlot: string;
  address: string;
  status: OrderStatus;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  isDemo?: boolean;
}

export interface TransactionRecord {
  id: string;
  orderId: string;
  date: string;
  counterpartyName: string;
  materialSummary: string;
  weightKg: number;
  amount: number;
  type: 'payout' | 'purchase';
  paymentMode: 'UPI' | 'Cash' | 'Bank Transfer';
  status: 'Settled' | 'Pending';
}

export interface DisputeRecord {
  id: string;
  orderId: string;
  raisedBy: string;
  against: string;
  reason: string;
  amountInDispute: number;
  status: 'Open' | 'Under Review' | 'Resolved';
  createdAt: string;
}

export type UserRole = 'customer' | 'dealer' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  locality: string;
  pincode: string;
  verified: boolean;
  dealerId?: string;
}
