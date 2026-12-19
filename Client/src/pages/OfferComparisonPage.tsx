import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Star,
  MapPin,
  Truck,
  Clock,
  CheckCircle2,
  Info,
  X,
  ArrowRight,
  Award,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { Offer } from '../types';
import { marketplaceService } from '../services/marketplaceService';

export const OfferComparisonPage: React.FC = () => {
  const { listings, offers, acceptOffer } = useMarketplace();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const listingParam = searchParams.get('listing');
  const [selectedListingId, setSelectedListingId] = useState<string>(
    listingParam && listings.some((l) => l.id === listingParam)
      ? listingParam
      : listings[0]?.id ?? ''
  );
  const [detailOffer, setDetailOffer] = useState<Offer | null>(null);
  const [sortBy, setSortBy] = useState<'net' | 'distance' | 'rating'>('net');

  const activeListing = listings.find((l) => l.id === selectedListingId) ?? listings[0];

  const listingOffers = useMemo(() => {
    const filtered = offers.filter((o) => o.listingId === activeListing?.id);
    return [...filtered].sort((a, b) => {
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.netPayment - a.netPayment;
    });
  }, [offers, activeListing, sortBy]);

  const highestNetPayment = useMemo(() => {
    if (listingOffers.length === 0) return 0;
    return Math.max(...listingOffers.map((o) => o.netPayment));
  }, [listingOffers]);

  const handleAccept = (offerId: string) => {
    const order = acceptOffer(offerId);
    if (order) {
      navigate(`/orders?order=${order.id}`);
    }
  };

  if (!activeListing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-heading text-2xl font-bold text-[#15231B]">No Active Listings</h1>
        <p className="text-sm text-[#647067]">Create a scrap listing first to receive and compare buyer offers.</p>
        <Link
          to="/sell"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#174D39] text-white text-sm font-semibold"
        >
          Sell Scrap Now
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F8F3]">
      <section className="sx-band sx-band--white" style={{ paddingBottom: 20 }}>
        <div className="sx-wrap">
      {/* Header + Listing Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="sx-eyebrow">Offers</span>
          <h1 className="sx-h1" style={{ fontSize: 'clamp(28px, 5vw, 46px)' }}>
            Every quote,
            <br />
            <span className="sx-accent">one clear winner.</span>
          </h1>
          <p className="sx-lead">
            Sorted by what actually reaches you after pickup charges. Pick any eligible buyer on net
            payout, distance or rating.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="w-full sm:w-auto min-w-0">
            <label className="block text-[11px] font-semibold text-[#647067] mb-1">
              Active Listing
            </label>
            <select
              value={activeListing.id}
              onChange={(e) => setSelectedListingId(e.target.value)}
              className="w-full sm:w-auto sm:max-w-[280px] px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm font-medium text-[#15231B] truncate"
            >
              {listings.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id} — {l.title} ({l.totalEstimatedWeightKg} kg)
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-auto min-w-0">
            <label className="block text-[11px] font-semibold text-[#647067] mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full sm:w-auto px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm font-medium text-[#15231B]"
            >
              <option value="net">Highest Est. Net Payment</option>
              <option value="distance">Nearest Buyer</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Listing Context & 3-Tier Price Clarity Banner */}
      <div className="bg-white border border-[#DFE5DE] rounded-[18px] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 flex items-center gap-4">
          <img
            src={activeListing.photos[0] ?? '/images/hero-scrap.jpg'}
            alt={activeListing.title}
            className="w-16 h-16 rounded-[10px] object-cover border border-[#DFE5DE] shrink-0"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#174D39]">{activeListing.id}</span>
              <span className="text-xs text-[#647067]">• {activeListing.locality}</span>
            </div>
            <h2 className="font-heading font-bold text-base text-[#15231B]">
              {activeListing.title}
            </h2>
            <p className="text-xs text-[#647067] mt-0.5">
              Est. Weight: <strong>{activeListing.totalEstimatedWeightKg} kg</strong> •{' '}
              {activeListing.items.map((i) => i.materialName).join(', ')}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE]">
            <span className="text-[#647067] block font-medium">1. Reference Rate</span>
            <strong className="text-sm text-[#15231B]">
              ~₹{activeListing.referenceEstimateValue}
            </strong>
            <p className="text-[11px] text-[#647067] mt-0.5">Indicative local market benchmark</p>
          </div>
          <div className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE]">
            <span className="text-[#647067] block font-medium">2. Dealer Offers</span>
            <strong className="text-sm text-[#174D39]">
              {listingOffers.length} Live Quote(s)
            </strong>
            <p className="text-[11px] text-[#647067] mt-0.5">
              Net = (Weight × Rate) − Charges
            </p>
          </div>
          <div className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE]">
            <span className="text-[#647067] block font-medium">3. Final Payment</span>
            <strong className="text-sm text-[#15231B]">After Inspection</strong>
            <p className="text-[11px] text-[#647067] mt-0.5">
              Confirmed on digital scale at pickup
            </p>
          </div>
        </div>
      </div>

      {/* Offer Cards Grid */}
      {listingOffers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                className={`bg-white rounded-[18px] p-5 flex flex-col justify-between gap-4 transition-all ${
                  isHighestNet
                    ? 'border-2 border-[#16A34A] shadow-sm'
                    : 'border border-[#DFE5DE]'
                }`}
              >
                <div className="space-y-4">
                  {/* Top Row: Buyer Info */}
                  <div className="flex items-start gap-3">
                    <img
                      src={offer.buyerPhoto}
                      alt={offer.buyerName}
                      className="w-12 h-12 rounded-[10px] object-cover border border-[#DFE5DE] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[6px] bg-[#F7F8F3] border border-[#DFE5DE] text-[#15231B]">
                          {offer.buyerType}
                        </span>
                        {isHighestNet && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-[#16A34A]/10 text-[#16A34A] inline-flex items-center gap-1">
                            <Award className="w-3 h-3" /> Highest Net
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading font-bold text-base text-[#15231B] mt-1 truncate">
                        {offer.buyerName}
                      </h3>
                      <div className="flex items-center gap-2.5 text-xs text-[#647067] mt-0.5">
                        {offer.verified && (
                          <span className="inline-flex items-center gap-0.5 text-[#174D39] font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5">
                          <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                          {offer.rating.toFixed(1)}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {offer.distanceKm} km
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price Calculation Breakdown */}
                  <div className="bg-[#F7F8F3] border border-[#DFE5DE] rounded-[10px] p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#647067]">Offered Rate</span>
                      <span className="font-semibold text-[#15231B]">
                        ₹{offer.offeredRatePerKg} / kg
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#647067]">Est. Scrap Weight</span>
                      <span className="font-semibold text-[#15231B]">
                        {offer.estimatedWeightKg} kg
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#647067]">Gross Scrap Value</span>
                      <span className="font-semibold text-[#15231B]">₹{offer.grossValue}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#647067]">Pickup / Service Charge</span>
                      <span
                        className={`font-semibold ${
                          offer.pickupCharge === 0 ? 'text-[#16A34A]' : 'text-[#D97706]'
                        }`}
                      >
                        {offer.pickupCharge === 0 ? 'Free (₹0)' : `− ₹${offer.pickupCharge}`}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#DFE5DE] flex justify-between items-baseline">
                      <span className="font-bold text-[#15231B]">Estimated Net Payment</span>
                      <span className="text-xl font-extrabold text-[#174D39]">
                        ₹{computedNet}
                      </span>
                    </div>
                  </div>

                  {/* Availability & Expiry */}
                  <div className="space-y-1.5 text-xs text-[#647067]">
                    <div className="flex items-center gap-2">
                      <Truck className="w-3.5 h-3.5 text-[#174D39] shrink-0" />
                      <span>Pickup: {offer.pickupAvailability}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#647067] shrink-0" />
                      <span>Expires: {offer.expiresAt}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 flex items-center gap-2.5">
                  {offer.status === 'accepted' ? (
                    <Link
                      to="/orders"
                      className="flex-1 py-2.5 px-4 rounded-[8px] bg-[#16A34A] text-white text-xs font-bold text-center inline-flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Accepted — Track Order
                    </Link>
                  ) : offer.status === 'declined' ? (
                    <button
                      type="button"
                      disabled
                      className="flex-1 py-2.5 px-4 rounded-[8px] bg-[#F7F8F3] text-[#647067] text-xs font-semibold border border-[#DFE5DE] cursor-not-allowed"
                    >
                      Another Offer Selected
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAccept(offer.id)}
                      className="flex-1 py-2.5 px-4 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Accept Offer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setDetailOffer(offer)}
                    className="py-2.5 px-3.5 rounded-[8px] border border-[#DFE5DE] hover:bg-[#F7F8F3] text-xs font-semibold text-[#15231B] cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#DFE5DE] rounded-[18px] p-10 text-center space-y-3">
          <Info className="w-8 h-8 text-[#174D39] mx-auto" />
          <h3 className="font-heading font-bold text-lg">Waiting for Buyer Offers</h3>
          <p className="text-sm text-[#647067]">
            Nearby buyers are reviewing your listing. You can also explore buyers directly.
          </p>
        </div>
      )}

      {/* Offer Detail Modal */}
      {detailOffer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFE5DE] rounded-[18px] max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#DFE5DE] pb-3">
              <div>
                <h3 className="font-heading font-bold text-lg text-[#15231B]">
                  {detailOffer.buyerName}
                </h3>
                <p className="text-xs text-[#647067]">
                  {detailOffer.buyerType} • {detailOffer.distanceKm} km away • ★ {detailOffer.rating}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOffer(null)}
                className="p-1.5 rounded-[8px] border border-[#DFE5DE] hover:bg-[#F7F8F3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#647067]">
                Buyer Notes &amp; Conditions
              </p>
              <p className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] text-xs text-[#15231B] leading-relaxed">
                {detailOffer.notes}
              </p>
            </div>

            <div className="bg-[#F7F8F3] border border-[#DFE5DE] rounded-[8px] p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Formula</span>
                <span className="font-mono text-[#647067]">
                  ({detailOffer.estimatedWeightKg} kg × ₹{detailOffer.offeredRatePerKg}) − ₹
                  {detailOffer.pickupCharge}
                </span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#174D39]">
                <span>Estimated Net Payment</span>
                <span>₹{detailOffer.netPayment}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Link
                to={`/buyers/${detailOffer.buyerId}`}
                className="text-xs font-semibold text-[#174D39] hover:underline"
              >
                View Full Buyer Profile
              </Link>
              {detailOffer.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => {
                    const id = detailOffer.id;
                    setDetailOffer(null);
                    handleAccept(id);
                  }}
                  className="px-5 py-2 rounded-[8px] bg-[#174D39] text-white text-xs font-semibold cursor-pointer"
                >
                  Accept This Offer
                </button>
              )}
            </div>
          </div>
        </div>
      )}
        </div>
      </section>
    </div>
  );
};
