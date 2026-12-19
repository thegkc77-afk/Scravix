import React, { useState } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Send,
  PackageCheck,
  Truck,
  IndianRupee,
  Layers,
  Scale,
  Boxes,
  Receipt,
  Store,
  Settings,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useMarketplace } from '../context/MarketplaceContext';
import type { ScrapListing } from '../types';

type DealerTab =
  | 'overview'
  | 'requests'
  | 'my-offers'
  | 'active-orders'
  | 'pickup-mgmt'
  | 'rates'
  | 'materials'
  | 'capacity'
  | 'inventory'
  | 'transactions'
  | 'profile'
  | 'settings';

const PURCHASE_CHART_DATA = [
  { material: 'Iron', kg: 420 },
  { material: 'Newspaper', kg: 310 },
  { material: 'Cardboard', kg: 280 },
  { material: 'Copper', kg: 64 },
  { material: 'Aluminium', kg: 115 },
  { material: 'E-waste', kg: 92 },
];

export const DealerDashboardPage: React.FC = () => {
  const {
    buyers,
    listings,
    offers,
    orders,
    transactions,
    materials,
    submitDealerOffer,
    updateBuyerRate,
  } = useMarketplace();

  const dealer = buyers[0]; // Patliputra Metal & Scrap Traders (Demo)
  const [tab, setTab] = useState<DealerTab>('overview');
  const [selectedRequest, setSelectedRequest] = useState<ScrapListing | null>(listings[0] ?? null);

  // Submit Offer Form State
  const [offerRate, setOfferRate] = useState<number>(36);
  const [offerCharge, setOfferCharge] = useState<number>(0);
  const [offerSlot, setOfferSlot] = useState('Tomorrow, 10:00 AM – 12:00 PM');
  const [offerNotes, setOfferNotes] = useState('Digital scale weighing + instant UPI.');
  const [offerSuccess, setOfferSuccess] = useState(false);

  // Capacity & Settings state
  const [minCap, setMinCap] = useState(dealer.minQtyKg);
  const [maxCap, setMaxCap] = useState(dealer.maxQtyKg);
  const [radiusKm, setRadiusKm] = useState(dealer.serviceRadiusKm);
  const [pickupEnabled, setPickupEnabled] = useState(dealer.pickupAvailable);

  const sidebarItems: { id: DealerTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'requests', label: 'Nearby Scrap Requests', icon: MapPin },
    { id: 'my-offers', label: 'My Offers', icon: Send },
    { id: 'active-orders', label: 'Active Orders', icon: PackageCheck },
    { id: 'pickup-mgmt', label: 'Pickup Management', icon: Truck },
    { id: 'rates', label: 'Scrap Rates', icon: IndianRupee },
    { id: 'materials', label: 'Accepted Materials', icon: Layers },
    { id: 'capacity', label: 'Purchasing Capacity', icon: Scale },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'profile', label: 'Business Profile', icon: Store },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;
    submitDealerOffer({
      listingId: selectedRequest.id,
      buyerId: dealer.id,
      offeredRatePerKg: offerRate,
      pickupCharge: offerCharge,
      pickupAvailability: offerSlot,
      notes: offerNotes,
    });
    setOfferSuccess(true);
    setTimeout(() => setOfferSuccess(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile tab bar */}
        <div className="lg:hidden -mx-4 px-4 overflow-x-auto">
          <div className="flex items-center gap-1.5 w-max">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#174D39] text-white'
                      : 'bg-white border border-[#DFE5DE] text-[#647067]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar (desktop) */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#DFE5DE] rounded-[12px] p-3 space-y-1">
          <div className="px-3 py-2.5 border-b border-[#DFE5DE] mb-2">
            <p className="font-heading font-bold text-sm text-[#15231B] truncate">
              {dealer.businessName}
            </p>
            <p className="text-xs text-[#174D39] font-medium">
              {dealer.buyerType} • Verified (Demo)
            </p>
          </div>
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#174D39] text-white font-semibold'
                    : 'text-[#647067] hover:bg-[#F7F8F3] hover:text-[#15231B]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: 'Local Requests', value: `${listings.length}` },
                  { label: 'Pending Offers', value: `${offers.filter((o) => o.buyerId === dealer.id).length}` },
                  { label: 'Accepted Orders', value: `${orders.length}` },
                  { label: 'Purchased Weight', value: '1,281 kg' },
                  { label: 'Purchase Spend', value: '₹78,450' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-[#DFE5DE] rounded-[12px] p-4"
                  >
                    <span className="text-[11px] font-medium text-[#647067] block">{kpi.label}</span>
                    <strong className="font-heading text-xl font-extrabold text-[#15231B]">
                      {kpi.value}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Material-wise Purchasing Chart */}
              <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading font-bold text-base text-[#15231B]">
                    Material-wise Purchasing (kg — Last 30 Days)
                  </h2>
                  <span className="text-xs text-[#647067]">Demo Analytics</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={PURCHASE_CHART_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DFE5DE" />
                      <XAxis dataKey="material" tick={{ fontSize: 12, fill: '#647067' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#647067' }} />
                      <Tooltip />
                      <Bar dataKey="kg" fill="#174D39" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-3">
                <h2 className="font-heading font-bold text-base text-[#15231B]">
                  Recent Purchase Settlements
                </h2>
                <div className="space-y-2">
                  {transactions.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-between text-xs"
                    >
                      <span>
                        <strong>{t.materialSummary}</strong> ({t.weightKg} kg) • {t.date}
                      </span>
                      <span className="font-bold text-[#15231B]">₹{t.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'requests' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* List of local requests */}
              <div className="lg:col-span-5 space-y-3">
                <h2 className="font-heading font-bold text-base text-[#15231B]">
                  Available Local Requests
                </h2>
                {listings.map((req) => (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => setSelectedRequest(req)}
                    className={`w-full text-left p-4 rounded-[12px] border transition-colors cursor-pointer ${
                      selectedRequest?.id === req.id
                        ? 'bg-[#F7F8F3] border-[#174D39]'
                        : 'bg-white border-[#DFE5DE]'
                    }`}
                  >
                    <div className="flex justify-between text-xs font-bold text-[#174D39]">
                      <span>{req.id}</span>
                      <span>{req.totalEstimatedWeightKg} kg</span>
                    </div>
                    <p className="font-semibold text-sm text-[#15231B] mt-1">{req.title}</p>
                    <p className="text-xs text-[#647067] mt-0.5">
                      {req.locality} ({req.pincode}) • {req.pickupMode}
                    </p>
                  </button>
                ))}
              </div>

              {/* Request Detail + Submit Offer Form */}
              {selectedRequest && (
                <div className="lg:col-span-7 bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#174D39]">{selectedRequest.id}</span>
                      <h3 className="font-heading font-bold text-lg text-[#15231B]">
                        {selectedRequest.title}
                      </h3>
                      <p className="text-xs text-[#647067]">
                        Approx. Location: {selectedRequest.locality}, {selectedRequest.city} ({selectedRequest.pincode})
                      </p>
                    </div>
                    <img
                      src={selectedRequest.photos[0]}
                      alt={selectedRequest.title}
                      className="w-16 h-16 rounded-[8px] object-cover border border-[#DFE5DE]"
                    />
                  </div>

                  <div className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] text-xs space-y-1">
                    {selectedRequest.items.map((it) => (
                      <div key={it.id} className="flex justify-between">
                        <span>
                          <strong>{it.materialName}</strong> ({it.subcategory}) — {it.condition}
                        </span>
                        <span className="font-semibold">{it.estimatedWeightKg} kg</span>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleOfferSubmit} className="space-y-3 pt-2 border-t border-[#DFE5DE]">
                    <h4 className="font-heading font-bold text-sm text-[#15231B]">
                      Submit Competitive Offer
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Rate (₹/kg)</label>
                        <input
                          type="number"
                          min={1}
                          value={offerRate}
                          onChange={(e) => setOfferRate(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Pickup Charge (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={offerCharge}
                          onChange={(e) => setOfferCharge(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Pickup Availability</label>
                      <input
                        type="text"
                        value={offerSlot}
                        onChange={(e) => setOfferSlot(e.target.value)}
                        className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Notes for Customer</label>
                      <input
                        type="text"
                        value={offerNotes}
                        onChange={(e) => setOfferNotes(e.target.value)}
                        className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-sm font-semibold cursor-pointer"
                    >
                      Submit Offer (Est. Net ₹
                      {Math.max(0, offerRate * selectedRequest.totalEstimatedWeightKg - offerCharge)})
                    </button>

                    {offerSuccess && (
                      <div className="p-2.5 rounded-[8px] bg-[#16A34A]/10 text-[#16A34A] text-xs font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Offer submitted! Customer can now compare it on Offer Comparison.
                      </div>
                    )}
                  </form>
                </div>
              )}
            </div>
          )}

          {tab === 'rates' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg">Daily Buying Rates</h2>
              <div className="space-y-2.5">
                {dealer.rates.map((r) => (
                  <div
                    key={r.materialId}
                    className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-between"
                  >
                    <span className="font-semibold text-sm">{r.materialName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#647067]">₹/kg:</span>
                      <input
                        type="number"
                        defaultValue={r.ratePerKg}
                        onBlur={(e) =>
                          updateBuyerRate(dealer.id, r.materialId, Number(e.target.value))
                        }
                        className="w-20 px-2.5 py-1 rounded-[6px] border border-[#DFE5DE] bg-white text-sm font-bold text-[#174D39]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(tab === 'materials' || tab === 'capacity' || tab === 'settings') && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-5">
              <h2 className="font-heading font-bold text-lg">
                Accepted Materials, Capacity &amp; Pickup Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold mb-1">Min Quantity (kg)</label>
                  <input
                    type="number"
                    value={minCap}
                    onChange={(e) => setMinCap(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Max Quantity (kg)</label>
                  <input
                    type="number"
                    value={maxCap}
                    onChange={(e) => setMaxCap(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Service Radius (km)</label>
                  <input
                    type="number"
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={pickupEnabled}
                  onChange={(e) => setPickupEnabled(e.target.checked)}
                  className="accent-[#174D39] w-4 h-4"
                />
                Doorstep Pickup Available
              </label>
              <div>
                <p className="text-xs font-semibold text-[#647067] mb-2">Accepted Materials</p>
                <div className="flex flex-wrap gap-2">
                  {materials.map((m) => {
                    const active = dealer.acceptedMaterials.includes(m.id);
                    return (
                      <span
                        key={m.id}
                        className={`px-3 py-1 rounded-[8px] text-xs font-semibold border ${
                          active
                            ? 'bg-[#174D39] text-white border-[#174D39]'
                            : 'bg-[#F7F8F3] text-[#647067] border-[#DFE5DE]'
                        }`}
                      >
                        {m.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {(tab === 'my-offers' ||
            tab === 'active-orders' ||
            tab === 'pickup-mgmt' ||
            tab === 'inventory' ||
            tab === 'transactions' ||
            tab === 'profile') && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg capitalize">
                {tab.replace('-', ' ')}
              </h2>
              <p className="text-sm text-[#647067]">
                Showing live demo records for <strong>{dealer.businessName}</strong> in {dealer.city}.
              </p>
              <div className="space-y-2.5">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-between text-xs"
                  >
                    <span>
                      <strong>{ord.id}</strong> • {ord.materialSummary} ({ord.estimatedWeightKg} kg)
                    </span>
                    <span className="px-2.5 py-1 rounded-[6px] bg-white border border-[#DFE5DE] font-semibold capitalize">
                      {ord.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
