import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Truck,
  Clock,
  CheckCircle2,
  Info,
  X,
  ArrowRight,
  Award,
  Columns,
  LayoutGrid,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { Offer } from '../types';
import { marketplaceService } from '../services/marketplaceService';

export const OfferComparisonPage: React.FC = () => {
  const { listings, offers } = useMarketplace();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const listingParam = searchParams.get('listing');
  const [selectedListingId, setSelectedListingId] = useState<string>(
    listingParam && listings.some((l) => l.id === listingParam)
      ? listingParam
      : listings[0]?.id ?? ''
  );
  const [detailOffer, setDetailOffer] = useState<Offer | null>(null);
  const [confirmOffer, setConfirmOffer] = useState<Offer | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [sortBy, setSortBy] = useState<'net' | 'distance' | 'earliest' | 'rating'>('net');

  const activeListing = listings.find((l) => l.id === selectedListingId) ?? listings[0];

  const listingOffers = useMemo(() => {
    const filtered = offers.filter((o) => o.listingId === activeListing?.id);
    return [...filtered].sort((a, b) => {
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
      if (sortBy === 'earliest') return a.pickupAvailability.localeCompare(b.pickupAvailability);
      return b.netPayment - a.netPayment;
    });
  }, [offers, activeListing, sortBy]);

  const highestNetPayment = useMemo(() => {
    if (listingOffers.length === 0) return 0;
    return Math.max(...listingOffers.map((o) => o.netPayment));
  }, [listingOffers]);

  const proceedToSchedule = (offer: Offer) => {
    setConfirmOffer(null);
    navigate(`/schedule-pickup?offer=${offer.id}`);
  };

  if (!activeListing) {
    return (
      <div className="scravix-container py-16 text-center space-y-4 max-w-2xl">
        <h1 className="text-2xl font-bold text-[#111827]">No Active Scrap Requests</h1>
        <p className="text-base text-[#64748B]">
          Create a scrap request first to receive and compare dealer offers.
        </p>
        <Link
          to="/sell"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-[#16A34A] text-white text-sm font-semibold"
        >
          Sell Scrap Now
        </Link>
      </div>
    );
  }

  return (
    <div className="scravix-container py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold uppercase tracking-wider mb-2">
            Offer Comparison
          </span>
          <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#111827] leading-tight">
            Choose the Best Offer for Your Scrap
          </h1>
          <p className="text-base text-[#64748B] mt-1">
            Compare dealer rates, pickup charges, and net earnings side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeListing.id}
            onChange={(e) => setSelectedListingId(e.target.value)}
            className="px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm font-medium"
            aria-label="Select scrap request"
          >
            {listings.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id} — {l.title} ({l.totalEstimatedWeightKg} kg)
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm font-medium"
            aria-label="Sort offers"
          >
            <option value="net">Sort: Highest Net Earnings</option>
            <option value="distance">Sort: Nearest Dealer</option>
            <option value="earliest">Sort: Earliest Pickup</option>
            <option value="rating">Sort: Rating (When Available)</option>
          </select>

          <div className="inline-flex rounded-[12px] border border-[#E2E8F0] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-2 rounded-[10px] text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                viewMode === 'cards' ? 'bg-[#16A34A] text-white' : 'text-[#64748B]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 rounded-[10px] text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                viewMode === 'table' ? 'bg-[#16A34A] text-white' : 'text-[#64748B]'
              }`}
            >
              <Columns className="w-3.5 h-3.5" /> Side-by-Side
            </button>
          </div>
        </div>
      </div>

      {/* Scrap Request Summary */}
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={activeListing.photos[0] ?? '/images/hero-scrap.jpg'}
            alt={activeListing.title}
            className="w-14 h-14 rounded-[12px] object-cover border border-[#E2E8F0]"
          />
          <div>
            <span className="text-xs font-bold text-[#16A34A]">{activeListing.id}</span>
            <h2 className="font-bold text-[18px] text-[#111827]">{activeListing.title}</h2>
            <p className="text-xs text-[#64748B]">
              {activeListing.totalEstimatedWeightKg} kg • {activeListing.locality}
            </p>
          </div>
        </div>
        <div className="text-xs text-[#64748B] bg-[#F8FAF9] border border-[#E2E8F0] px-4 py-2.5 rounded-[12px]">
          Net Earnings = (Weight × Offered Rate) − Pickup Charges
        </div>
      </div>

      {/* Cards or Side-by-Side Table */}
      {listingOffers.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-10 text-center space-y-2">
          <Info className="w-7 h-7 text-[#16A34A] mx-auto" />
          <p className="font-bold text-base">Waiting for Dealer Offers</p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                  <th className="py-3.5 px-5">Dealer</th>
                  <th className="py-3.5 px-5">Rate / kg</th>
                  <th className="py-3.5 px-5">Gross</th>
                  <th className="py-3.5 px-5">Pickup Fee</th>
                  <th className="py-3.5 px-5">Net Earnings</th>
                  <th className="py-3.5 px-5">Availability</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {listingOffers.map((offer) => {
                  const isHighest = offer.netPayment === highestNetPayment;
                  return (
                    <tr key={offer.id} className={isHighest ? 'bg-[#DCFCE7]/25' : ''}>
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-[#111827]">{offer.buyerName}</p>
                        <p className="text-xs text-[#64748B]">
                          {offer.verificationStatus} • {offer.distanceKm} km
                        </p>
                      </td>
                      <td className="py-3.5 px-5 font-semibold">₹{offer.offeredRatePerKg}</td>
                      <td className="py-3.5 px-5">₹{offer.grossValue}</td>
                      <td className="py-3.5 px-5">
                        {offer.pickupCharge === 0 ? 'Free' : `₹${offer.pickupCharge}`}
                      </td>
                      <td className="py-3.5 px-5 font-extrabold text-[#14532D]">
                        ₹{offer.netPayment}{' '}
                        {isHighest && (
                          <span className="ml-1 px-2 py-0.5 rounded bg-[#DCFCE7] text-[10px]">
                            Highest
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#64748B]">
                        {offer.pickupAvailability}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setConfirmOffer(offer)}
                          className="px-4 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Accept Offer
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {listingOffers.map((offer) => {
            const isHighestNet =
              offer.netPayment === highestNetPayment && offer.status === 'pending';
            const computedNet = marketplaceService.calculateNetPayment(
              offer.estimatedWeightKg,
              offer.offeredRatePerKg,
              offer.pickupCharge
            );

            return (
              <div
                key={offer.id}
                className={`lg:col-span-4 bg-white rounded-[16px] p-5 flex flex-col justify-between gap-4 transition-all ${
                  isHighestNet
                    ? 'border-2 border-[#16A34A] shadow-sm'
                    : 'border border-[#E2E8F0]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={offer.buyerPhoto}
                      alt={offer.buyerName}
                      className="w-12 h-12 rounded-[12px] object-cover border border-[#E2E8F0] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[8px] bg-[#F8FAF9] border border-[#E2E8F0]">
                          {offer.verificationStatus}
                        </span>
                        {isHighestNet && (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-[8px] bg-[#DCFCE7] text-[#14532D] inline-flex items-center gap-1">
                            <Award className="w-3 h-3" /> Highest Net
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-[18px] text-[#111827] mt-1.5 truncate">
                        {offer.buyerName}
                      </h3>
                      <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#16A34A]" /> {offer.distanceKm} km •
                        Rating pending
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#F8FAF9] border border-[#E2E8F0] rounded-[12px] p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Offered Rate</span>
                      <span className="font-semibold">₹{offer.offeredRatePerKg} / kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Estimated Gross</span>
                      <span className="font-semibold">₹{offer.grossValue}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Pickup Charges</span>
                      <span className="font-semibold text-[#16A34A]">
                        {offer.pickupCharge === 0 ? 'Free (₹0)' : `− ₹${offer.pickupCharge}`}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#E2E8F0] flex justify-between items-baseline">
                      <span className="font-bold text-[#111827]">Estimated Net Earnings</span>
                      <span className="text-xl font-extrabold text-[#14532D]">₹{computedNet}</span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[#64748B]">
                    <p className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#16A34A]" /> {offer.pickupAvailability}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Expires: {offer.expiresAt}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  {offer.status === 'accepted' ? (
                    <Link
                      to="/orders"
                      className="w-full py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Accepted — Track Order
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmOffer(offer)}
                      className="w-full py-2.5 px-4 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Accept Offer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/buyers/${offer.buyerId}`}
                      className="py-2 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-xs font-semibold text-center text-[#111827]"
                    >
                      View Dealer
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDetailOffer(offer)}
                      className="py-2 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-xs font-semibold text-[#111827] cursor-pointer"
                    >
                      View Offer Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Offer Details Modal */}
      {detailOffer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-lg w-full p-6 space-y-4 shadow-lg">
            <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#111827]">{detailOffer.buyerName}</h3>
                <p className="text-xs text-[#64748B]">
                  {detailOffer.buyerType} • {detailOffer.verificationStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOffer(null)}
                className="p-1.5 rounded-[12px] border border-[#E2E8F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="p-3.5 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs text-[#111827]">
              {detailOffer.notes}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailOffer;
                  setDetailOffer(null);
                  setConfirmOffer(target);
                }}
                className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
              >
                Accept Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog Before Accepting */}
      {confirmOffer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-md w-full p-6 space-y-4 shadow-lg">
            <h3 className="font-bold text-lg text-[#111827]">Confirm Offer Selection</h3>
            <p className="text-sm text-[#64748B]">
              You are selecting <strong>{confirmOffer.buyerName}</strong> with an estimated net payout of{' '}
              <strong className="text-[#14532D]">₹{confirmOffer.netPayment}</strong>. Next, you will choose your pickup date and time slot.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOffer(null)}
                className="px-4 py-2 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => proceedToSchedule(confirmOffer)}
                className="px-5 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
              >
                Continue to Schedule Pickup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
