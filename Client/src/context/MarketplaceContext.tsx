import React, { createContext, useContext, useState } from 'react';
import { DEMO_CITIES, DEMO_USERS } from '../data/mockData';
import { marketplaceService } from '../services/marketplaceService';
import type {
  AuthUser,
  BuyerProfile,
  DisputeRecord,
  MaterialCategory,
  MaterialId,
  Offer,
  OrderStatus,
  PickupOrder,
  ScrapListing,
  TransactionRecord,
  UserRole,
} from '../types';

interface MarketplaceContextValue {
  selectedCity: typeof DEMO_CITIES[0];
  setSelectedCity: (city: typeof DEMO_CITIES[0]) => void;
  materials: MaterialCategory[];
  buyers: BuyerProfile[];
  listings: ScrapListing[];
  offers: Offer[];
  orders: PickupOrder[];
  transactions: TransactionRecord[];
  disputes: DisputeRecord[];
  currentUser: AuthUser | null;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  createListing: (listing: Omit<ScrapListing, 'id' | 'createdAt' | 'status' | 'referenceEstimateValue'>) => ScrapListing;
  acceptOffer: (offerId: string, address?: string) => PickupOrder | null;
  submitDealerOffer: (params: {
    listingId: string;
    buyerId: string;
    offeredRatePerKg: number;
    pickupCharge: number;
    pickupAvailability: string;
    notes: string;
  }) => Offer | null;
  approveOrderRevision: (orderId: string) => void;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  cancelOrder: (orderId: string) => void;
  toggleBuyerVerification: (buyerId: string) => void;
  updateBuyerRate: (buyerId: string, materialId: MaterialId, newRate: number) => void;
  resolveDispute: (disputeId: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState(DEMO_CITIES[0]);
  const [materials] = useState<MaterialCategory[]>(() => marketplaceService.getMaterials());
  const [buyers, setBuyers] = useState<BuyerProfile[]>(() => marketplaceService.getBuyers());
  const [listings, setListings] = useState<ScrapListing[]>(() => marketplaceService.getInitialListings());
  const [offers, setOffers] = useState<Offer[]>(() => marketplaceService.getInitialOffers());
  const [orders, setOrders] = useState<PickupOrder[]>(() => marketplaceService.getInitialOrders());
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() =>
    marketplaceService.getInitialTransactions()
  );
  const [disputes, setDisputes] = useState<DisputeRecord[]>(() =>
    marketplaceService.getInitialDisputes()
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(DEMO_USERS.customer);

  const loginAsRole = (role: UserRole) => {
    setCurrentUser(DEMO_USERS[role]);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const createListing = (
    input: Omit<ScrapListing, 'id' | 'createdAt' | 'status' | 'referenceEstimateValue'>
  ): ScrapListing => {
    const refValue = marketplaceService.calculateReferenceValue(input.items);
    const newListing: ScrapListing = {
      ...input,
      id: `LST-${Math.floor(1050 + Math.random() * 8900)}`,
      createdAt: 'Just now',
      status: 'offers_received',
      referenceEstimateValue: refValue,
      isDemo: true,
    };

    const generatedOffers = marketplaceService.generateDemoOffersForListing(newListing, buyers);
    setListings((prev) => [newListing, ...prev]);
    setOffers((prev) => [...generatedOffers, ...prev]);
    return newListing;
  };

  const acceptOffer = (offerId: string, address?: string): PickupOrder | null => {
    const targetOffer = offers.find((o) => o.id === offerId);
    if (!targetOffer) return null;
    const listing = listings.find((l) => l.id === targetOffer.listingId);

    setOffers((prev) =>
      prev.map((o) => {
        if (o.listingId !== targetOffer.listingId) return o;
        return {
          ...o,
          status: o.id === offerId ? 'accepted' : 'declined',
        };
      })
    );

    setListings((prev) =>
      prev.map((l) => (l.id === targetOffer.listingId ? { ...l, status: 'accepted' } : l))
    );

    const newOrder: PickupOrder = {
      id: `ORD-${Math.floor(8830 + Math.random() * 1100)}`,
      listingId: targetOffer.listingId,
      offerId: targetOffer.id,
      customerId: listing?.customerId ?? 'cust-1',
      customerName: listing?.customerName ?? 'Demo Seller',
      buyerId: targetOffer.buyerId,
      buyerName: targetOffer.buyerName,
      buyerType: targetOffer.buyerType,
      buyerPhoto: targetOffer.buyerPhoto,
      materialSummary:
        listing?.items.map((i) => `${i.materialName} (${i.estimatedWeightKg} kg)`).join(', ') ??
        'Mixed Scrap Lot',
      estimatedWeightKg: targetOffer.estimatedWeightKg,
      originalRatePerKg: targetOffer.offeredRatePerKg,
      grossOriginalValue: targetOffer.grossValue,
      pickupCharge: targetOffer.pickupCharge,
      originalNetPayment: targetOffer.netPayment,
      requiresCustomerApproval: false,
      pickupMode: listing?.pickupMode ?? 'doorstep',
      scheduledSlot: targetOffer.pickupAvailability,
      address: address ?? `${listing?.locality ?? 'Kankarbagh'}, ${listing?.city ?? 'Patna'} ${listing?.pincode ?? '800020'}`,
      status: 'pickup_scheduled',
      timeline: marketplaceService.buildOrderTimeline('pickup_scheduled', targetOffer.buyerName),
      createdAt: 'Just now',
      isDemo: true,
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const submitDealerOffer = (params: {
    listingId: string;
    buyerId: string;
    offeredRatePerKg: number;
    pickupCharge: number;
    pickupAvailability: string;
    notes: string;
  }): Offer | null => {
    const listing = listings.find((l) => l.id === params.listingId);
    const buyer = buyers.find((b) => b.id === params.buyerId);
    if (!listing || !buyer) return null;

    const grossValue = Math.round(params.offeredRatePerKg * listing.totalEstimatedWeightKg);
    const netPayment = marketplaceService.calculateNetPayment(
      listing.totalEstimatedWeightKg,
      params.offeredRatePerKg,
      params.pickupCharge
    );

    const newOffer: Offer = {
      id: `OFR-${Math.floor(600 + Math.random() * 399)}`,
      listingId: listing.id,
      buyerId: buyer.id,
      buyerName: buyer.businessName,
      buyerPhoto: buyer.photos[0] ?? '/images/dealer-shop-1.jpg',
      buyerType: buyer.buyerType,
      verificationStatus: buyer.verificationStatus,
      distanceKm: buyer.distanceKm,
      offeredRatePerKg: params.offeredRatePerKg,
      estimatedWeightKg: listing.totalEstimatedWeightKg,
      grossValue,
      pickupCharge: params.pickupCharge,
      netPayment,
      pickupAvailability: params.pickupAvailability,
      expiresAt: '24 hours from issue',
      notes: params.notes,
      status: 'pending',
      isDemo: true,
    };

    setOffers((prev) => [newOffer, ...prev]);
    return newOffer;
  };

  const approveOrderRevision = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextStatus: OrderStatus = 'final_price_confirmed';
        return {
          ...order,
          customerApprovedRevision: true,
          requiresCustomerApproval: false,
          status: nextStatus,
          timeline: marketplaceService.buildOrderTimeline(nextStatus, order.buyerName),
        };
      })
    );
  };

