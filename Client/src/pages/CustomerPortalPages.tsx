import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Send,
  Paperclip,
  Bell,
  CheckCheck,
  Wallet,
  Trash2,
  Plus,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CustomerPortalLayout } from '../components/layout/CustomerPortalLayout';
import { BuyerCard } from '../components/common/BuyerCard';

/* 1. MY ORDERS */
export const CustomerOrdersPage: React.FC = () => {
  const { orders } = useMarketplace();
  const [filter, setFilter] = useState<'all' | 'pending' | 'active' | 'completed' | 'cancelled'>('all');

  const filtered = orders.filter((o) => {
    if (filter === 'all') return true;
    if (filter === 'completed') return o.status === 'order_completed';
    if (filter === 'pending') return o.status === 'offer_accepted' || o.status === 'pickup_scheduled';
    if (filter === 'active') return o.status !== 'order_completed';
    return false;
  });

  return (
    <CustomerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#111827]">My Orders</h1>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'pending', 'active', 'completed', 'cancelled'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold capitalize cursor-pointer ${
                  filter === f ? 'bg-[#16A34A] text-white' : 'bg-[#F8FAF9] text-[#64748B]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                  <th className="py-2.5">Order ID</th>
                  <th className="py-2.5">Dealer</th>
                  <th className="py-2.5">Materials</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 font-bold text-[#111827]">{o.id}</td>
                    <td className="py-3">{o.buyerName}</td>
                    <td className="py-3 text-[#64748B]">{o.materialSummary}</td>
                    <td className="py-3 capitalize">{o.status.replace(/_/g, ' ')}</td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/dashboard/orders/${o.id}`}
                        className="text-[#16A34A] font-semibold hover:underline"
                      >
                        View Order
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#64748B] py-6 text-center">
            No orders found for this filter.
          </p>
        )}
      </div>
    </CustomerPortalLayout>
  );
};

/* 2. ORDER DETAILS */
export const CustomerOrderDetailsPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useMarketplace();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  return (
    <CustomerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        {!order ? (
          <p className="text-sm text-[#64748B]">No order selected.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <h1 className="text-2xl font-bold text-[#111827]">Order {order.id}</h1>
                <p className="text-xs text-[#64748B]">{order.buyerName} • {order.scheduledSlot}</p>
              </div>
              <span className="px-3 py-1 rounded-[10px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold capitalize">
                {order.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-2 text-xs">
                <p><strong>Material:</strong> {order.materialSummary}</p>
                <p><strong>Estimated Weight:</strong> {order.estimatedWeightKg} kg</p>
                <p><strong>Actual Verified Weight:</strong> {order.verifiedWeightKg ?? 'Pending weighing'} {order.verifiedWeightKg ? 'kg' : ''}</p>
                <p><strong>Final Rate:</strong> ₹{order.revisedRatePerKg ?? order.originalRatePerKg}/kg</p>
              </div>
              <div className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-2 text-xs">
                <p><strong>Pickup Charge:</strong> ₹{order.pickupCharge}</p>
                <p><strong>Payment Status:</strong> {order.status === 'order_completed' ? 'Settled' : 'Pending Collection'}</p>
                <p className="text-base font-extrabold text-[#14532D] pt-2">
                  Net Receipt: ₹{order.revisedNetPayment ?? order.originalNetPayment}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </CustomerPortalLayout>
  );
};

/* 3. MESSAGES */
export const CustomerMessagesPage: React.FC = () => {
  const { buyers } = useMarketplace();
  const [selectedId, setSelectedId] = useState(buyers[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<{ sender: 'me' | 'dealer'; text: string }[]>([
    { sender: 'dealer', text: 'Hello! Please share your gate number for pickup.' },
  ]);

  const activeDealer = buyers.find((b) => b.id === selectedId) ?? buyers[0];

  const sendMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages((prev) => [...prev, { sender: 'me', text: draft }]);
    setDraft('');
  };

  return (
    <CustomerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
        <div className="md:col-span-4 border-r border-[#E2E8F0] p-3 space-y-1">
          <h1 className="font-bold text-sm px-3 py-2 text-[#111827]">Conversations</h1>
          {buyers.slice(0, 3).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedId(b.id)}
              className={`w-full text-left p-3 rounded-[12px] text-xs cursor-pointer ${
                selectedId === b.id ? 'bg-[#DCFCE7]/50 font-semibold' : 'hover:bg-[#F8FAF9]'
              }`}
            >
              <p className="text-[#111827] truncate">{b.businessName}</p>
              <p className="text-[#64748B] truncate">{b.buyerType}</p>
            </button>
          ))}
        </div>

        <div className="md:col-span-8 flex flex-col justify-between p-4">
          <div className="border-b border-[#E2E8F0] pb-3 flex items-center justify-between">
            <span className="font-bold text-sm text-[#111827]">{activeDealer?.businessName}</span>
            <span className="text-[11px] text-[#64748B]">Prototype Chat</span>
          </div>

          <div className="flex-1 py-4 space-y-3 overflow-y-auto">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-xs px-3.5 py-2.5 rounded-[12px] text-xs ${
                  m.sender === 'me'
                    ? 'ml-auto bg-[#16A34A] text-white'
                    : 'bg-[#F8FAF9] border border-[#E2E8F0] text-[#111827]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={sendMsg} className="pt-3 border-t border-[#E2E8F0] flex items-center gap-2">
            <button type="button" className="p-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]">
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 px-3.5 py-2 rounded-[12px] border border-[#E2E8F0] text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </div>
      </div>
    </CustomerPortalLayout>
  );
};

/* 4. NOTIFICATIONS */
export const CustomerNotificationsPage: React.FC = () => {
  const [alerts, setAlerts] = useState([
    { id: 'n1', category: 'Offers', text: 'New sample offers available on your scrap listing.', unread: true },
    { id: 'n2', category: 'System', text: 'Welcome to the Scravix customer portal.', unread: false },
  ]);

  return (
    <CustomerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#111827]">Notifications</h1>
          <button
            type="button"
            onClick={() => setAlerts((a) => a.map((x) => ({ ...x, unread: false })))}
            className="text-xs font-semibold text-[#16A34A] inline-flex items-center gap-1 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </button>
        </div>
        <div className="space-y-2.5">
          {alerts.map((a) => (
            <div
              key={a.id}
              className={`p-4 rounded-[12px] border flex items-center justify-between text-sm ${
                a.unread ? 'bg-[#DCFCE7]/30 border-[#16A34A]/30' : 'bg-[#F8FAF9] border-[#E2E8F0]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-[#16A34A]" />
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#64748B]">{a.category}</span>
                  <p className="text-xs text-[#111827]">{a.text}</p>
                </div>
              </div>
              {a.unread && <span className="w-2 h-2 rounded-full bg-[#16A34A]" />}
            </div>
          ))}
        </div>
      </div>
    </CustomerPortalLayout>
  );
};

