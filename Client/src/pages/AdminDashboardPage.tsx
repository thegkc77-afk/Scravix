import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Store,
  ShieldCheck,
  Layers,
  ClipboardList,
  MessageSquareMore,
  Receipt,
  AlertTriangle,
  BarChart3,
  Search,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useMarketplace } from '../context/MarketplaceContext';

type AdminTab =
  | 'overview'
  | 'users'
  | 'dealers'
  | 'verification'
  | 'categories'
  | 'listings'
  | 'offers'
  | 'transactions'
  | 'disputes'
  | 'reports';

const GMV_DATA = [
  { month: 'Jul', gmv: 145000 },
  { month: 'Aug', gmv: 198000 },
  { month: 'Sep', gmv: 235000 },
  { month: 'Oct', gmv: 290000 },
  { month: 'Nov', gmv: 342000 },
  { month: 'Dec', gmv: 418000 },
];

export const AdminDashboardPage: React.FC = () => {
  const {
    buyers,
    materials,
    listings,
    offers,
    transactions,
    disputes,
    toggleBuyerVerification,
    resolveDispute,
  } = useMarketplace();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDealerId, setConfirmDealerId] = useState<string | null>(null);

  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'dealers', label: 'Dealer Management', icon: Store },
    { id: 'verification', label: 'Dealer Verification', icon: ShieldCheck },
    { id: 'categories', label: 'Scrap Categories', icon: Layers },
    { id: 'listings', label: 'Listings Monitoring', icon: ClipboardList },
    { id: 'offers', label: 'Offer Monitoring', icon: MessageSquareMore },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'disputes', label: 'Dispute Management', icon: AlertTriangle },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  ];

  const filteredBuyers = buyers.filter(
    (b) =>
      b.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.locality.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile tab bar */}
        <div className="lg:hidden -mx-4 px-4 overflow-x-auto">
          <div className="flex items-center gap-1.5 w-max">
            {navItems.map((item) => {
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
            <p className="font-heading font-bold text-sm text-[#15231B]">Scravix Operations</p>
            <p className="text-xs text-[#647067]">Admin Console (Demo)</p>
          </div>
          {navItems.map((item) => {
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

        {/* Main Panel */}
        <main className="lg:col-span-9 space-y-6">
          {(tab === 'overview' || tab === 'reports') && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Registered Buyers', value: `${buyers.length}` },
                  { label: 'Verified Buyers', value: `${buyers.filter((b) => b.verified).length}` },
                  { label: 'Active Listings', value: `${listings.length}` },
                  { label: 'Open Disputes', value: `${disputes.filter((d) => d.status !== 'Resolved').length}` },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-[#DFE5DE] rounded-[12px] p-4"
                  >
                    <span className="text-xs text-[#647067] block">{kpi.label}</span>
                    <strong className="font-heading text-2xl font-extrabold text-[#15231B]">
                      {kpi.value}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-4">
                <h2 className="font-heading font-bold text-base text-[#15231B]">
                  Platform Gross Trade Volume (₹ — Demo Trend)
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={GMV_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DFE5DE" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#647067' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#647067' }} tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`} width={58} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="gmv"
                        stroke="#174D39"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#C8E876', stroke: '#174D39' }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {(tab === 'dealers' || tab === 'verification') && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-heading font-bold text-lg text-[#15231B]">
                  {tab === 'verification' ? 'Dealer Verification Queue' : 'Dealer Management'}
                </h2>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dealer or locality..."
                    className="pl-9 pr-3 py-1.5 rounded-[8px] border border-[#DFE5DE] text-xs"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DFE5DE] text-[#647067] uppercase">
                      <th className="py-2.5">Business Name</th>
                      <th className="py-2.5">Type</th>
                      <th className="py-2.5">Locality</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE5DE]">
                    {filteredBuyers.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 font-semibold text-[#15231B]">{b.businessName}</td>
                        <td className="py-3 text-[#647067]">{b.buyerType}</td>
                        <td className="py-3 text-[#647067]">{b.locality}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-[6px] font-semibold ${
                              b.verified
                                ? 'bg-[#16A34A]/10 text-[#16A34A]'
                                : 'bg-[#D97706]/10 text-[#D97706]'
                            }`}
                          >
                            {b.verified ? 'Verified' : 'Pending Review'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {confirmDealerId === b.id ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  toggleBuyerVerification(b.id);
                                  setConfirmDealerId(null);
                                }}
                                className="px-2.5 py-1 rounded-[6px] bg-[#174D39] text-white font-semibold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDealerId(null)}
                                className="px-2 py-1 rounded-[6px] border border-[#DFE5DE] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDealerId(b.id)}
                              className="px-3 py-1 rounded-[6px] border border-[#DFE5DE] hover:bg-[#F7F8F3] font-semibold cursor-pointer"
                            >
                              {b.verified ? 'Revoke' : 'Verify Dealer'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'disputes' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg text-[#15231B]">Dispute Management</h2>
              <div className="space-y-3">
                {disputes.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-[#15231B]">{d.id}</strong>
                        <span className="text-[#647067]">Order {d.orderId}</span>
                        <span
                          className={`px-2 py-0.5 rounded-[6px] font-semibold ${
                            d.status === 'Resolved'
                              ? 'bg-[#16A34A]/10 text-[#16A34A]'
                              : 'bg-[#D97706]/10 text-[#D97706]'
                          }`}
                        >
                          {d.status}
                        </span>
                      </div>
                      <p className="text-[#15231B]">{d.reason}</p>
                      <p className="text-[#647067]">
                        Raised by {d.raisedBy} against {d.against} • Amount: ₹{d.amountInDispute}
                      </p>
                    </div>
                    {d.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => resolveDispute(d.id)}
                        className="px-4 py-2 rounded-[8px] bg-[#174D39] text-white font-semibold shrink-0 cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg">Scrap Category Management</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {materials.map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-between"
                  >
                    <div>
                      <strong className="text-sm text-[#15231B]">{m.name}</strong>
                      <p className="text-[#647067]">{m.subcategories.join(', ')}</p>
                    </div>
                    <span className="font-bold text-[#174D39]">₹{m.indicativeRatePerKg}/kg</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(tab === 'users' || tab === 'listings' || tab === 'offers' || tab === 'transactions') && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg capitalize">{tab} Monitoring</h2>
              <p className="text-xs text-[#647067]">
                Live demo records: {listings.length} listings, {offers.length} offers,{' '}
                {transactions.length} settled transactions.
              </p>
              <div className="space-y-2 text-xs">
                {tab === 'offers'
                  ? offers.map((o) => (
                      <div
                        key={o.id}
                        className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] flex justify-between"
                      >
                        <span>
                          <strong>{o.id}</strong> • {o.buyerName} → Listing {o.listingId}
                        </span>
                        <span className="font-bold text-[#174D39]">Net ₹{o.netPayment}</span>
                      </div>
                    ))
                  : listings.map((l) => (
                      <div
                        key={l.id}
                        className="p-3 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] flex justify-between"
                      >
                        <span>
                          <strong>{l.id}</strong> • {l.title} ({l.totalEstimatedWeightKg} kg)
                        </span>
                        <span className="capitalize font-semibold">{l.status.replace('_', ' ')}</span>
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
