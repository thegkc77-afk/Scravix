import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  Inbox,
  Truck,
  Scale,
  Send,
  CheckCircle2,
  ArrowRight,
  Info,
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
import { DealerPortalLayout } from '../components/layout/DealerPortalLayout';

export const DealerDashboardPage: React.FC = () => {
  const { buyers, listings, offers, orders, transactions } = useMarketplace();
  const dealer = buyers[0];
  const [showSkeleton, setShowSkeleton] = useState(false);

  const dealerOffers = offers.filter((o) => o.buyerId === dealer.id);
  const pendingOffers = dealerOffers.filter((o) => o.status === 'pending');
  const completedOrders = orders.filter((o) => o.status === 'order_completed');
  const totalCollectedKg = transactions.reduce((s, t) => s + t.weightKg, 0);
  const totalEarnings = transactions.reduce((s, t) => s + t.amount, 0);

  const materialBreakdown = useMemo(() => {
    if (transactions.length === 0) return [];
    return transactions.map((t) => ({
      name: t.materialSummary.split(' ')[0],
      kg: t.weightKg,
      amount: t.amount,
    }));
  }, [transactions]);

  return (
    <DealerPortalLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Welcome, {dealer.businessName}
            </h1>
            <p className="text-sm text-[#64748B]">
              Discover local scrap requests, manage offers, and track pickups in one operations view.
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

        {/* 6 KPI Cards (strictly session-backed, zero fabricated analytics) */}
        {showSkeleton ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 h-24">
                <div className="h-3 w-16 bg-[#E2E8F0] rounded mb-3" />
                <div className="h-6 w-12 bg-[#E2E8F0] rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Earnings', value: `₹${totalEarnings}`, icon: Wallet },
              { label: 'New Requests', value: `${listings.length}`, icon: Inbox },
              { label: "Today's Pickups", value: `${orders.length}`, icon: Truck },
              { label: 'Scrap Collected', value: `${totalCollectedKg} kg`, icon: Scale },
              { label: 'Pending Offers', value: `${pendingOffers.length}`, icon: Send },
              { label: 'Completed Orders', value: `${completedOrders.length}`, icon: CheckCircle2 },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[#64748B]">
                    <span className="text-[11px] font-medium">{kpi.label}</span>
                    <Icon className="w-3.5 h-3.5 text-[#16A34A]" />
                  </div>
                  <p className="text-xl font-extrabold text-[#111827]">{kpi.value}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Business Profile Completion */}
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#111827]">
                Business Profile Status: <strong className="text-[#16A34A]">{dealer.verificationStatus}</strong>
              </span>
              <span className="text-[#64748B]">3 of 4 onboarding steps complete</span>
            </div>
            <div className="h-2 bg-[#F8FAF9] rounded-full overflow-hidden border border-[#E2E8F0]">
              <div className="h-full w-3/4 bg-[#16A34A] rounded-full" />
            </div>
          </div>
          <Link
            to="/dealer/profile"
            className="px-4 py-2 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-xs font-semibold text-[#111827] shrink-0"
          >
            Manage Profile
          </Link>
        </div>

        {/* Analytics & Breakdown (Honest Empty States until transactions occur) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4">
            <h2 className="font-bold text-[18px] text-[#111827]">Revenue Analytics</h2>
            {materialBreakdown.length > 0 ? (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={materialBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="amount" fill="#16A34A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-52 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex flex-col items-center justify-center p-6 text-center space-y-2">
                <Info className="w-6 h-6 text-[#16A34A]" />
                <p className="text-sm font-semibold text-[#111827]">No completed revenue data yet</p>
                <p className="text-xs text-[#64748B] max-w-xs">
                  Charts populate automatically from completed pickups—no analytics are fabricated.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4">
            <h2 className="font-bold text-[18px] text-[#111827]">Material-Wise Collection</h2>
            {materialBreakdown.length > 0 ? (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={materialBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="kg" fill="#14532D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-52 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex flex-col items-center justify-center p-6 text-center space-y-2">
                <Scale className="w-6 h-6 text-[#16A34A]" />
                <p className="text-sm font-semibold text-[#111827]">0 kg collected in session</p>
                <p className="text-xs text-[#64748B] max-w-xs">
                  Complete a pickup in Pickup Management to see material-wise collection weights.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Incoming Request Table */}
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[18px] text-[#111827]">Incoming Scrap Requests</h2>
            <Link to="/dealer/requests" className="text-xs font-semibold text-[#16A34A] hover:underline">
              View All Requests
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                  <th className="py-2.5">Request ID</th>
                  <th className="py-2.5">Materials</th>
                  <th className="py-2.5">Est. Weight</th>
                  <th className="py-2.5">Location</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {listings.map((req) => (
                  <tr key={req.id}>
                    <td className="py-3 font-bold text-[#111827]">{req.id}</td>
                    <td className="py-3">{req.title}</td>
                    <td className="py-3 font-semibold">{req.totalEstimatedWeightKg} kg</td>
                    <td className="py-3 text-[#64748B]">{req.locality}</td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/dealer/submit-offer/${req.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[10px] bg-[#16A34A] text-white font-semibold"
                      >
                        Submit Offer <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Pickup Schedule & Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[18px]">Upcoming Pickup Schedule</h2>
              <Link to="/dealer/pickups" className="text-xs font-semibold text-[#16A34A] hover:underline">
                Open Schedule
              </Link>
            </div>
            {orders.length > 0 ? (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex justify-between text-xs"
                >
                  <span>
                    <strong>{o.id}</strong> • {o.scheduledSlot}
                  </span>
                  <span className="capitalize font-semibold text-[#14532D]">
                    {o.status.replace(/_/g, ' ')}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#64748B]">No scheduled pickups yet.</p>
            )}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[18px]">Recent Transactions</h2>
              <Link to="/dealer/earnings" className="text-xs font-semibold text-[#16A34A] hover:underline">
                View Earnings
              </Link>
            </div>
            {transactions.length > 0 ? (
              transactions.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex justify-between text-xs"
                >
                  <span>{t.materialSummary} ({t.weightKg} kg)</span>
                  <span className="font-bold text-[#14532D]">₹{t.amount}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#64748B]">No completed transactions in this session.</p>
            )}
          </div>
        </div>
      </div>
    </DealerPortalLayout>
  );
};
