import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  MessageSquareMore,
  Truck,
  Receipt,
  MessageSquare,
  User,
  Settings,
  ArrowRight,
  Scale,
  Wallet,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BuyerCard } from '../components/common/BuyerCard';

type CustomerTab =
  | 'overview'
  | 'listings'
  | 'offers'
  | 'pickups'
  | 'transactions'
  | 'messages'
  | 'profile'
  | 'settings';

export const CustomerDashboardPage: React.FC = () => {
  const { currentUser, listings, offers, orders, transactions, buyers } = useMarketplace();
  const [tab, setTab] = useState<CustomerTab>('overview');
  const [savedToast, setSavedToast] = useState(false);

  const pendingOffers = offers.filter((o) => o.status === 'pending');
  const totalSoldKg = transactions.reduce((s, t) => s + t.weightKg, 0);
  const totalEarnings = transactions.reduce((s, t) => s + t.amount, 0);

  const navItems: { id: CustomerTab | 'sell'; label: string; icon: React.ElementType; to?: string }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'sell', label: 'Sell Scrap', icon: PlusCircle, to: '/sell' },
    { id: 'listings', label: 'My Listings', icon: ClipboardList },
    { id: 'offers', label: 'Received Offers', icon: MessageSquareMore },
    { id: 'pickups', label: 'Active Pickups', icon: Truck },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile tab bar */}
        <div className="lg:hidden -mx-4 px-4 overflow-x-auto">
          <div className="flex items-center gap-1.5 w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              if (item.to) {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#C8E876]/40 text-[#15231B] text-xs font-semibold shrink-0"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              }
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as CustomerTab)}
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
            <p className="font-heading font-bold text-sm text-[#15231B]">
              {currentUser?.name ?? 'Amitabh Kumar'}
            </p>
            <p className="text-xs text-[#647067]">Customer • {currentUser?.locality ?? 'Patna'}</p>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.to) {
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-sm font-semibold text-[#174D39] bg-[#C8E876]/30 hover:bg-[#C8E876]/50 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            }
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as CustomerTab)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#174D39] text-white font-semibold'
                    : 'text-[#647067] hover:bg-[#F7F8F3] hover:text-[#15231B]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Total Scrap Sold', value: `${totalSoldKg} kg`, icon: Scale },
                  { label: 'Total Earnings', value: `₹${totalEarnings.toLocaleString('en-IN')}`, icon: Wallet },
                  { label: 'Active Listings', value: `${listings.length}`, icon: ClipboardList },
                  { label: 'Pending Offers', value: `${pendingOffers.length}`, icon: MessageSquareMore },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="bg-white border border-[#DFE5DE] rounded-[12px] p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[#647067]">
                        <span className="text-xs font-medium">{kpi.label}</span>
                        <Icon className="w-4 h-4 text-[#174D39]" />
                      </div>
                      <p className="font-heading text-2xl font-extrabold text-[#15231B]">{kpi.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Upcoming Pickups */}
              <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading font-bold text-base text-[#15231B]">
                    Upcoming Pickups
                  </h2>
                  <Link to="/orders" className="text-xs font-semibold text-[#174D39] hover:underline">
                    Manage All Orders
                  </Link>
                </div>
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3.5 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#15231B]">
                          {ord.id} — {ord.materialSummary}
                        </p>
                        <p className="text-xs text-[#647067]">
                          {ord.buyerName} • {ord.scheduledSlot}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded-[6px] bg-white border border-[#DFE5DE] text-xs font-semibold text-[#174D39] capitalize">
                          {ord.status.replace(/_/g, ' ')}
                        </span>
                        <Link
                          to={`/orders?order=${ord.id}`}
                          className="text-xs font-semibold text-[#174D39] hover:underline"
                        >
                          Track
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-3">
                <h2 className="font-heading font-bold text-base text-[#15231B]">Recent Transactions</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#DFE5DE] text-[#647067] uppercase">
                        <th className="py-2">Date</th>
                        <th className="py-2">Buyer</th>
                        <th className="py-2">Materials</th>
                        <th className="py-2">Weight</th>
                        <th className="py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFE5DE]">
                      {transactions.map((t) => (
                        <tr key={t.id}>
                          <td className="py-2.5 text-[#647067]">{t.date}</td>
                          <td className="py-2.5 font-medium text-[#15231B]">{t.counterpartyName}</td>
                          <td className="py-2.5 text-[#647067]">{t.materialSummary}</td>
                          <td className="py-2.5">{t.weightKg} kg</td>
                          <td className="py-2.5 text-right font-bold text-[#16A34A]">+₹{t.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recommended Nearby Buyers */}
              <div className="space-y-3">
                <h2 className="font-heading font-bold text-base text-[#15231B]">
                  Recommended Nearby Buyers
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {buyers.slice(0, 2).map((b) => (
                    <BuyerCard key={b.id} buyer={b} compact />
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'listings' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-bold text-lg">My Scrap Listings</h2>
                <Link
                  to="/sell"
                  className="px-4 py-2 rounded-[8px] bg-[#174D39] text-white text-xs font-semibold"
                >
                  + New Listing
                </Link>
              </div>
              <div className="space-y-3">
                {listings.map((l) => (
                  <div
                    key={l.id}
                    className="p-4 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#174D39]">{l.id}</span>
                      <h3 className="font-semibold text-sm text-[#15231B]">{l.title}</h3>
                      <p className="text-xs text-[#647067]">
                        {l.totalEstimatedWeightKg} kg • {l.locality} • Est. ~₹{l.referenceEstimateValue}
                      </p>
                    </div>
                    <Link
                      to={`/offers?listing=${l.id}`}
                      className="px-4 py-2 rounded-[8px] bg-[#174D39] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      Compare Offers <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'offers' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-bold text-lg">Received Offers</h2>
                <Link to="/offers" className="text-xs font-semibold text-[#174D39] hover:underline">
                  Open Full Comparison View
                </Link>
              </div>
              <div className="space-y-3">
                {offers.map((o) => (
                  <div
                    key={o.id}
                    className="p-4 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#15231B]">{o.buyerName}</p>
                      <p className="text-xs text-[#647067]">
                        Listing {o.listingId} • ₹{o.offeredRatePerKg}/kg • Net{' '}
                        <strong className="text-[#174D39]">₹{o.netPayment}</strong>
                      </p>
                    </div>
                    <Link
                      to={`/offers?listing=${o.listingId}`}
                      className="px-3.5 py-1.5 rounded-[8px] border border-[#174D39] text-[#174D39] text-xs font-semibold"
                    >
                      Compare
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'pickups' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg">Active Pickups</h2>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-sm">{ord.id} — {ord.materialSummary}</p>
                    <p className="text-xs text-[#647067]">{ord.buyerName} • {ord.scheduledSlot}</p>
                  </div>
                  <Link
                    to={`/orders?order=${ord.id}`}
                    className="px-4 py-2 rounded-[8px] bg-[#174D39] text-white text-xs font-semibold"
                  >
                    Open Order
                  </Link>
                </div>
              ))}
            </div>
          )}

          {tab === 'transactions' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg">Transaction History</h2>
              <div className="space-y-3">
                {transactions.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#15231B]">{t.counterpartyName}</p>
                      <p className="text-xs text-[#647067]">
                        {t.id} • {t.date} • {t.paymentMode}
                      </p>
                    </div>
                    <span className="font-bold text-[#16A34A]">+₹{t.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'messages' && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg">Buyer Messages</h2>
              <div className="p-4 rounded-[10px] bg-[#F7F8F3] border border-[#DFE5DE] space-y-1">
                <p className="text-sm font-bold text-[#15231B]">Patliputra Metal &amp; Scrap Traders</p>
                <p className="text-xs text-[#647067]">
                  &ldquo;Collector Rajesh has weighed your AC &amp; aluminium frames at 41.5 kg. Please approve the revised payout of ₹3,320 in Order ORD-8821.&rdquo;
                </p>
                <Link to="/orders?order=ORD-8821" className="text-xs font-semibold text-[#174D39] hover:underline inline-block pt-1">
                  Review &amp; Approve →
                </Link>
              </div>
            </div>
          )}

          {(tab === 'profile' || tab === 'settings') && (
            <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg capitalize">{tab}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-[#647067] mb-1">Full Name</label>
                  <input
                    type="text"
                    defaultValue={currentUser?.name ?? 'Amitabh Kumar'}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#647067] mb-1">Default Locality</label>
                  <input
                    type="text"
                    defaultValue={`${currentUser?.locality ?? 'Kankarbagh'}, Patna`}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE]"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSavedToast(true)}
                className="px-5 py-2 rounded-[8px] bg-[#174D39] text-white text-xs font-semibold cursor-pointer"
              >
                {savedToast ? 'Changes Saved (Demo)' : 'Save Changes'}
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
