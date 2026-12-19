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
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { OrderStatus } from '../types';

export const OrderManagementPage: React.FC = () => {
  const { orders, approveOrderRevision, advanceOrderStatus, cancelOrder } = useMarketplace();
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get('order') ?? orders[0]?.id ?? '';
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [supportMessageSent, setSupportMessageSent] = useState(false);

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
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-heading text-2xl font-bold text-[#15231B]">No Active Pickups or Orders</h1>
        <p className="text-sm text-[#647067]">
          Compare offers on your scrap listings and accept a buyer to schedule pickup.
        </p>
        <Link
          to="/offers"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#174D39] text-white text-sm font-semibold"
        >
          Compare Offers
        </Link>
      </div>
    );
  }

  const nextStatus = getNextStatus(activeOrder.status);
  const finalPayable = activeOrder.revisedNetPayment ?? activeOrder.originalNetPayment;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
            Pickup &amp; Order Management
          </h1>
          <p className="text-sm text-[#647067] mt-1">
            Track collection progress, digital weighing verification, and final payment settlement.
          </p>
        </div>

        <select
          value={activeOrder.id}
          onChange={(e) => setSelectedOrderId(e.target.value)}
          className="px-3.5 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm font-semibold text-[#15231B]"
        >
          {orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.id} — {o.materialSummary}
            </option>
          ))}
        </select>
      </div>

      {/* Revised Weight / Price Approval Banner */}
      {activeOrder.requiresCustomerApproval && !activeOrder.customerApprovedRevision && (
        <div className="bg-[#D97706]/10 border-2 border-[#D97706] rounded-[12px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-[#D97706] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-heading font-bold text-base text-[#15231B]">
                Weight &amp; Grade Revision Requires Your Approval
              </h2>
              <p className="text-xs text-[#15231B] leading-relaxed">
                {activeOrder.revisionReason}
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs">
                <span>
                  Original Est.: <strong>{activeOrder.estimatedWeightKg} kg</strong> (₹
                  {activeOrder.originalNetPayment})
                </span>
                <span className="text-[#174D39]">
                  Verified Weight: <strong>{activeOrder.verifiedWeightKg} kg</strong> (Revised Net:{' '}
                  <strong>₹{activeOrder.revisedNetPayment}</strong>)
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => approveOrderRevision(activeOrder.id)}
            className="px-5 py-2.5 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-sm font-semibold shrink-0 cursor-pointer"
          >
            Approve Revised Payout (₹{activeOrder.revisedNetPayment})
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 8-Stage Status Timeline */}
        <div className="lg:col-span-7 bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#DFE5DE] pb-3">
            <h2 className="font-heading font-bold text-lg text-[#15231B]">
              Collection Journey ({activeOrder.id})
            </h2>
            {nextStatus && !activeOrder.requiresCustomerApproval && (
              <button
                type="button"
                onClick={() => advanceOrderStatus(activeOrder.id, nextStatus)}
                className="px-3 py-1.5 rounded-[8px] bg-[#C8E876] hover:bg-[#B8DC5E] text-[#15231B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                Simulate Next Stage <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-4">
            {activeOrder.timeline.map((step, idx) => (
              <div key={step.status} className="flex items-start gap-3.5">
                <div className="flex flex-col items-center">
                  {step.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#DFE5DE] shrink-0" />
                  )}
                  {idx < activeOrder.timeline.length - 1 && (
                    <div
                      className={`w-0.5 h-7 mt-1 ${
                        step.completed ? 'bg-[#16A34A]/40' : 'bg-[#DFE5DE]'
                      }`}
                    />
                  )}
                </div>
                <div className="flex-1 pb-1">
                  <div className="flex items-center justify-between">
                    <p
                      className={`text-sm font-semibold ${
                        step.completed ? 'text-[#15231B]' : 'text-[#647067]'
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.timestamp && (
                      <span className="text-[11px] text-[#647067]">{step.timestamp}</span>
                    )}
                  </div>
                  <p className="text-xs text-[#647067] mt-0.5">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Buyer Details, Schedule, Price Breakdown, Support */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-[#15231B]">Buyer &amp; Pickup Details</h3>
            <div className="flex items-center gap-3">
              <img
                src={activeOrder.buyerPhoto}
                alt={activeOrder.buyerName}
                className="w-12 h-12 rounded-[10px] object-cover border border-[#DFE5DE]"
              />
              <div>
                <p className="font-bold text-sm text-[#15231B]">{activeOrder.buyerName}</p>
                <p className="text-xs text-[#647067]">{activeOrder.buyerType}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#647067] pt-2 border-t border-[#DFE5DE]">
              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-[#174D39] shrink-0" />
                <span>
                  <strong className="text-[#15231B]">Slot:</strong> {activeOrder.scheduledSlot}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Scale className="w-4 h-4 text-[#174D39] shrink-0" />
                <span>
                  <strong className="text-[#15231B]">Address:</strong> {activeOrder.address}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-3 text-xs">
            <h3 className="font-heading font-bold text-base text-[#15231B]">Price Breakdown</h3>
            <div className="flex justify-between">
              <span className="text-[#647067]">Material</span>
              <span className="font-medium text-[#15231B]">{activeOrder.materialSummary}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647067]">Weight (Est. / Verified)</span>
              <span className="font-semibold text-[#15231B]">
                {activeOrder.estimatedWeightKg} kg
                {activeOrder.verifiedWeightKg ? ` → ${activeOrder.verifiedWeightKg} kg` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647067]">Agreed Rate</span>
              <span className="font-semibold text-[#15231B]">
                ₹{activeOrder.revisedRatePerKg ?? activeOrder.originalRatePerKg} / kg
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647067]">Pickup Charge</span>
              <span className="font-semibold text-[#16A34A]">
                {activeOrder.pickupCharge === 0 ? '₹0' : `− ₹${activeOrder.pickupCharge}`}
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#DFE5DE] flex justify-between items-baseline">
              <span className="font-bold text-sm text-[#15231B]">Final Net Payment</span>
              <span className="text-xl font-extrabold text-[#174D39]">₹{finalPayable}</span>
            </div>
          </div>

          <div className="bg-white border border-[#DFE5DE] rounded-[12px] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSupportMessageSent(true)}
                className="flex-1 py-2 px-3 rounded-[8px] border border-[#DFE5DE] hover:bg-[#F7F8F3] text-xs font-semibold text-[#15231B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#174D39]" />
                {supportMessageSent ? 'Support Ticket Logged' : 'Contact Support'}
              </button>

              {activeOrder.status !== 'order_completed' && (
                <button
                  type="button"
                  onClick={() => setCancelConfirmId(activeOrder.id)}
                  className="py-2 px-3 rounded-[8px] border border-[#DC2626]/40 text-[#DC2626] hover:bg-[#DC2626]/5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>

            {cancelConfirmId === activeOrder.id && (
              <div className="p-3 rounded-[8px] bg-[#DC2626]/5 border border-[#DC2626]/30 space-y-2 text-xs">
                <p className="font-semibold text-[#DC2626]">Cancel this pickup order?</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      cancelOrder(activeOrder.id);
                      setCancelConfirmId(null);
                    }}
                    className="px-3 py-1 rounded-[6px] bg-[#DC2626] text-white font-semibold cursor-pointer"
                  >
                    Yes, Cancel Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelConfirmId(null)}
                    className="px-3 py-1 rounded-[6px] border border-[#DFE5DE] bg-white cursor-pointer"
                  >
                    Keep Order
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
