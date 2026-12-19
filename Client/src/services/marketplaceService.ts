import {
  BUYER_PROFILES,
  INITIAL_DISPUTES,
  INITIAL_LISTINGS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_TRANSACTIONS,
  MATERIAL_CATEGORIES,
} from '../data/mockData';
import type {
  BuyerProfile,
  DisputeRecord,
  MaterialCategory,
  MaterialId,
  Offer,
  OrderStatus,
  PickupOrder,
  ScrapItem,
  ScrapListing,
  TransactionRecord,
} from '../types';

/**
 * Frontend service abstraction for Scravix.
 * Currently backed by realistic Patna, Bihar demo data; structured so each
 * method maps 1:1 to future Express.js / MongoDB REST endpoints.
 */
export const marketplaceService = {
  getMaterials(): MaterialCategory[] {
    return MATERIAL_CATEGORIES;
  },

  getBuyers(): BuyerProfile[] {
    return BUYER_PROFILES;
  },

  getBuyerById(id: string): BuyerProfile | undefined {
    return BUYER_PROFILES.find((b) => b.id === id);
  },

  getInitialListings(): ScrapListing[] {
    return INITIAL_LISTINGS;
  },

  getInitialOffers(): Offer[] {
    return INITIAL_OFFERS;
  },

  getInitialOrders(): PickupOrder[] {
    return INITIAL_ORDERS;
  },

  getInitialTransactions(): TransactionRecord[] {
    return INITIAL_TRANSACTIONS;
  },

  getInitialDisputes(): DisputeRecord[] {
    return INITIAL_DISPUTES;
  },

  calculateReferenceValue(items: Pick<ScrapItem, 'materialId' | 'estimatedWeightKg'>[]): number {
    return items.reduce((sum, item) => {
      const mat = MATERIAL_CATEGORIES.find((m) => m.id === item.materialId);
      const rate = mat ? mat.indicativeRatePerKg : 15;
      return sum + Math.round(rate * item.estimatedWeightKg);
    }, 0);
  },

  calculateNetPayment(quantityKg: number, offeredRatePerKg: number, pickupCharge: number): number {
    return Math.max(0, Math.round(quantityKg * offeredRatePerKg - pickupCharge));
  },

  filterEligibleBuyers(params: {
    buyers: BuyerProfile[];
    materialId?: MaterialId | 'all';
    quantityKg?: number;
    maxDistanceKm?: number;
    buyerType?: string;
    verifiedOnly?: boolean;
    doorstepOnly?: boolean;
    minRating?: number;
  }): BuyerProfile[] {
    const {
      buyers,
      materialId = 'all',
      quantityKg,
      maxDistanceKm,
      buyerType = 'all',
      verifiedOnly = false,
      doorstepOnly = false,
      minRating = 0,
    } = params;

    return buyers.filter((b) => {
      if (materialId !== 'all' && !b.acceptedMaterials.includes(materialId)) return false;
      if (quantityKg !== undefined && quantityKg > 0) {
        if (quantityKg < b.minQtyKg || quantityKg > b.maxQtyKg) return false;
      }
      if (maxDistanceKm !== undefined && b.distanceKm > maxDistanceKm) return false;
      if (buyerType !== 'all' && b.buyerType !== buyerType) return false;
      if (verifiedOnly && !b.verified) return false;
      if (doorstepOnly && !b.pickupAvailable) return false;
      if (b.rating < minRating) return false;
      return true;
    });
  },

  generateDemoOffersForListing(listing: ScrapListing, buyers: BuyerProfile[]): Offer[] {
    const primaryMaterialId = listing.items[0]?.materialId ?? 'other';
    const eligible = buyers.filter((b) => {
      const acceptsAny = listing.items.some((item) => b.acceptedMaterials.includes(item.materialId));
      const inRange =
        listing.totalEstimatedWeightKg >= b.minQtyKg &&
        listing.totalEstimatedWeightKg <= b.maxQtyKg;
      return acceptsAny && inRange;
    });

    const selectedBuyers = eligible.length > 0 ? eligible : buyers.slice(0, 3);

    return selectedBuyers.map((buyer, idx) => {
      const refValue = this.calculateReferenceValue(listing.items);
      const avgRefRate =
        listing.totalEstimatedWeightKg > 0
          ? refValue / listing.totalEstimatedWeightKg
          : 20;

      // Slight realistic variance per buyer type
      const multiplier =
        buyer.buyerType === 'Wholesale Dealer'
          ? 1.09
          : buyer.buyerType === 'Scrap Shop'
          ? 1.04
          : buyer.buyerType === 'Recycler'
          ? 1.01
          : 0.96;

      const offeredRatePerKg = Math.max(
        1,
        Math.round(avgRefRate * multiplier * 10) / 10
      );
      const grossValue = Math.round(offeredRatePerKg * listing.totalEstimatedWeightKg);
      const pickupCharge =
        listing.pickupMode === 'self_delivery' ||
        listing.totalEstimatedWeightKg >= buyer.freePickupAboveKg
          ? 0
          : buyer.pickupChargeBase;
      const netPayment = this.calculateNetPayment(
        listing.totalEstimatedWeightKg,
        offeredRatePerKg,
        pickupCharge
      );

      const matRate = buyer.rates.find((r) => r.materialId === primaryMaterialId);
      const noteDetail = matRate
        ? `Includes ${matRate.materialName} at ₹${matRate.ratePerKg}/kg. `
        : '';

      return {
        id: `OFR-${Date.now().toString().slice(-4)}-${idx + 1}`,
        listingId: listing.id,
        buyerId: buyer.id,
        buyerName: buyer.businessName,
        buyerPhoto: buyer.photos[0] ?? '/images/dealer-shop-1.jpg',
        buyerType: buyer.buyerType,
        verified: buyer.verified,
        rating: buyer.rating,
        distanceKm: buyer.distanceKm,
        offeredRatePerKg,
        estimatedWeightKg: listing.totalEstimatedWeightKg,
        grossValue,
        pickupCharge,
        netPayment,
        pickupAvailability:
          idx === 0 ? 'Tomorrow, 10:00 AM – 12:00 PM' : 'Today, 4:00 PM – 6:30 PM',
        expiresAt: '24 hours from issue',
        notes: `${noteDetail}${buyer.pickupCondition}`,
        status: 'pending',
        isDemo: true,
      };
    });
  },

  buildOrderTimeline(activeStatus: OrderStatus, buyerName: string): PickupOrder['timeline'] {
    const stages: { status: OrderStatus; label: string; description: string }[] = [
      { status: 'offer_accepted', label: 'Offer Accepted', description: `Accepted offer from ${buyerName}.` },
      { status: 'pickup_scheduled', label: 'Pickup Scheduled', description: 'Collection slot reserved.' },
      { status: 'buyer_confirmed', label: 'Buyer Confirmed', description: 'Collector & vehicle assigned.' },
      { status: 'collection_in_progress', label: 'Collection in Progress', description: 'Collector en route / at doorstep.' },
      { status: 'scrap_weighed', label: 'Scrap Weighed', description: 'Digital scale weighing completed.' },
      { status: 'final_price_confirmed', label: 'Final Price Confirmed', description: 'Net payment verified by customer.' },
      { status: 'payment_recorded', label: 'Payment Recorded', description: 'UPI / Cash settlement logged.' },
      { status: 'order_completed', label: 'Order Completed', description: 'Pickup complete & receipt issued.' },
    ];
    const activeIndex = stages.findIndex((s) => s.status === activeStatus);
    return stages.map((s, idx) => ({
      ...s,
      completed: idx <= activeIndex,
      timestamp: idx <= activeIndex ? '19 Dec, Today' : undefined,
    }));
  },
};