  const advanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        if (nextStatus === 'order_completed') {
          const finalAmount = order.revisedNetPayment ?? order.originalNetPayment;
          setTransactions((tPrev) => [
            {
              id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
              orderId: order.id,
              date: 'Session Completed',
              counterpartyName: order.buyerName,
              materialSummary: order.materialSummary,
              weightKg: order.verifiedWeightKg ?? order.estimatedWeightKg,
              amount: finalAmount,
              type: 'payout',
              paymentMode: 'UPI',
              status: 'Settled',
            },
            ...tPrev,
          ]);
        }
        return {
          ...order,
          status: nextStatus,
          timeline: marketplaceService.buildOrderTimeline(nextStatus, order.buyerName),
        };
      })
    );
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const toggleBuyerVerification = (buyerId: string) => {
    setBuyers((prev) =>
      prev.map((b) =>
        b.id === buyerId
          ? {
              ...b,
              verificationStatus:
                b.verificationStatus === 'Verified' ? 'Pending Review' : 'Verified',
            }
          : b
      )
    );
  };

  const updateBuyerRate = (buyerId: string, materialId: MaterialId, newRate: number) => {
    setBuyers((prev) =>
      prev.map((b) => {
        if (b.id !== buyerId) return b;
        const exists = b.sampleRates.some((r) => r.materialId === materialId);
        const updatedRates = exists
          ? b.sampleRates.map((r) =>
              r.materialId === materialId
                ? { ...r, ratePerKg: newRate, note: 'Updated in session' }
                : r
            )
          : [
              ...b.sampleRates,
              {
                materialId,
                materialName:
                  materials.find((m) => m.id === materialId)?.name ?? materialId,
                ratePerKg: newRate,
                note: 'Updated in session',
              },
            ];
        return { ...b, sampleRates: updatedRates };
      })
    );
  };

  const resolveDispute = (disputeId: string) => {
    setDisputes((prev) =>
      prev.map((d) => (d.id === disputeId ? { ...d, status: 'Resolved' } : d))
    );
  };

  return (
    <MarketplaceContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        materials,
        buyers,
        listings,
        offers,
        orders,
        transactions,
        disputes,
        currentUser,
        loginAsRole,
        logout,
        createListing,
        acceptOffer,
        submitDealerOffer,
        approveOrderRevision,
        advanceOrderStatus,
        cancelOrder,
        toggleBuyerVerification,
        updateBuyerRate,
        resolveDispute,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
};
