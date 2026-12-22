import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  Wallet,
  Truck,
  CheckCircle2,
  PlusCircle,
  Compass,
  MessageSquareMore,
  ArrowRight,
  Leaf,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CustomerPortalLayout } from '../components/layout/CustomerPortalLayout';
import { BuyerCard } from '../components/common/BuyerCard';

export const CustomerDashboardPage: React.FC = () => {
  const { currentUser, offers, orders, transactions, buyers, materials } = useMarketplace();
  const [showSkeleton, setShowSkeleton] = useState(false);

  const pendingOffers = offers.filter((o) => o.status === 'pending');
  const activePickups = orders.filter((o) => o.status !== 'order_completed');
  const completedOrders = orders.filter((o) => o.status === 'order_completed');
  const totalSoldKg = transactions.reduce((s, t) => s + t.weightKg, 0);
  const totalEarnings = transactions.reduce((s, t) => s + t.amount, 0);

  return (
    <CustomerPortalLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Welcome back, {currentUser?.name ?? 'Demo Seller'}
            </h1>
            <p className="text-sm text-[#64748B]">
              Manage your scrap listings, compare dealer offers, and track pickups.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSkeleton((s) => !s)}
            className="self-start px-3 py-1.5 rounded-[10px] border border-[#E2E8F0] bg-white text-xs font-medium text-[#64748B] cursor-pointer"
          >
            {showSkeleton ? 'Hide Loading Preview' : 'Preview Skeleton State'}
          </button>
        </div>

        {/* KPI Cards */}
        {showSkeleton ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 h-24">
                <div className="h-3 w-20 bg-[#E2E8F0] rounded mb-3" />
                <div className="h-6 w-16 bg-[#E2E8F0] rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Earnings', value: `₹${totalEarnings.toLocaleString('en-IN')}`, icon: Wallet },
              { label: 'Total Scrap Sold', value: `${totalSoldKg} kg`, icon: Scale },
              { label: 'Active Pickups', value: `${activePickups.length}`, icon: Truck },
              { label: 'Completed Orders', value: `${completedOrders.length}`, icon: CheckCircle2 },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[#64748B]">
                    <span className="text-xs font-medium">{kpi.label}</span>
                    <Icon className="w-4 h-4 text-[#16A34A]" />
                  </div>
                  <p className="text-2xl font-extrabold text-[#111827]">{kpi.value}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/sell"
            className="bg-[#16A34A] hover:bg-[#14532D] text-white rounded-[16px] p-5 flex items-center justify-between transition-colors"
          >
            <div>
              <p className="font-bold text-base">Sell Scrap</p>
              <p className="text-xs text-white/80">List 1 kg to 500 kg</p>
            </div>
            <PlusCircle className="w-6 h-6" />
          </Link>
          <Link
            to="/offers"
            className="bg-white border border-[#E2E8F0] hover:border-[#16A34A] rounded-[16px] p-5 flex items-center justify-between transition-colors"
          >
            <div>
              <p className="font-bold text-base text-[#111827]">Pending Offers</p>
              <p className="text-xs text-[#64748B]">{pendingOffers.length} offer(s) to compare</p>
            </div>
            <MessageSquareMore className="w-6 h-6 text-[#16A34A]" />
          </Link>
          <Link
            to="/buyers"
            className="bg-white border border-[#E2E8F0] hover:border-[#16A34A] rounded-[16px] p-5 flex items-center justify-between transition-colors"
          >
            <div>
              <p className="font-bold text-base text-[#111827]">Find Dealers</p>
              <p className="text-xs text-[#64748B]">Explore nearby buyers</p>
            </div>
            <Compass className="w-6 h-6 text-[#16A34A]" />
          </Link>
        </div>

        {/* Pending Dealer Offers + Upcoming Pickups */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[18px] text-[#111827]">Pending Dealer Offers</h2>
              <Link to="/offers" className="text-xs font-semibold text-[#16A34A] hover:underline">
                Compare All
              </Link>
            </div>
            {pendingOffers.length > 0 ? (
              <div className="space-y-2.5">
                {pendingOffers.slice(0, 3).map((o) => (
                  <div
                    key={o.id}
                    className="p-3.5 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#111827]">{o.buyerName}</p>
                      <p className="text-[#64748B]">
                        ₹{o.offeredRatePerKg}/kg • {o.pickupAvailability}
                      </p>
                    </div>
                    <span className="font-extrabold text-[#14532D] text-sm">₹{o.netPayment}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#64748B]">No pending offers right now.</p>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[18px] text-[#111827]">Upcoming Pickups</h2>
              <Link to="/orders" className="text-xs font-semibold text-[#16A34A] hover:underline">
                Track All
              </Link>
            </div>
            {orders.length > 0 ? (
              <div className="space-y-2.5">
                {orders.slice(0, 3).map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#111827]">{ord.id} — {ord.materialSummary}</p>
                      <p className="text-[#64748B]">{ord.scheduledSlot}</p>
                    </div>
                    <Link
                      to={`/orders?order=${ord.id}`}
                      className="text-[#16A34A] font-semibold inline-flex items-center gap-1"
                    >
                      Track <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#64748B]">
                No pickups scheduled yet. Accept an offer to schedule collection.
              </p>
            )}
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[18px] text-[#111827]">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-xs font-semibold text-[#16A34A] hover:underline">
              View All Orders
            </Link>
          </div>
          {orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                    <th className="py-2">Order ID</th>
                    <th className="py-2">Dealer</th>
                    <th className="py-2">Materials</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 text-right">Net Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 font-bold text-[#16A34A]">
                        <Link to={`/dashboard/orders/${o.id}`}>{o.id}</Link>
                      </td>
                      <td className="py-2.5">{o.buyerName}</td>
                      <td className="py-2.5 text-[#64748B]">{o.materialSummary}</td>
                      <td className="py-2.5 capitalize">{o.status.replace(/_/g, ' ')}</td>
                      <td className="py-2.5 text-right font-bold">
                        ₹{o.revisedNetPayment ?? o.originalNetPayment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">No orders placed in this session yet.</p>
          )}
        </div>

        {/* Recommended Nearby Dealers + Latest Illustrative Rates + Personal Impact */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-bold text-[18px] text-[#111827]">Sample Nearby Dealers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {buyers.slice(0, 2).map((b) => (
                <BuyerCard key={b.id} buyer={b} compact />
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
              <h2 className="font-bold text-[18px] text-[#111827]">Illustrative Rates</h2>
              <div className="space-y-2 text-xs">
                {materials.slice(0, 4).map((m) => (
                  <div key={m.id} className="flex justify-between">
                    <span className="text-[#64748B]">{m.name}</span>
                    <span className="font-bold text-[#14532D]">
                      ₹{m.rateRange[0]}–₹{m.rateRange[1]}/kg
                    </span>
                  </div>
                ))}
              </div>
              <Link to="/rates" className="text-xs font-semibold text-[#16A34A] hover:underline block">
                View Rate Guide →
              </Link>
            </div>

            <div className="bg-[#DCFCE7]/50 border border-[#16A34A]/20 rounded-[16px] p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#14532D]">
                <Leaf className="w-4 h-4" />
                <h3 className="font-bold text-sm">Personal Recycling Impact</h3>
              </div>
              <p className="text-2xl font-extrabold text-[#14532D]">{totalSoldKg} kg</p>
              <p className="text-xs text-[#64748B]">
                Total scrap routed for recycling in your current session.
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerPortalLayout>
  );
};
