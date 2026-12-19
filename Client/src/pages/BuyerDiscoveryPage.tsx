import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Map as MapIcon,
  List,
  SlidersHorizontal,
  X,
  SearchX,
  Users,
  Truck,
  ArrowUpDown,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BuyerCard } from '../components/common/BuyerCard';
import { PatnaBuyersMap } from '../components/map/PatnaBuyersMap';
import type { MaterialId } from '../types';
import { marketplaceService } from '../services/marketplaceService';

export const BuyerDiscoveryPage: React.FC = () => {
  const { buyers, materials, selectedCity } = useMarketplace();
  const [searchParams] = useSearchParams();

  const [materialId, setMaterialId] = useState<MaterialId | 'all'>(
    (searchParams.get('material') as MaterialId) || 'all'
  );
  const [quantityKg, setQuantityKg] = useState<number>(
    Number(searchParams.get('qty')) || 25
  );
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(15);
  const [buyerType, setBuyerType] = useState<string>('all');
  const [minBuyingCap, setMinBuyingCap] = useState<number>(0);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [doorstepOnly, setDoorstepOnly] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'net_payment' | 'nearest' | 'rating' | 'fastest'>('net_payment');

  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [highlightedBuyerId, setHighlightedBuyerId] = useState<string | null>(null);
  const [groupPickupJoined, setGroupPickupJoined] = useState(false);

  const eligibleBuyers = useMemo(() => {
    const filtered = marketplaceService.filterEligibleBuyers({
      buyers,
      materialId,
      quantityKg,
      maxDistanceKm: maxRadiusKm,
      buyerType,
      verifiedOnly,
      doorstepOnly,
      minRating,
    }).filter((b) => b.minQtyKg >= minBuyingCap);

    const estimateNetForBuyer = (b: typeof buyers[0]) => {
      const rateObj =
        materialId !== 'all'
          ? b.rates.find((r) => r.materialId === materialId)
          : b.rates[0];
      const rate = rateObj?.ratePerKg ?? 25;
      const pickupFee = quantityKg >= b.freePickupAboveKg ? 0 : b.pickupChargeBase;
      return quantityKg * rate - pickupFee;
    };

    return [...filtered].sort((a, b) => {
      if (sortBy === 'nearest') return a.distanceKm - b.distanceKm;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'fastest') return a.distanceKm - b.distanceKm;
      return estimateNetForBuyer(b) - estimateNetForBuyer(a);
    });
  }, [
    buyers,
    materialId,
    quantityKg,
    maxRadiusKm,
    buyerType,
    minBuyingCap,
    verifiedOnly,
    doorstepOnly,
    minRating,
    sortBy,
  ]);

  const FilterControls = () => (
    <div className="space-y-4 text-sm">
      <div>
        <label className="block text-xs font-semibold text-[#15231B] mb-1">Scrap Material</label>
        <select
          value={materialId}
          onChange={(e) => setMaterialId(e.target.value as MaterialId | 'all')}
          className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
        >
          <option value="all">All Materials</option>
          {materials.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.hindiName})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#15231B] mb-1">Quantity (kg)</label>
          <input
            type="number"
            min={1}
            max={5000}
            value={quantityKg}
            onChange={(e) => setQuantityKg(Math.max(1, Number(e.target.value)))}
            className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#15231B] mb-1">
            Radius ({maxRadiusKm} km)
          </label>
          <input
            type="range"
            min={2}
            max={30}
            value={maxRadiusKm}
            onChange={(e) => setMaxRadiusKm(Number(e.target.value))}
            className="w-full accent-[#174D39] mt-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#15231B] mb-1">Buyer Type</label>
          <select
            value={buyerType}
            onChange={(e) => setBuyerType(e.target.value)}
            className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
          >
            <option value="all">All Types</option>
            <option value="Kabadiwala">Kabadiwala</option>
            <option value="Scrap Shop">Scrap Shop</option>
            <option value="Wholesale Dealer">Wholesale Dealer</option>
            <option value="Recycler">Recycler</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#15231B] mb-1">Minimum Rating</label>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
          >
            <option value={0}>Any Rating</option>
            <option value={4}>4.0+ Stars</option>
            <option value={4.5}>4.5+ Stars</option>
            <option value={4.8}>4.8+ Stars</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#15231B] mb-1">
          Min Buying Capacity
        </label>
        <select
          value={minBuyingCap}
          onChange={(e) => setMinBuyingCap(Number(e.target.value))}
          className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
        >
          <option value={0}>Any minimum</option>
          <option value={5}>5+ kg minimum</option>
          <option value={50}>50+ kg (Wholesale)</option>
        </select>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <label className="flex items-center gap-2 text-xs font-medium text-[#15231B] cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="accent-[#174D39] w-4 h-4 rounded"
          />
          Verified buyers only
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-[#15231B] cursor-pointer">
          <input
            type="checkbox"
            checked={doorstepOnly}
            onChange={(e) => setDoorstepOnly(e.target.checked)}
            className="accent-[#174D39] w-4 h-4 rounded"
          />
          Doorstep pickup available
        </label>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F7F8F3]">
      <section className="sx-band sx-band--white" style={{ paddingBottom: 20 }}>
        <div className="sx-wrap">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="sx-eyebrow">Buyers · {selectedCity.short}</span>
          <h1 className="sx-h1" style={{ fontSize: 'clamp(28px, 5vw, 46px)' }}>
            Every buyer,
            <br />
            <span className="sx-accent">one shortlist.</span>
          </h1>
          <p className="sx-lead">
            Showing <strong className="text-[#15231B]">{eligibleBuyers.length}</strong> eligible
            {eligibleBuyers.length === 1 ? ' buyer' : ' buyers'} for{' '}
            <strong className="text-[#15231B]">{quantityKg} kg</strong>
            {materialId !== 'all' ? ` of ${materialId}` : ''} within {maxRadiusKm} km.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 bg-white border border-[#DFE5DE] rounded-[8px] px-3 py-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#647067]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs font-semibold text-[#15231B] bg-transparent focus:outline-none"
              aria-label="Sort buyers"
            >
              <option value="net_payment">Highest Est. Net Payment</option>
              <option value="nearest">Nearest Buyer</option>
              <option value="rating">Highest Rated</option>
              <option value="fastest">Fastest Pickup</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-xs font-semibold text-[#15231B]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
          </button>

          <div className="lg:hidden inline-flex rounded-[8px] border border-[#DFE5DE] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold flex items-center gap-1 ${
                mobileView === 'list' ? 'bg-[#174D39] text-white' : 'text-[#647067]'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setMobileView('map')}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold flex items-center gap-1 ${
                mobileView === 'map' ? 'bg-[#174D39] text-white' : 'text-[#647067]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map
            </button>
          </div>
        </div>
      </div>

        </div>
      </section>

      <section className="sx-band" style={{ paddingTop: 24 }}>
        <div className="sx-wrap">
      {/* Desktop Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Filters (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#DFE5DE] rounded-[18px] p-5 sticky top-24">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-bold text-base text-[#15231B]">Filters</h2>
            <button
              type="button"
              onClick={() => {
                setMaterialId('all');
                setQuantityKg(25);
                setMaxRadiusKm(15);
                setBuyerType('all');
                setVerifiedOnly(false);
                setDoorstepOnly(false);
                setMinRating(0);
                setMinBuyingCap(0);
              }}
              className="text-xs font-semibold text-[#174D39] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>
          <FilterControls />
        </aside>

        {/* Center List */}
        <div
          className={`lg:col-span-5 space-y-4 ${
            mobileView === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          {eligibleBuyers.length > 0 ? (
            eligibleBuyers.map((buyer) => (
              <BuyerCard
                key={buyer.id}
                buyer={buyer}
                compact
                onSelectOnMap={(b) => setHighlightedBuyerId(b.id)}
              />
            ))
          ) : (
            <div className="bg-white border border-[#DFE5DE] rounded-[18px] p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-center mx-auto text-[#647067]">
                <SearchX className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-[#15231B]">
                  No eligible buyers match your current filters
                </h3>
                <p className="text-xs text-[#647067] mt-1 max-w-md mx-auto">
                  Try expanding your search radius, allowing self-delivery, or joining a scheduled group pickup in {selectedCity.short}.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setMaxRadiusKm(30)}
                  className="sx-btn sx-btn--primary sx-btn--sm"
                >
                  Increase Radius to 30 km
                </button>
                <button
                  type="button"
                  onClick={() => setDoorstepOnly(false)}
                  className="px-4 py-2 rounded-[8px] border border-[#DFE5DE] bg-[#F7F8F3] text-[#15231B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5" /> Allow Self-Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setGroupPickupJoined(true)}
                  className="px-4 py-2 rounded-[8px] border border-[#174D39] text-[#174D39] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  {groupPickupJoined ? 'Joined Group Pickup!' : 'Join Future Group Pickup'}
                </button>
              </div>
            </div>
          )}

          <div className="bg-[#123E2E] text-white rounded-[18px] p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-heading font-bold text-sm">Want offers from all eligible buyers?</p>
              <p className="text-xs text-white/75">Post your scrap once and compare net payouts.</p>
            </div>
            <Link
              to={`/sell?material=${materialId === 'all' ? 'newspaper' : materialId}`}
              className="sx-btn sx-btn--lime sx-btn--sm shrink-0"
            >
              List Scrap
            </Link>
          </div>
        </div>

        {/* Right Interactive Map */}
        <div
          className={`lg:col-span-4 lg:sticky lg:top-24 h-[460px] lg:h-[640px] ${
            mobileView === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <PatnaBuyersMap
            buyers={eligibleBuyers}
            center={[selectedCity.lat, selectedCity.lng]}
            highlightedBuyerId={highlightedBuyerId}
            onSelectBuyer={(id) => setHighlightedBuyerId(id)}
          />
        </div>
      </div>

        </div>
      </section>

      {/* Mobile Bottom Sheet for Filters */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end lg:hidden">
          <div className="bg-white w-full rounded-t-[16px] p-5 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFE5DE] pb-3">
              <h3 className="font-heading font-bold text-base">Filter Buyers</h3>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="p-1.5 rounded-[8px] border border-[#DFE5DE]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <FilterControls />
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="sx-btn sx-btn--primary sx-btn--block"
            >
              Show {eligibleBuyers.length} Buyers
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
