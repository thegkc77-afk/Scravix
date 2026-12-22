import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

const TIME_SLOTS = [
  '09:00 AM – 11:00 AM',
  '11:00 AM – 01:00 PM',
  '02:00 PM – 04:00 PM',
  '04:00 PM – 06:30 PM',
];

export const SchedulePickupPage: React.FC = () => {
  const { offers, listings, acceptOffer, selectedCity } = useMarketplace();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const offerId = searchParams.get('offer') ?? offers[0]?.id ?? '';
  const selectedOffer = offers.find((o) => o.id === offerId) ?? offers[0];
  const listing = listings.find((l) => l.id === selectedOffer?.listingId) ?? listings[0];

  const [address, setAddress] = useState(
    `${listing?.locality ?? selectedCity.short}, ${selectedCity.short} ${listing?.pincode ?? selectedCity.pincode}`
  );
  const [pickupDate, setPickupDate] = useState('2026-12-23');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState('');

  if (!selectedOffer) {
    return (
      <div className="scravix-container py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">No Offer Selected</h1>
        <Link to="/offers" className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-sm font-semibold">
          Browse Offers
        </Link>
      </div>
    );
  }

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const order = acceptOffer(selectedOffer.id, `${address} (${pickupDate}, ${timeSlot})`);
    if (order) {
      navigate(`/orders?order=${order.id}`);
    }
  };

  return (
    <div className="scravix-container py-10 max-w-5xl space-y-6">
      <Link
        to="/offers"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A] hover:text-[#14532D]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Offer Comparison
      </Link>

      <div>
        <h1 className="text-[32px] sm:text-[40px] font-extrabold text-[#111827] leading-tight">
          Schedule Your Scrap Pickup
        </h1>
        <p className="text-base text-[#64748B] mt-1">
          Confirm your address, preferred date, and collection time slot.
        </p>
      </div>

      <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5 text-sm">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1.5">
              Pickup Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#16A34A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded-[12px] border border-[#E2E8F0]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1.5">
              Select Pickup Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#16A34A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                required
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded-[12px] border border-[#E2E8F0]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-2">
              Available Time Slots
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`p-3 rounded-[12px] border text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                    timeSlot === slot
                      ? 'border-[#16A34A] bg-[#DCFCE7]/50 text-[#14532D]'
                      : 'border-[#E2E8F0] bg-[#F8FAF9] text-[#111827]'
                  }`}
                >
                  <Clock className="w-4 h-4 text-[#16A34A]" />
                  <span>{slot}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1.5">
              Collection Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Ring bell at gate 1, bring digital platform scale"
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
          <h2 className="font-bold text-[18px] text-[#111827]">Selected Dealer &amp; Offer</h2>
          <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8F0]">
            <img
              src={selectedOffer.buyerPhoto}
              alt={selectedOffer.buyerName}
              className="w-12 h-12 rounded-[12px] object-cover border border-[#E2E8F0]"
            />
            <div>
              <p className="font-bold text-sm text-[#111827]">{selectedOffer.buyerName}</p>
              <p className="text-xs text-[#64748B]">
                {selectedOffer.buyerType} • {selectedOffer.verificationStatus}
              </p>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Scrap Lot</span>
              <span className="font-semibold text-[#111827]">{listing?.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Estimated Weight</span>
              <span className="font-semibold">{selectedOffer.estimatedWeightKg} kg</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Offered Rate</span>
              <span className="font-semibold">₹{selectedOffer.offeredRatePerKg} / kg</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E2E8F0] items-baseline">
              <span className="font-bold text-sm text-[#111827]">Estimated Net Payment</span>
              <span className="text-2xl font-extrabold text-[#14532D]">
                ₹{selectedOffer.netPayment}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Confirm Pickup
          </button>
        </aside>
      </form>
    </div>
  );
};
