import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { DEMO_CITIES } from '../../data/mockData';
import type { MaterialId } from '../../types';
import { BuyerCard } from '../common/BuyerCard';
import { marketplaceService } from '../../services/marketplaceService';

export const NearbyDealersSection: React.FC = () => {
  const { buyers, materials, selectedCity, setSelectedCity } = useMarketplace();
  const [maxDistance, setMaxDistance] = useState<number>(15);
  const [categoryFilter, setCategoryFilter] = useState<MaterialId | 'all'>('all');
  const [dealerType, setDealerType] = useState<string>('all');

  const filteredBuyers = useMemo(() => {
    return marketplaceService
      .filterEligibleBuyers({
        buyers,
        materialId: categoryFilter,
        maxDistanceKm: maxDistance,
        buyerType: dealerType,
      })
      .slice(0, 4);
  }, [buyers, categoryFilter, maxDistance, dealerType]);

  return (
    <section className="py-16 scravix-container">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
            Discover Scrap Dealers Near You
          </h2>
          <p className="text-[16px] text-[#64748B] mt-2">
            Find local scrap collectors and bulk dealers based on your location, scrap type and quantity.
          </p>
        </div>
      </div>

      {/* Discovery Filter Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
            Current Location
          </label>
          <select
            value={selectedCity.name}
            onChange={(e) => {
              const found = DEMO_CITIES.find((c) => c.name === e.target.value);
              if (found) setSelectedCity(found);
            }}
            className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm text-[#111827]"
          >
            {DEMO_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
            Distance Filter
          </label>
          <select
            value={maxDistance}
            onChange={(e) => setMaxDistance(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm text-[#111827]"
          >
            <option value={3}>Within 3 km</option>
            <option value={5}>Within 5 km</option>
            <option value={15}>Within 15 km</option>
            <option value={30}>Within 30 km</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
            Scrap Category
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as MaterialId | 'all')}
            className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm text-[#111827]"
          >
            <option value="all">All Categories</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
            Dealer Type
          </label>
          <select
            value={dealerType}
            onChange={(e) => setDealerType(e.target.value)}
            className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm text-[#111827]"
          >
            <option value="all">All Dealer Types</option>
            <option value="Local Collector">Local Collector</option>
            <option value="Scrap Shop">Scrap Shop</option>
            <option value="Bulk Dealer">Bulk Dealer</option>
            <option value="Recycler">Recycler</option>
          </select>
        </div>
      </div>

      {/* Horizontal Row of 3-4 Dealer Cards */}
      {filteredBuyers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredBuyers.map((buyer) => (
            <BuyerCard key={buyer.id} buyer={buyer} compact />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-8 text-center text-sm text-[#64748B]">
          No sample dealers match that filter combination. Try widening the distance filter.
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          to="/buyers"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] border border-[#16A34A] text-[#14532D] hover:bg-[#16A34A] hover:text-white font-semibold text-sm transition-colors"
        >
          <span>View All Nearby Dealers</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
};
