import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Truck, Package, Star } from 'lucide-react';
import type { BuyerProfile } from '../../types';
import { MATERIAL_CATEGORIES } from '../../data/mockData';

interface BuyerCardProps {
  buyer: BuyerProfile;
  compact?: boolean;
  onSelectOnMap?: (buyer: BuyerProfile) => void;
}

export const BuyerCard: React.FC<BuyerCardProps> = ({ buyer, compact = false, onSelectOnMap }) => {
  const materialNames = buyer.acceptedMaterials
    .slice(0, 3)
    .map((id) => MATERIAL_CATEGORIES.find((m) => m.id === id)?.name ?? id);
  const extraCount = buyer.acceptedMaterials.length - 3;

  return (
    <div
      className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden hover:border-[#16A34A]/60 hover:shadow-md transition-all duration-200 flex flex-col"
      onMouseEnter={() => onSelectOnMap?.(buyer)}
    >
      {/* Business Cover Image */}
      <div className={`relative ${compact ? 'h-36' : 'h-44'} bg-[#F8FAF9] overflow-hidden`}>
        <img
          src={buyer.photos[0]}
          alt={buyer.businessName}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-[12px] bg-white/95 text-[#111827] text-xs font-semibold border border-[#E2E8F0]">
            {buyer.buyerType}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span
            className={`px-2.5 py-1 rounded-[12px] text-xs font-semibold border ${
              buyer.verificationStatus === 'Verified'
                ? 'bg-[#16A34A] text-white border-[#16A34A]'
                : 'bg-white/95 text-[#64748B] border-[#E2E8F0]'
            }`}
          >
            {buyer.verificationStatus}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {/* Dealer Profile Avatar + Business Name */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] text-[#14532D] font-bold text-sm flex items-center justify-center shrink-0">
              {buyer.businessName.charAt(0)}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[18px] text-[#111827] leading-snug line-clamp-2">
                {buyer.businessName}
              </h3>
              <div className="flex items-center gap-2 text-xs text-[#64748B] mt-1">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-[#64748B]" />
                  No reviews yet
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                  ~{buyer.distanceKm} km (Sample)
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#64748B]">{buyer.locality}, {buyer.city}</p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {materialNames.map((name) => (
              <span
                key={name}
                className="px-2.5 py-1 rounded-[8px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs font-medium text-[#111827]"
              >
                {name}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="px-2.5 py-1 rounded-[8px] bg-[#F8FAF9] text-xs text-[#64748B]">
                +{extraCount} more
              </span>
            )}
          </div>
        </div>

        <div className="pt-3.5 border-t border-[#E2E8F0] space-y-3">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span className="flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#16A34A]" />
              {buyer.minQtyKg}–{buyer.maxQtyKg} kg
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#16A34A]" />
              {buyer.pickupAvailable ? 'Pickup Available' : 'Drop-off Only'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={`/buyers/${buyer.id}`}
              className="inline-flex items-center justify-center px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-[#111827] text-xs font-semibold transition-colors"
            >
              View Profile
            </Link>
            <Link
              to={`/sell?material=${buyer.acceptedMaterials[0]}`}
              className="inline-flex items-center justify-center px-3 py-2.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors"
            >
              Request Offer
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
