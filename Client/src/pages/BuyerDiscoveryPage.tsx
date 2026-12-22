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
  MapPin,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BuyerCard } from '../components/common/BuyerCard';
import { PatnaBuyersMap } from '../components/map/PatnaBuyersMap';
import type { MaterialId } from '../types';
import { marketplaceService } from '../services/marketplaceService';

const PAGE_SIZE = 3;

export const BuyerDiscoveryPage: React.FC = () => {
  const { buyers, materials, selectedCity } = useMarketplace();
  const [searchParams] = useSearchParams();

  const [locationQuery, setLocationQuery] = useState<string>(
    searchParams.get('loc') || selectedCity.pincode
  );
  const [materialId, setMaterialId] = useState<MaterialId | 'all'>(
    (searchParams.get('material') as MaterialId) || 'all'
  );
  const [quantityKg, setQuantityKg] = useState<number>(
    Math.min(500, Math.max(1, Number(searchParams.get('qty')) || 25))
  );
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(15);
  const [buyerType, setBuyerType] = useState<string>('all');
  const [doorstepOnly, setDoorstepOnly] = useState<boolean>(false);
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'Verified' | 'Sample Profile'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'distance' | 'offer'>('relevance');

  const [page, setPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [highlightedBuyerId, setHighlightedBuyerId] = useState<string | null>(null);
  const [groupPickupJoined, setGroupPickupJoined] = useState(false);

  const triggerRefresh = () => {
    setIsRefreshing(true);
    setPage(1);
    setTimeout(() => setIsRefreshing(false), 180);
  };

  const eligibleBuyers = useMemo(() => {
    const filtered = marketplaceService
      .filterEligibleBuyers({
        buyers,
        materialId,
        quantityKg,
        maxDistanceKm: maxRadiusKm,
        buyerType,
        doorstepOnly,
      })
      .filter((b) =>
        verificationFilter === 'all' ? true : b.verificationStatus === verificationFilter
      );

    const estimateNetForBuyer = (b: typeof buyers[0]) => {
      const rateObj =
        materialId !== 'all'
          ? b.sampleRates.find((r) => r.materialId === materialId)
          : b.sampleRates[0];
      const rate = rateObj?.ratePerKg ?? 25;
      const pickupFee = quantityKg >= b.freePickupAboveKg ? 0 : b.pickupChargeBase;
      return quantityKg * rate - pickupFee;
    };

    return [...filtered].sort((a, b) => {
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
      if (sortBy === 'offer') return estimateNetForBuyer(b) - estimateNetForBuyer(a);
      // relevance: combine distance & capacity match
      return a.distanceKm - b.distanceKm;
    });
  }, [
    buyers,
    materialId,
    quantityKg,
    maxRadiusKm,
    buyerType,
    doorstepOnly,
    verificationFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(eligibleBuyers.length / PAGE_SIZE));
  const paginatedBuyers = eligibleBuyers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const renderFilterControls = () => (
    <div className="space-y-4 text-sm">
      <div>
        <label className="block text-xs font-semibold text-[#111827] mb-1">
          Location or PIN Code
        </label>
        <div className="relative">
          <MapPin className="w-4 h-4 text-[#16A34A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={locationQuery}
            onChange={(e) => {
              setLocationQuery(e.target.value);
              triggerRefresh();
            }}
            placeholder="e.g. 800020 or Patna"
            className="w-full pl-9 pr-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#111827] mb-1">Scrap Category</label>
        <select
          value={materialId}
          onChange={(e) => {
            setMaterialId(e.target.value as MaterialId | 'all');
            triggerRefresh();
          }}
          className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-sm"
        >
          <option value="all">All Categories</option>
          {materials.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.hindiName})
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex justify-between text-xs font-semibold text-[#111827] mb-1">
          <span>Quantity Range</span>
          <span className="text-[#16A34A]">{quantityKg} kg</span>
        </div>
        <input
          type="range"
          min={1}
          max={500}
          value={quantityKg}
          onChange={(e) => {
            setQuantityKg(Number(e.target.value));
            triggerRefresh();
          }}
          className="w-full accent-[#16A34A]"
        />
        <div className="flex justify-between text-[11px] text-[#64748B]">
          <span>1 kg</span>
          <span>500 kg</span>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#111827] mb-1">
          Distance Radius ({maxRadiusKm} km)
        </label>
        <input
          type="range"
          min={2}
          max={30}
          value={maxRadiusKm}
          onChange={(e) => {
            setMaxRadiusKm(Number(e.target.value));
            triggerRefresh();
          }}
          className="w-full accent-[#16A34A]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#111827] mb-1">Dealer Type</label>
          <select
            value={buyerType}
            onChange={(e) => {
              setBuyerType(e.target.value);
              triggerRefresh();
            }}
            className="w-full px-2.5 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-xs"
          >
            <option value="all">All Types</option>
            <option value="Local Collector">Local Collector</option>
            <option value="Scrap Shop">Scrap Shop</option>
            <option value="Bulk Dealer">Bulk Dealer</option>
            <option value="Recycler">Recycler</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111827] mb-1">Verification</label>
          <select
            value={verificationFilter}
            onChange={(e) => {
              setVerificationFilter(e.target.value as typeof verificationFilter);
              triggerRefresh();
            }}
            className="w-full px-2.5 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="Sample Profile">Sample Profile</option>
            <option value="Verified">Verified Only</option>
          </select>
        </div>
      </div>

      <div className="pt-1 space-y-2">
        <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
          <input
            type="checkbox"
            checked={doorstepOnly}
            onChange={(e) => {
              setDoorstepOnly(e.target.checked);
              triggerRefresh();
            }}
            className="accent-[#16A34A] w-4 h-4 rounded"
          />
          Pickup availability (Doorstep)
        </label>
        <p className="text-[11px] text-[#64748B]">
          Ratings filter activates automatically once verified customer reviews are available.
        </p>
      </div>
    </div>
  );

  return (
    <div className="scravix-container py-8">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-6 border-b border-[#E2E8F0]">
        <div>
          <span className="inline-block px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold mb-2">
            Dealer Discovery
          </span>
          <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#111827] leading-tight">
            Find the Right Scrap Buyer Near You
          </h1>
          <p className="text-base text-[#64748B] mt-1">
            Showing <strong>{eligibleBuyers.length}</strong> sample profile(s) near{' '}
            <strong>{locationQuery || selectedCity.short}</strong> for{' '}
            <strong>{quantityKg} kg</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-[12px] px-3.5 py-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs font-semibold text-[#111827] bg-transparent focus:outline-none"
              aria-label="Sort dealers"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="distance">Sort: Distance</option>
              <option value="offer">Sort: Available Offer</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#111827]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
          </button>

          <div className="lg:hidden inline-flex rounded-[12px] border border-[#E2E8F0] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold flex items-center gap-1 ${
                mobileView === 'list' ? 'bg-[#16A34A] text-white' : 'text-[#64748B]'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setMobileView('map')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold flex items-center gap-1 ${
                mobileView === 'map' ? 'bg-[#16A34A] text-white' : 'text-[#64748B]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E2E8F0] rounded-[16px] p-5 sticky top-24">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[18px] text-[#111827]">Filters</h2>
            <button
              type="button"
              onClick={() => {
                setMaterialId('all');
                setQuantityKg(25);
                setMaxRadiusKm(15);
                setBuyerType('all');
                setDoorstepOnly(false);
                setVerificationFilter('all');
                triggerRefresh();
              }}
              className="text-xs font-semibold text-[#16A34A] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>
          {renderFilterControls()}
        </aside>

        {/* Scrollable Dealer Results + Pagination */}
        <div
          className={`lg:col-span-5 space-y-4 ${
            mobileView === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          {isRefreshing ? (
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-10 text-center space-y-2">
              <Loader2 className="w-6 h-6 text-[#16A34A] animate-spin mx-auto" />
              <p className="text-xs text-[#64748B]">Updating dealer results...</p>
            </div>
          ) : paginatedBuyers.length > 0 ? (
            <>
              {paginatedBuyers.map((buyer) => (
                <BuyerCard
                  key={buyer.id}
                  buyer={buyer}
                  compact
                  onSelectOnMap={(b) => setHighlightedBuyerId(b.id)}
                />
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between bg-white border border-[#E2E8F0] rounded-[12px] px-4 py-2.5 text-xs">
                  <span className="text-[#64748B]">
                    Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={page === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F8FAF9] border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#64748B]">
                <SearchX className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-[18px] text-[#111827]">
                  No dealers match your current filters
                </h3>
                <p className="text-sm text-[#64748B] mt-1 max-w-md mx-auto">
                  Try expanding your search radius, allowing self-delivery, or joining a scheduled group pickup.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setMaxRadiusKm(30)}
                  className="px-4 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                >
                  Increase Radius to 30 km
                </button>
                <button
                  type="button"
                  onClick={() => setDoorstepOnly(false)}
                  className="px-4 py-2 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-[#111827] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5" /> Allow Self-Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setGroupPickupJoined(true)}
                  className="px-4 py-2 rounded-[12px] border border-[#16A34A] text-[#14532D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  {groupPickupJoined ? 'Joined Group Pickup!' : 'Join Future Group Pickup'}
                </button>
              </div>
            </div>
          )}

          <div className="bg-[#14532D] text-white rounded-[16px] p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-bold text-sm">Want offers from all eligible dealers?</p>
              <p className="text-xs text-white/80">Post your scrap once and compare net payouts.</p>
            </div>
            <Link
              to={`/sell?material=${materialId === 'all' ? 'newspaper' : materialId}`}
              className="px-4 py-2.5 rounded-[12px] bg-[#16A34A] hover:bg-[#16A34A]/90 text-white text-xs font-semibold shrink-0"
            >
              List Scrap
            </Link>
          </div>
        </div>

        {/* Interactive Map Area */}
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

      {/* Mobile Bottom Sheet */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end lg:hidden">
          <div className="bg-white w-full rounded-t-[16px] p-5 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="font-bold text-base">Filter Dealers</h3>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="p-1.5 rounded-[12px] border border-[#E2E8F0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderFilterControls()}
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="w-full py-3 rounded-[12px] bg-[#16A34A] text-white font-semibold text-sm"
            >
              Show {eligibleBuyers.length} Dealers
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