/* 5. EARNINGS */
export const CustomerEarningsPage: React.FC = () => {
  const { transactions } = useMarketplace();
  const total = transactions.reduce((s, t) => s + t.amount, 0);

  return (
    <CustomerPortalLayout>
      <div className="space-y-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-[#64748B]">Total Session Earnings</p>
            <h1 className="text-3xl font-extrabold text-[#14532D] mt-1">₹{total.toLocaleString('en-IN')}</h1>
          </div>
          <Wallet className="w-8 h-8 text-[#16A34A]" />
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
          <h2 className="font-bold text-lg text-[#111827]">Transaction History</h2>
          {transactions.length > 0 ? (
            transactions.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex justify-between text-xs"
              >
                <span>
                  <strong>{t.counterpartyName}</strong> • {t.materialSummary}
                </span>
                <span className="font-bold text-[#16A34A]">+₹{t.amount}</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-[#64748B]">No settled transactions in this session yet.</p>
          )}
        </div>
      </div>
    </CustomerPortalLayout>
  );
};

/* 6. SAVED DEALERS */
export const CustomerSavedDealersPage: React.FC = () => {
  const { buyers } = useMarketplace();
  return (
    <CustomerPortalLayout>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Saved Dealers</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {buyers.slice(0, 2).map((b) => (
            <BuyerCard key={b.id} buyer={b} compact />
          ))}
        </div>
      </div>
    </CustomerPortalLayout>
  );
};

/* 7. PROFILE */
export const CustomerProfilePage: React.FC = () => {
  const { currentUser } = useMarketplace();
  const [addresses, setAddresses] = useState(['Kankarbagh Main Road, Patna 800020']);
  const [newAddr, setNewAddr] = useState('');

  return (
    <CustomerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <h1 className="text-2xl font-bold text-[#111827]">My Profile</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Full Name</label>
            <input
              type="text"
              defaultValue={currentUser?.name ?? 'Demo Seller'}
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Email</label>
            <input
              type="email"
              defaultValue={currentUser?.email ?? 'seller.demo@scravix.in'}
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
          <h2 className="font-bold text-base">Saved Addresses</h2>
          {addresses.map((addr, idx) => (
            <div
              key={idx}
              className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex items-center justify-between text-xs"
            >
              <span>{addr}</span>
              <button
                type="button"
                onClick={() => setAddresses((a) => a.filter((_, i) => i !== idx))}
                className="text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <div className="flex gap-2">
            <input
              type="text"
              value={newAddr}
              onChange={(e) => setNewAddr(e.target.value)}
              placeholder="Add another pickup address..."
              className="flex-1 px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (newAddr.trim()) {
                  setAddresses((a) => [...a, newAddr.trim()]);
                  setNewAddr('');
                }
              }}
              className="px-4 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>
      </div>
    </CustomerPortalLayout>
  );
};

/* 8. SETTINGS */
export const CustomerSettingsPage: React.FC = () => {
  const [saved, setSaved] = useState(false);
  return (
    <CustomerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <h1 className="text-2xl font-bold text-[#111827]">Account Settings</h1>
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" defaultChecked className="accent-[#16A34A] w-4 h-4" />
            <span>Email &amp; SMS alerts for new dealer offers</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" defaultChecked className="accent-[#16A34A] w-4 h-4" />
            <span>Require my approval before any weight revision</span>
          </label>
          <div className="max-w-xs pt-2">
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Language</label>
            <select className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-sm">
              <option>English</option>
              <option>हिन्दी (Hindi)</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSaved(true)}
          className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
        >
          {saved ? 'Preferences Saved (Demo)' : 'Save Preferences'}
        </button>
      </div>
    </CustomerPortalLayout>
  );
};

/* 9. SUPPORT */
export const CustomerSupportPage: React.FC = () => {
  const { orders } = useMarketplace();
  const [issue, setIssue] = useState('');
  const [tickets, setTickets] = useState<{ id: string; text: string; status: string }[]>([]);

  const submitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issue.trim()) return;
    setTickets((prev) => [
      { id: `TKT-${100 + prev.length}`, text: issue, status: 'Open (Prototype)' },
      ...prev,
    ]);
    setIssue('');
  };

  return (
    <CustomerPortalLayout>
      <div className="space-y-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
          <h1 className="text-2xl font-bold text-[#111827]">Customer Support</h1>
          <form onSubmit={submitTicket} className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                Related Order (Optional)
              </label>
              <select className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-xs">
                <option value="">General Enquiry</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} — {o.materialSummary}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                Describe Issue
              </label>
              <textarea
                rows={3}
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                placeholder="Tell us about a pickup, weighing, or account issue..."
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" /> Raise Support Ticket
            </button>
          </form>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
          <h2 className="font-bold text-base">Ticket History</h2>
          {tickets.length > 0 ? (
            tickets.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex justify-between text-xs"
              >
                <span>
                  <strong>{t.id}</strong> — {t.text}
                </span>
                <span className="text-[#16A34A] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t.status}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-[#64748B]">No support tickets raised yet.</p>
          )}
        </div>
      </div>
    </CustomerPortalLayout>
  );
};
