import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  Truck,
  Package,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MATERIAL_CATEGORIES } from '../data/mockData';

export const BuyerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { buyers } = useMarketplace();
  const buyer = buyers.find((b) => b.id === id) ?? buyers[0];
  const [contactOpen, setContactOpen] = useState(false);

  if (!buyer) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/buyers"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D39] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Nearby Buyers
      </Link>

      {/* Top Header Card */}
      <div className="bg-white border border-[#DFE5DE] rounded-[12px] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 h-60 md:h-auto bg-[#F7F8F3]">
            <img
              src={buyer.photos[0]}
              alt={buyer.businessName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-7 p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] text-xs font-semibold text-[#15231B]">
                  {buyer.buyerType}
                </span>
                {buyer.verified && (
                  <span className="px-2.5 py-1 rounded-[8px] bg-[#174D39] text-[#C8E876] text-xs font-semibold inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Buyer (Demo)
                  </span>
                )}
              </div>

              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
                {buyer.businessName}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#647067]">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-[#D97706] text-[#D97706]" />
                  <strong className="text-[#15231B]">{buyer.rating.toFixed(1)}</strong> (
                  {buyer.reviewCount} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#174D39]" />
                  {buyer.locality}, {buyer.city} ({buyer.pincode}) • {buyer.distanceKm} km away
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#174D39]" />
                  {buyer.businessHours}
                </span>
              </div>

              <p className="text-sm text-[#647067] leading-relaxed pt-1">{buyer.about}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#DFE5DE]">
              <Link
                to={`/sell?material=${buyer.acceptedMaterials[0]}`}
                className="px-5 py-2.5 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-sm font-semibold transition-colors"
              >
                Request Offer
              </Link>
              <button
                type="button"
                onClick={() => setContactOpen((o) => !o)}
                className="px-4 py-2.5 rounded-[8px] border border-[#DFE5DE] hover:bg-[#F7F8F3] text-sm font-semibold text-[#15231B] inline-flex items-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#174D39]" /> Contact Options
              </button>
            </div>

            {contactOpen && (
              <div className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] text-xs text-[#15231B] flex items-center justify-between">
                <span>
                  Platform Messaging &amp; Masked Call Relay enabled after offer acceptance. ({buyer.responseTime})
                </span>
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Buying Rates & Accepted Materials */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#15231B]">
              Current Buying Rates
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#DFE5DE] text-xs text-[#647067] uppercase">
                    <th className="py-2.5">Material</th>
                    <th className="py-2.5">Buying Rate</th>
                    <th className="py-2.5 text-right">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE5DE]">
                  {buyer.rates.map((r) => (
                    <tr key={r.materialId}>
                      <td className="py-3 font-medium text-[#15231B]">{r.materialName}</td>
                      <td className="py-3 font-bold text-[#174D39]">₹{r.ratePerKg} / kg</td>
                      <td className="py-3 text-right text-xs text-[#647067]">{r.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#15231B]">
              Customer Reviews
            </h2>
            {buyer.reviews.length > 0 ? (
              <div className="space-y-4">
                {buyer.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-[12px] bg-[#F7F8F3] border border-[#DFE5DE] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#15231B]">
                        {rev.customerName} •{' '}
                        <span className="font-normal text-xs text-[#647067]">{rev.locality}</span>
                      </span>
                      <span className="text-xs font-bold text-[#D97706]">★ {rev.rating}</span>
                    </div>
                    <p className="text-sm text-[#15231B]">{rev.comment}</p>
                    <p className="text-[11px] text-[#647067]">
                      Sold: {rev.materialSold} • {rev.date}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#647067]">No reviews yet for this demo profile.</p>
            )}
          </div>
        </div>

        {/* Right: Capacity, Service Area, Pickup Conditions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#15231B]">
              Service &amp; Capacity Details
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Package className="w-4 h-4 text-[#174D39] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#15231B]">Quantity Capacity</p>
                  <p className="text-xs text-[#647067]">
                    {buyer.minQtyKg} kg minimum to {buyer.maxQtyKg}+ kg maximum
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-[#174D39] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#15231B]">Pickup Conditions</p>
                  <p className="text-xs text-[#647067]">{buyer.pickupCondition}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#174D39] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#15231B]">Service Radius</p>
                  <p className="text-xs text-[#647067]">
                    Up to {buyer.serviceRadiusKm} km around {buyer.locality}, {buyer.city}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DFE5DE]">
              <p className="text-xs font-semibold text-[#15231B] mb-2">Accepted Categories</p>
              <div className="flex flex-wrap gap-1.5">
                {buyer.acceptedMaterials.map((matId) => {
                  const mat = MATERIAL_CATEGORIES.find((m) => m.id === matId);
                  return (
                    <span
                      key={matId}
                      className="px-2.5 py-1 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] text-xs font-medium text-[#15231B]"
                    >
                      {mat?.name ?? matId}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
