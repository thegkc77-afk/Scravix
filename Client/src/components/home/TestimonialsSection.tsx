import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star, Info } from 'lucide-react';

interface PlaceholderCard {
  id: string;
  name: string;
  customerType: 'Household' | 'Business' | 'Dealer';
  feedback: string;
  statusLabel: string;
}

const PLACEHOLDER_CARDS: PlaceholderCard[] = [
  {
    id: 'ph-1',
    name: 'Household Seller (Placeholder)',
    customerType: 'Household',
    feedback:
      'Design placeholder: Verified feedback from household sellers will appear here after completed doorstep pickups.',
    statusLabel: 'Awaiting Live Launch',
  },
  {
    id: 'ph-2',
    name: 'Commercial Office (Placeholder)',
    customerType: 'Business',
    feedback:
      'Design placeholder: Verified feedback from offices and bulk scrap sellers will appear here after completed transactions.',
    statusLabel: 'Awaiting Live Launch',
  },
  {
    id: 'ph-3',
    name: 'Scrap Dealer Partner (Placeholder)',
    customerType: 'Dealer',
    feedback:
      'Design placeholder: Verified feedback from local collectors and bulk scrap dealers will appear here once active.',
    statusLabel: 'Awaiting Live Launch',
  },
  {
    id: 'ph-4',
    name: 'Apartment Association (Placeholder)',
    customerType: 'Household',
    feedback:
      'Design placeholder: Community recycling feedback will be published here only after verified order completion.',
    statusLabel: 'Awaiting Live Launch',
  },
];

export const TestimonialsSection: React.FC = () => {
  const [startIdx, setStartIdx] = useState(0);

  const prev = () => setStartIdx((i) => (i === 0 ? PLACEHOLDER_CARDS.length - 1 : i - 1));
  const next = () => setStartIdx((i) => (i + 1) % PLACEHOLDER_CARDS.length);

  const visibleCards = [
    PLACEHOLDER_CARDS[startIdx % PLACEHOLDER_CARDS.length],
    PLACEHOLDER_CARDS[(startIdx + 1) % PLACEHOLDER_CARDS.length],
    PLACEHOLDER_CARDS[(startIdx + 2) % PLACEHOLDER_CARDS.length],
  ];

  return (
    <section className="py-16 scravix-container">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-semibold mb-2">
            <Info className="w-3.5 h-3.5" /> Design Placeholder (Pre-Launch)
          </span>
          <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
            Trusted by Our Community
          </h2>
          <p className="text-[16px] text-[#64748B] mt-2">
            Discover how customers and scrap dealers experience Scravix.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonial"
            className="w-10 h-10 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAF9] flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next testimonial"
            className="w-10 h-10 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAF9] flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {visibleCards.map((card) => (
          <div
            key={card.id}
            className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Quote className="w-6 h-6 text-[#16A34A]" />
                <div className="flex items-center gap-1 text-xs text-[#64748B]">
                  <Star className="w-3.5 h-3.5 text-[#E2E8F0]" />
                  <span>Rating pending</span>
                </div>
              </div>

              <p className="text-sm text-[#64748B] leading-relaxed">{card.feedback}</p>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#F8FAF9] border border-[#E2E8F0] flex items-center justify-center text-xs font-bold text-[#64748B]">
                  {card.customerType.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111827]">{card.name}</p>
                  <p className="text-xs text-[#64748B]">{card.customerType}</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-[8px] bg-[#F8FAF9] border border-[#E2E8F0] text-[11px] font-medium text-[#64748B]">
                {card.statusLabel}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Indicators */}
      <div className="flex items-center justify-center gap-2 mt-6">
        {PLACEHOLDER_CARDS.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setStartIdx(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              startIdx === idx ? 'w-6 bg-[#16A34A]' : 'w-2 bg-[#E2E8F0]'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
