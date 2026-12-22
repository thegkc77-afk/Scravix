import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Store,
  PackageCheck,
  IndianRupee,
  Scale,
  AlertTriangle,
  ShieldCheck,
  Truck,
  Info,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { AdminPortalLayout } from '../components/layout/AdminPortalLayout';

export const AdminDashboardPage: React.FC = () => {
  const { buyers, orders, transactions, disputes } = useMarketplace();

  const pendingVerifications = buyers.filter((b) => b.verificationStatus === 'Pending Review');
  const pendingDisputes = disputes.filter((d) => d.status !== 'Resolved');
  const activePickups = orders.filter((o) => o.status !== 'order_completed');
  const totalScrapKg = transactions.reduce((s, t) => s + t.weightKg, 0);
  const platformVolume = transactions.reduce((s, t) => s + t.amount, 0);

  const metrics = [
    { label: 'Total Customers (Session)', value: `${orders.length > 0 ? 1 : 0}`, icon: Users },
    { label: 'Sample Dealers', value: `${buyers.length}`, icon: Store },
    { label: 'Total Orders', value: `${orders.length}`, icon: PackageCheck },
    { label: 'Session Trade Volume', value: `₹${platformVolume}`, icon: IndianRupee },
    { label: 'Total Scrap Collected', value: `${totalScrapKg} kg`, icon: Scale },
    { label: 'Pending Disputes', value: `${pendingDisputes.length}`, icon: AlertTriangle },
    { label: 'Pending Verification', value: `${pendingVerifications.length}`, icon: ShieldCheck },
    { label: 'Active Pickups', value: `${activePickups.length}`, icon: Truck },
  ];

  return (
    <AdminPortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
            Platform Overview
          </h1>
          <p className="text-sm text-[#64748B]">
            Real-time session metrics only—no historical platform statistics are fabricated.
          </p>
        </div>

        {/* 8 Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[#64748B]">
                  <span className="text-xs font-medium">{m.label}</span>
                  <Icon className="w-4 h-4 text-[#16A34A]" />
                </div>
                <p className="text-2xl font-extrabold text-[#111827]">{m.value}</p>
              </div>
            );
          })}
        </div>

        {/* Analytics Sections (Honest pre-launch placeholders) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            'User Growth Analytics',
            'Order Analytics',
            'Revenue Reports',
            'Material-Wise Collection Breakdown',
          ].map((title) => (
            <div
              key={title}
              className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3"
            >
              <h2 className="font-bold text-[18px] text-[#111827]">{title}</h2>
              <div className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs text-[#64748B] flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <p>
                  No historical data fabricated. Charts populate once live platform orders and user registrations are recorded.
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Pending Approvals, Recent Transactions & Reported Issues */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Pending Approvals</h2>
              <Link to="/admin/verification" className="text-xs font-semibold text-[#16A34A]">
                Review Queue
              </Link>
            </div>
            {pendingVerifications.length > 0 ? (
              pendingVerifications.map((b) => (
                <div
                  key={b.id}
                  className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs"
                >
                  <p className="font-bold text-[#111827]">{b.businessName}</p>
                  <p className="text-[#64748B]">{b.buyerType} • {b.locality}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#64748B]">0 dealers awaiting verification.</p>
            )}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Recent Transactions</h2>
              <Link to="/admin/transactions" className="text-xs font-semibold text-[#16A34A]">
                View All
              </Link>
            </div>
            {transactions.length > 0 ? (
              transactions.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex justify-between text-xs"
                >
                  <span>{t.id}</span>
                  <span className="font-bold text-[#14532D]">₹{t.amount}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#64748B]">0 transactions recorded in this session.</p>
            )}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Reported Issues</h2>
              <Link to="/admin/disputes" className="text-xs font-semibold text-[#16A34A]">
                Manage
              </Link>
            </div>
            {pendingDisputes.length > 0 ? (
              pendingDisputes.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs"
                >
                  <p className="font-bold">{d.id}</p>
                  <p className="text-[#64748B]">{d.reason}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#64748B]">0 open disputes or reported issues.</p>
            )}
          </div>
        </div>
      </div>
    </AdminPortalLayout>
  );
};
