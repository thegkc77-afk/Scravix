import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Truck,
  Scale,
  AlertTriangle,
  PhoneCall,
  XCircle,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { OrderStatus } from '../types';

const TRACKING_STAGES: { status: OrderStatus; label: string }[] = [
  { status: 'offer_accepted', label: 'Request submitted & offer accepted' },
  { status: 'pickup_scheduled', label: 'Pickup scheduled' },
  { status: 'buyer_confirmed', label: 'Collector confirmed' },
  { status: 'collection_in_progress', label: 'Collector on the way' },
  { status: 'scrap_weighed', label: 'Scrap collected & weighed' },
  { status: 'final_price_confirmed', label: 'Final price confirmed' },
  { status: 'payment_recorded', label: 'Payment completed' },
];

export const OrderManagementPage: React.FC = () => {
  const { orders, approveOrderRevision, advanceOrderStatus, cancelOrder } = useMarketplace();
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get('order') ?? orders[0]?.id ?? '';
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [rescheduledSlot, setRescheduledSlot] = useState('');
  const [contactLogged, setContactLogged] = useState(false);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0];

  const getNextStatus = (current: OrderStatus): OrderStatus | null => {
    const flow: OrderStatus[] = [
      'offer_accepted',
      'pickup_scheduled',
      'buyer_confirmed',
      'collection_in_progress',
      'scrap_weighed',
      'final_price_confirmed',
      'payment_recorded',
      'order_completed',
    ];
    const idx = flow.indexOf(current);
    return idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : null;
  };

  if (!activeOrder) {
    return (
      <div className="scravix-container py-16 text-center space-y-4 max-w-2xl">
        <h1 className="text-2xl font-bold text-[#111827]">No Scheduled Pickups Yet</h1>
        <p className="text-base text-[#64748B]">
          Compare dealer offers on your scrap listing and schedule a pickup to track it here.
        </p>
        <Link
          to="/offers"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-[#16A34A] text-white text-sm font-semibold"
        >
          Compare Offers
        </Link>
      </div>
    );
  }

  const nextStatus = getNextStatus(activeOrder.status);
  const finalPayable = activeOrder.revisedNetPayment ?? activeOrder.originalNetPayment;
  const activeStageIdx = TRACKING_STAGES.findIndex((s) => s.status === activeOrder.status);

  return (
    <div className="scravix-container py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] sm:text-[40px] font-extrabold text-[#111827] leading-tight">
            Track Your Scrap Pickup
          </h1>
          <p className="text-base text-[#64748B] mt-1">
            Order <strong>{activeOrder.id}</strong> • Status:{' '}
            <span className="capitalize font-semibold text-[#16A34A]">
              {activeOrder.status.replace(/_/g, ' ')}
            </span>
          </p>
        </div>

        <select
          value={activeOrder.id}
          onChange={(e) => setSelectedOrderId(e.target.value)}
          className="px-4 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm font-semibold text-[#111827]"
        >
          {orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.id} — {o.materialSummary}
            </option>
          ))}
        </select>
      </div>

      {activeOrder.requiresCustomerApproval && !activeOrder.customerApprovedRevision && (
        <div className="bg-[#F59E0B]/10 border-2 border-[#F59E0B] rounded-[16px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-[#F59E0B] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-base text-[#111827]">
                Weight Revision Requires Approval
              </h2>
              <p className="text-xs text-[#111827]">{activeOrder.revisionReason}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => approveOrderRevision(activeOrder.id)}
            className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-sm font-semibold shrink-0 cursor-pointer"
          >
            Approve Revised Payout (₹{activeOrder.revisedNetPayment})
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 7-Stage Progress Timeline */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="font-bold text-[18px] text-[#111827]">Collection Progress Timeline</h2>
            {nextStatus && !activeOrder.requiresCustomerApproval && (
              <button
                type="button"
                onClick={() => advanceOrderStatus(activeOrder.id, nextStatus)}
                className="px-3.5 py-2 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                Advance Stage <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-4">
            {TRACKING_STAGES.map((stage, idx) => {
              const completed =
                activeOrder.status === 'order_completed' || idx <= activeStageIdx;
              return (
                <div key={stage.status} className="flex items-start gap-3.5">
                  <div className="flex flex-col items-center">
                    {completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#E2E8F0] shrink-0" />
                    )}
                    {idx < TRACKING_STAGES.length - 1 && (
                      <div
                        className={`w-0.5 h-6 mt-1 ${
                          completed ? 'bg-[#16A34A]/40' : 'bg-[#E2E8F0]'
                        }`}
                      />
                    )}
                  </div>
                  <p
                    className={`text-sm font-semibold ${
                      completed ? 'text-[#111827]' : 'text-[#64748B]'
                    }`}
                  >
                    {stage.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs text-[#64748B] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>
              Live GPS map tracking activates only when the assigned collector shares real-time location data.
            </span>
          </div>
        </div>

        {/* Right: Dealer, Weighing Summary, Payment & Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4">
            <h3 className="font-bold text-[18px] text-[#111827]">Dealer &amp; Schedule</h3>
            <div className="flex items-center gap-3">
              <img
                src={activeOrder.buyerPhoto}
                alt={activeOrder.buyerName}
                className="w-12 h-12 rounded-[12px] object-cover border border-[#E2E8F0]"
              />
              <div>
                <p className="font-bold text-sm text-[#111827]">{activeOrder.buyerName}</p>
                <p className="text-xs text-[#64748B]">{activeOrder.buyerType}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
              <p className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#16A34A]" />
                <span>{rescheduledSlot || activeOrder.scheduledSlot}</span>
              </p>
              <p className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#16A34A]" />
                <span>{activeOrder.address}</span>
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3 text-xs">
            <h3 className="font-bold text-[18px] text-[#111827]">Final Weighing &amp; Payment</h3>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Weight (Est. / Verified)</span>
              <span className="font-semibold">
                {activeOrder.estimatedWeightKg} kg
                {activeOrder.verifiedWeightKg ? ` → ${activeOrder.verifiedWeightKg} kg` : ' (Pending)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Payment Status</span>
              <span className="font-semibold text-[#16A34A]">
                {activeOrder.status === 'order_completed' ||
                activeOrder.status === 'payment_recorded'
                  ? 'Completed'
                  : 'Pending Collection'}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E2E8F0] flex justify-between items-baseline">
              <span className="font-bold text-sm">Net Payout</span>
              <span className="text-xl font-extrabold text-[#14532D]">₹{finalPayable}</span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setContactLogged(true)}
                className="flex-1 py-2.5 px-3 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#16A34A]" />
                {contactLogged ? 'Message Sent' : 'Contact Dealer'}
              </button>
              {activeOrder.status !== 'order_completed' && (
                <button
                  type="button"
                  onClick={() => setRescheduledSlot('Tomorrow, 04:00 PM – 06:30 PM')}
                  className="py-2.5 px-3 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                >
                  Reschedule
                </button>
              )}
              {activeOrder.status !== 'order_completed' && (
                <button
                  type="button"
                  onClick={() => setCancelConfirmId(activeOrder.id)}
                  className="py-2.5 px-3 rounded-[12px] border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>

            {cancelConfirmId === activeOrder.id && (
              <div className="p-3 rounded-[12px] bg-red-50 border border-red-200 space-y-2 text-xs">
                <p className="font-semibold text-red-700">Cancel this pickup?</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      cancelOrder(activeOrder.id);
                      setCancelConfirmId(null);
                    }}
                    className="px-3 py-1.5 rounded-[8px] bg-red-600 text-white font-semibold cursor-pointer"
                  >
                    Yes, Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelConfirmId(null)}
                    className="px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] bg-white cursor-pointer"
                  >
                    Keep
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
