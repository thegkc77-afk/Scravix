import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, ShieldCheck, Truck, Package } from 'lucide-react';
import type { BuyerProfile } from '../../types';
import { MATERIAL_CATEGORIES } from '../../data/mockData';

interface BuyerCardProps {
  buyer: BuyerProfile;
  compact?: boolean;
  onSelectOnMap?: (buyer: BuyerProfile) => void;
}

export const BuyerCard: React.FC<BuyerCardProps> = ({ buyer, compact = false, onSelectOnMap }) => {
  const materialNames = buyer.acceptedMaterials
    .slice(0, 4)
    .map((id) => MATERIAL_CATEGORIES.find((m) => m.id === id)?.name ?? id);
  const extraCount = buyer.acceptedMaterials.length - 4;

  return (
    <div
      className="bg-white border border-[#DFE5DE] rounded-[12px] overflow-hidden hover:border-[#174D39]/40 hover:shadow-md transition-all flex flex-col"
      onMouseEnter={() => onSelectOnMap?.(buyer)}
    >
      <div className={`relative ${compact ? 'h-36' : 'h-44'} bg-[#F7F8F3] overflow-hidden`}>
        <img
          src={buyer.photos[0]}
          alt={buyer.businessName}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-[8px] bg-white/95 text-[#15231B] text-xs font-semibold border border-[#DFE5DE]">
            {buyer.buyerType}
          </span>
        </div>
        {buyer.verified && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-[8px] bg-[#174D39] text-[#C8E876] text-xs font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified</span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-heading font-bold text-base text-[#15231B] leading-snug">
              {buyer.businessName}
            </h3>
            <div className="flex items-center gap-1 shrink-0 bg-[#F7F8F3] px-2 py-0.5 rounded-[8px] border border-[#DFE5DE]">
              <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
              <span className="text-xs font-bold text-[#15231B]">{buyer.rating.toFixed(1)}</span>
              <span className="text-[11px] text-[#647067]">({buyer.reviewCount})</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#647067]">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#174D39]" />
              {buyer.locality} • {buyer.distanceKm} km away
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {materialNames.map((name) => (
              <span
                key={name}
                className="px-2 py-0.5 rounded-[6px] bg-[#F7F8F3] border border-[#DFE5DE] text-[11px] font-medium text-[#15231B]"
              >
                {name}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="px-2 py-0.5 rounded-[6px] bg-[#F7F8F3] text-[11px] text-[#647067]">
                +{extraCount} more
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#DFE5DE] space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#647067]">
            <span className="flex items-center gap-1">
              <Package className="w-3.5 h-3.5 text-[#174D39]" />
              {buyer.minQtyKg}–{buyer.maxQtyKg}+ kg
            </span>
            <span className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[#174D39]" />
              {buyer.pickupAvailable ? 'Doorstep Pickup' : 'Self-Delivery Only'}
            </span>
          </div>

          <Link
            to={`/buyers/${buyer.id}`}
            className="w-full inline-flex items-center justify-center px-4 py-2 rounded-[8px] border border-[#174D39] text-[#174D39] hover:bg-[#174D39] hover:text-white text-sm font-semibold transition-colors"
          >
            View Profile
          </Link>
        </div>
      </div>
    </div>
  );
};
