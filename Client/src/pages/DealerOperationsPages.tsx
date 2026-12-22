import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Scale,
  CheckCircle2,
  Search,
  Calendar,
  List,
  ArrowLeft,
  Truck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DealerPortalLayout } from '../components/layout/DealerPortalLayout';
import type { MaterialId } from '../types';

/* 1. INCOMING REQUESTS */
export const DealerIncomingRequestsPage: React.FC = () => {
  const { listings, materials } = useMarketplace();
  const [materialFilter, setMaterialFilter] = useState<MaterialId | 'all'>('all');
  const [pickupFilter, setPickupFilter] = useState<'all' | 'doorstep' | 'self_delivery'>('all');

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      if (materialFilter !== 'all' && !l.items.some((i) => i.materialId === materialFilter)) {
        return false;
      }
      if (pickupFilter !== 'all' && l.pickupMode !== pickupFilter) return false;
      return true;
    });
  }, [listings, materialFilter, pickupFilter]);

  return (
    <DealerPortalLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">Incoming Scrap Requests</h1>
            <p className="text-xs text-[#64748B]">
              Review nearby requests and submit competitive rate offers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={materialFilter}
              onChange={(e) => setMaterialFilter(e.target.value as MaterialId | 'all')}
              className="px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-xs font-semibold"
            >
              <option value="all">All Materials</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <select
              value={pickupFilter}
              onChange={(e) => setPickupFilter(e.target.value as typeof pickupFilter)}
              className="px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-xs font-semibold"
            >
              <option value="all">All Pickup Modes</option>
              <option value="doorstep">Doorstep Pickup</option>
              <option value="self_delivery">Self-Delivery</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden flex flex-col justify-between"
            >
              <div className="h-40 bg-[#F8FAF9] relative">
                <img
                  src={req.photos[0] ?? '/images/hero-scrap.jpg'}
                  alt={req.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[10px] bg-white/95 text-xs font-bold text-[#14532D] border border-[#E2E8F0]">
                  {req.id}
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-[10px] bg-[#DCFCE7] text-xs font-bold text-[#14532D] capitalize">
                  {req.status.replace('_', ' ')}
                </span>
              </div>

              <div className="p-5 space-y-3">
                <h2 className="font-bold text-base text-[#111827]">{req.title}</h2>
                <div className="flex flex-wrap gap-3 text-xs text-[#64748B]">
                  <span className="flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-[#16A34A]" /> {req.totalEstimatedWeightKg} kg
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#16A34A]" /> {req.locality}
                  </span>
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#16A34A]" />{' '}
                    {req.pickupMode === 'doorstep' ? 'Doorstep' : 'Self-Delivery'}
                  </span>
                </div>
                <p className="text-xs text-[#64748B]">Preferred Slot: {req.preferredSlot}</p>

                <Link
                  to={`/dealer/submit-offer/${req.id}`}
                  className="w-full inline-flex items-center justify-center py-2.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors"
                >
                  Submit Offer
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DealerPortalLayout>
  );
};

/* 2. SUBMIT OFFER */
export const DealerSubmitOfferPage: React.FC = () => {
  const { listingId } = useParams<{ listingId?: string }>();
  const navigate = useNavigate();
  const { listings, buyers, submitDealerOffer } = useMarketplace();
  const dealer = buyers[0];
  const listing = listings.find((l) => l.id === listingId) ?? listings[0];

  const [ratePerKg, setRatePerKg] = useState(40);
  const [pickupCharge, setPickupCharge] = useState(0);
  const [availability, setAvailability] = useState('Tomorrow, 10:00 AM – 1:00 PM');
  const [validity, setValidity] = useState('24 hours');
  const [conditions, setConditions] = useState('Calibrated digital scale weighing at doorstep.');
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!listing) {
    return (
      <DealerPortalLayout>
        <p className="text-sm text-[#64748B]">No scrap request found.</p>
      </DealerPortalLayout>
    );
  }

  const grossValue = Math.round(ratePerKg * listing.totalEstimatedWeightKg);
  const netPayment = Math.max(0, grossValue - pickupCharge);

  const handleConfirmSubmit = () => {
    submitDealerOffer({
      listingId: listing.id,
      buyerId: dealer.id,
      offeredRatePerKg: ratePerKg,
      pickupCharge,
      pickupAvailability: availability,
      notes: `${conditions} (Valid for ${validity})`,
    });
    setConfirmOpen(false);
    navigate('/dealer/offers');
  };

  return (
    <DealerPortalLayout>
      <div className="space-y-5 max-w-4xl">
        <Link
          to="/dealer/requests"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Incoming Requests
        </Link>

        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
          <div className="border-b border-[#E2E8F0] pb-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#16A34A]">{listing.id}</span>
              <h1 className="text-2xl font-bold text-[#111827]">Submit Offer — {listing.title}</h1>
              <p className="text-xs text-[#64748B]">
                Est. Weight: {listing.totalEstimatedWeightKg} kg • {listing.locality}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Proposed Rate (₹/kg)</label>
              <input
                type="number"
                min={1}
                value={ratePerKg}
                onChange={(e) => setRatePerKg(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Pickup Charges (₹)</label>
              <input
                type="number"
                min={0}
                value={pickupCharge}
                onChange={(e) => setPickupCharge(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Pickup Availability</label>
              <input
                type="text"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Offer Validity</label>
              <select
                value={validity}
                onChange={(e) => setValidity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white"
              >
                <option>12 hours</option>
                <option>24 hours</option>
                <option>48 hours</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Offer Conditions</label>
            <textarea
              rows={2}
              value={conditions}
              onChange={(e) => setConditions(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
            />
          </div>

          <div className="p-4 rounded-[12px] bg-[#DCFCE7]/40 border border-[#16A34A]/20 grid grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[#64748B] block">Gross Value</span>
              <strong className="text-base text-[#111827]">₹{grossValue}</strong>
            </div>
            <div>
              <span className="text-[#64748B] block">Pickup Charge</span>
              <strong className="text-base text-[#111827]">− ₹{pickupCharge}</strong>
            </div>
            <div>
              <span className="text-[#64748B] block">Est. Net Payment</span>
              <strong className="text-lg text-[#14532D]">₹{netPayment}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="w-full py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-sm cursor-pointer"
          >
            Review &amp; Submit Offer
          </button>
        </div>

        {confirmOpen && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-md w-full p-6 space-y-4 shadow-lg">
              <h2 className="font-bold text-lg text-[#111827]">Confirm Offer Submission</h2>
              <p className="text-sm text-[#64748B]">
                Submit offer of <strong>₹{ratePerKg}/kg</strong> (Estimated Net{' '}
                <strong className="text-[#14532D]">₹{netPayment}</strong>) for listing{' '}
                <strong>{listing.id}</strong>?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="px-4 py-2 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  className="px-5 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm &amp; Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DealerPortalLayout>
  );
};

/* 3. MY OFFERS */
export const DealerMyOffersPage: React.FC = () => {
  const { offers, buyers } = useMarketplace();
  const dealer = buyers[0];
  const [statusTab, setStatusTab] = useState<'all' | 'pending' | 'accepted' | 'declined' | 'expired'>('all');
  const [search, setSearch] = useState('');

  const myOffers = offers.filter((o) => {
    if (o.buyerId !== dealer.id) return false;
    if (statusTab !== 'all' && o.status !== statusTab) return false;
    if (search.trim() && !o.listingId.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <DealerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#111827]">My Submitted Offers</h1>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listing ID..."
              className="pl-8 pr-3 py-1.5 rounded-[10px] border border-[#E2E8F0] text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'pending', 'accepted', 'declined', 'expired'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setStatusTab(t)}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold capitalize cursor-pointer ${
                statusTab === t ? 'bg-[#16A34A] text-white' : 'bg-[#F8FAF9] text-[#64748B]'
              }`}
            >
              {t === 'declined' ? 'Rejected' : t}
            </button>
          ))}
        </div>

        {myOffers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                  <th className="py-2.5">Offer ID</th>
                  <th className="py-2.5">Listing</th>
                  <th className="py-2.5">Rate</th>
                  <th className="py-2.5">Net Payout</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {myOffers.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 font-bold">{o.id}</td>
                    <td className="py-3">{o.listingId}</td>
                    <td className="py-3">₹{o.offeredRatePerKg}/kg</td>
                    <td className="py-3 font-bold text-[#14532D]">₹{o.netPayment}</td>
                    <td className="py-3 capitalize">{o.status === 'declined' ? 'Rejected' : o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#64748B] py-6 text-center">No offers match this filter.</p>
        )}
      </div>
    </DealerPortalLayout>
  );
};

/* 4. PICKUP MANAGEMENT */
export const DealerPickupsPage: React.FC = () => {
  const { orders, advanceOrderStatus } = useMarketplace();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [confirmedWeights, setConfirmedWeights] = useState<Record<string, number>>({});

  return (
    <DealerPortalLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#111827]">Pickup Management</h1>
          <div className="inline-flex rounded-[12px] border border-[#E2E8F0] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                view === 'list' ? 'bg-[#16A34A] text-white' : 'text-[#64748B]'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                view === 'calendar' ? 'bg-[#16A34A] text-white' : 'text-[#64748B]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Calendar
            </button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-10 text-center text-sm text-[#64748B]">
            No pickups scheduled yet. When a customer accepts your offer, the pickup appears here.
          </div>
        ) : view === 'calendar' ? (
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {orders.map((o) => (
              <div key={o.id} className="p-4 rounded-[12px] bg-[#DCFCE7]/35 border border-[#16A34A]/25 space-y-1.5 text-xs">
                <span className="font-bold text-[#14532D]">{o.scheduledSlot}</span>
                <p className="font-semibold text-[#111827]">{o.id} — {o.materialSummary}</p>
                <p className="text-[#64748B]">{o.address}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#16A34A]">{o.id}</span>
                    <span className="px-2.5 py-0.5 rounded-[8px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs font-semibold capitalize">
                      {o.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-[#111827]">{o.materialSummary}</p>
                  <p className="text-xs text-[#64748B]">
                    {o.address} • {o.scheduledSlot}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="number"
                    min={1}
                    placeholder={`Actual kg (est ${o.estimatedWeightKg})`}
                    value={confirmedWeights[o.id] ?? ''}
                    onChange={(e) =>
                      setConfirmedWeights((prev) => ({ ...prev, [o.id]: Number(e.target.value) }))
                    }
                    className="w-40 px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-xs"
                  />
                  {o.status !== 'order_completed' && (
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(o.id, 'order_completed')}
                      className="px-4 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Weight &amp; Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DealerPortalLayout>
  );
};

/* 5. PRICE MANAGEMENT */
export const DealerPricingPage: React.FC = () => {
  const { buyers, updateBuyerRate } = useMarketplace();
  const dealer = buyers[0];
  const [savedBanner, setSavedBanner] = useState(false);

  return (
    <DealerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">Price Management</h1>
            <p className="text-xs text-[#64748B]">
              Edit your material-wise buying rates, accepted quantities, and availability.
            </p>
          </div>
          {savedBanner && (
            <span className="px-3 py-1 rounded-[10px] bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">
              Rates Updated
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                <th className="py-2.5">Material</th>
                <th className="py-2.5">Rate (₹/kg)</th>
                <th className="py-2.5">Accepted Qty</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {dealer.sampleRates.map((r) => (
                <tr key={r.materialId}>
                  <td className="py-3 font-semibold text-[#111827]">{r.materialName}</td>
                  <td className="py-3">
                    <input
                      type="number"
                      defaultValue={r.ratePerKg}
                      onBlur={(e) => {
                        updateBuyerRate(dealer.id, r.materialId, Number(e.target.value));
                        setSavedBanner(true);
                      }}
                      className="w-24 px-2.5 py-1.5 rounded-[10px] border border-[#E2E8F0] font-bold text-[#14532D]"
                    />
                  </td>
                  <td className="py-3 text-[#64748B]">
                    {dealer.minQtyKg}–{dealer.maxQtyKg} kg
                  </td>
                  <td className="py-3">
                    <span className="px-2.5 py-0.5 rounded-[8px] bg-[#DCFCE7] text-[#14532D] font-semibold">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DealerPortalLayout>
  );
};
