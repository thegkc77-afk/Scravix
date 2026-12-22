import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, X, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { AdminPortalLayout } from '../components/layout/AdminPortalLayout';
import type { BuyerProfile } from '../types';

/* 1. USER MANAGEMENT */
export const AdminUsersPage: React.FC = () => {
  const { currentUser } = useMarketplace();
  const [search, setSearch] = useState('');
  const [confirmSuspend, setConfirmSuspend] = useState<string | null>(null);
  const [suspendedIds, setSuspendedIds] = useState<string[]>([]);

  const users = [
    {
      id: 'USR-001',
      name: currentUser?.name ?? 'Demo Seller',
      email: 'seller.demo@scravix.in',
      role: 'Customer',
      city: 'Patna',
    },
    {
      id: 'USR-002',
      name: 'Patliputra Metal & Scrap Traders',
      email: 'dealer.demo@scravix.in',
      role: 'Dealer',
      city: 'Patna',
    },
  ].filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#111827]">User Management</h1>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="pl-8 pr-3 py-1.5 rounded-[10px] border border-[#E2E8F0] text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                <th className="py-2.5">User ID</th>
                <th className="py-2.5">Name</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Role</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {users.map((u) => {
                const isSuspended = suspendedIds.includes(u.id);
                return (
                  <tr key={u.id}>
                    <td className="py-3 font-bold">{u.id}</td>
                    <td className="py-3 font-semibold text-[#111827]">{u.name}</td>
                    <td className="py-3 text-[#64748B]">{u.email}</td>
                    <td className="py-3">{u.role}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-[8px] font-semibold ${
                          isSuspended ? 'bg-red-50 text-red-600' : 'bg-[#DCFCE7] text-[#14532D]'
                        }`}
                      >
                        {isSuspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setConfirmSuspend(u.id)}
                        className="px-3 py-1 rounded-[8px] border border-red-200 text-red-600 font-semibold cursor-pointer"
                      >
                        {isSuspended ? 'Restore' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {confirmSuspend && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-sm w-full p-6 space-y-4">
              <h2 className="font-bold text-lg text-[#111827]">Confirm Account Action</h2>
              <p className="text-xs text-[#64748B]">
                Are you sure you want to toggle suspension status for user <strong>{confirmSuspend}</strong>?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSuspend(null)}
                  className="px-4 py-2 rounded-[10px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSuspendedIds((prev) =>
                      prev.includes(confirmSuspend)
                        ? prev.filter((x) => x !== confirmSuspend)
                        : [...prev, confirmSuspend]
                    );
                    setConfirmSuspend(null);
                  }}
                  className="px-4 py-2 rounded-[10px] bg-red-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminPortalLayout>
  );
};

/* 2. DEALER MANAGEMENT & 3. VERIFICATION MANAGEMENT */
export const AdminDealersPage: React.FC<{ verificationOnly?: boolean }> = ({
  verificationOnly = false,
}) => {
  const { buyers, toggleBuyerVerification } = useMarketplace();
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [detailDealer, setDetailDealer] = useState<BuyerProfile | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const pageSize = 4;
  const filtered = buyers
    .filter((b) =>
      verificationOnly ? b.verificationStatus !== 'Verified' : true
    )
    .filter(
      (b) =>
        b.businessName.toLowerCase().includes(search.toLowerCase()) ||
        b.locality.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      sortAsc
        ? a.businessName.localeCompare(b.businessName)
        : b.businessName.localeCompare(a.businessName)
    );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#111827]">
            {verificationOnly ? 'Verification Management' : 'Dealer Management'}
          </h1>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search dealer..."
                className="pl-8 pr-3 py-1.5 rounded-[10px] border border-[#E2E8F0] text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => setSortAsc((s) => !s)}
              className="px-3 py-1.5 rounded-[10px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
            >
              Sort {sortAsc ? 'A–Z' : 'Z–A'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                <th className="py-2.5">Business Name</th>
                <th className="py-2.5">Type</th>
                <th className="py-2.5">Locality</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {paginated.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 font-semibold text-[#111827]">{b.businessName}</td>
                  <td className="py-3 text-[#64748B]">{b.buyerType}</td>
                  <td className="py-3 text-[#64748B]">{b.locality}</td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-[8px] font-semibold ${
                        b.verificationStatus === 'Verified'
                          ? 'bg-[#DCFCE7] text-[#14532D]'
                          : 'bg-[#F8FAF9] text-[#64748B] border border-[#E2E8F0]'
                      }`}
                    >
                      {b.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setDetailDealer(b)}
                      className="px-2.5 py-1 rounded-[8px] border border-[#E2E8F0] font-semibold cursor-pointer"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(b.id)}
                      className="px-2.5 py-1 rounded-[8px] bg-[#16A34A] text-white font-semibold cursor-pointer"
                    >
                      {b.verificationStatus === 'Verified' ? 'Revoke' : 'Verify'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Detail Panel Modal */}
        {detailDealer && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-md w-full p-6 space-y-3">
              <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-2">
                <h2 className="font-bold text-base">{detailDealer.businessName}</h2>
                <button
                  type="button"
                  onClick={() => setDetailDealer(null)}
                  className="p-1 rounded-[8px] border border-[#E2E8F0] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#64748B]">{detailDealer.about}</p>
              <p className="text-xs">
                <strong>Capacity:</strong> {detailDealer.minQtyKg}–{detailDealer.maxQtyKg} kg
              </p>
              <p className="text-xs">
                <strong>Radius:</strong> {detailDealer.serviceRadiusKm} km
              </p>
            </div>
          </div>
        )}

        {/* Confirmation Dialog */}
        {confirmId && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-sm w-full p-6 space-y-4">
              <h2 className="font-bold text-base">Confirm Verification Change</h2>
              <p className="text-xs text-[#64748B]">
                Update verification status for dealer <strong>{confirmId}</strong>?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmId(null)}
                  className="px-4 py-2 rounded-[10px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleBuyerVerification(confirmId);
                    setConfirmId(null);
                  }}
                  className="px-4 py-2 rounded-[10px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminPortalLayout>
  );
};

/* 4. ORDER MANAGEMENT */
export const AdminOrdersPage: React.FC = () => {
  const { orders } = useMarketplace();
  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Order Management</h1>
        {orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                  <th className="py-2.5">Order ID</th>
                  <th className="py-2.5">Seller</th>
                  <th className="py-2.5">Dealer</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Net Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 font-bold">{o.id}</td>
                    <td className="py-3">{o.customerName}</td>
                    <td className="py-3">{o.buyerName}</td>
                    <td className="py-3 capitalize">{o.status.replace(/_/g, ' ')}</td>
                    <td className="py-3 text-right font-bold">
                      ₹{o.revisedNetPayment ?? o.originalNetPayment}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#64748B]">0 orders in this session.</p>
        )}
      </div>
    </AdminPortalLayout>
  );
};

/* 5. SCRAP CATEGORY MANAGEMENT */
export const AdminCategoriesPage: React.FC = () => {
  const { materials } = useMarketplace();
  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Scrap Category Management</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {materials.map((m) => (
            <div
              key={m.id}
              className="p-3.5 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex items-center justify-between"
            >
              <div>
                <p className="font-bold text-sm text-[#111827]">{m.name}</p>
                <p className="text-[#64748B]">{m.subcategories.join(', ')}</p>
              </div>
              <span className="font-semibold text-[#14532D]">
                ₹{m.rateRange[0]}–₹{m.rateRange[1]}/kg
              </span>
            </div>
          ))}
        </div>
      </div>
    </AdminPortalLayout>
  );
};

/* 6. PRICE MONITORING */
export const AdminPricingPage: React.FC = () => {
  const { buyers } = useMarketplace();
  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Price Monitoring</h1>
        <p className="text-xs text-[#64748B]">
          Monitoring sample dealer rate cards across {buyers.length} profiles.
        </p>
        <div className="space-y-3">
          {buyers.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-2 text-xs"
            >
              <p className="font-bold text-sm text-[#111827]">{b.businessName}</p>
              <div className="flex flex-wrap gap-3 text-[#64748B]">
                {b.sampleRates.map((r) => (
                  <span key={r.materialId}>
                    {r.materialName}: <strong className="text-[#14532D]">₹{r.ratePerKg}/kg</strong>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminPortalLayout>
  );
};

/* 7. TRANSACTION MANAGEMENT */
export const AdminTransactionsPage: React.FC = () => {
  const { transactions } = useMarketplace();
  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Transaction Management</h1>
        {transactions.length > 0 ? (
          transactions.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex justify-between text-xs"
            >
              <span>
                <strong>{t.id}</strong> • {t.counterpartyName} ({t.weightKg} kg)
              </span>
              <span className="font-bold text-[#16A34A]">₹{t.amount}</span>
            </div>
          ))
        ) : (
          <p className="text-sm text-[#64748B]">0 settled transactions in this session.</p>
        )}
      </div>
    </AdminPortalLayout>
  );
};

/* 8. DISPUTE MANAGEMENT */
export const AdminDisputesPage: React.FC = () => {
  const { disputes, resolveDispute } = useMarketplace();
  const [confirmDisputeId, setConfirmDisputeId] = useState<string | null>(null);

  return (
    <AdminPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Dispute Management</h1>
        {disputes.length > 0 ? (
          <div className="space-y-3">
            {disputes.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-sm">{d.id}</p>
                  <p className="text-[#64748B]">{d.reason}</p>
                </div>
                {d.status !== 'Resolved' ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDisputeId(d.id)}
                    className="px-4 py-2 rounded-[10px] bg-[#16A34A] text-white font-semibold cursor-pointer"
                  >
                    Resolve
                  </button>
                ) : (
                  <span className="text-[#16A34A] font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Resolved
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#64748B]">0 open disputes.</p>
        )}

        {confirmDisputeId && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-sm w-full p-6 space-y-4">
              <h2 className="font-bold text-base">Resolve Dispute {confirmDisputeId}?</h2>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDisputeId(null)}
                  className="px-4 py-2 rounded-[10px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resolveDispute(confirmDisputeId);
                    setConfirmDisputeId(null);
                  }}
                  className="px-4 py-2 rounded-[10px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Resolution
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminPortalLayout>
  );
};
