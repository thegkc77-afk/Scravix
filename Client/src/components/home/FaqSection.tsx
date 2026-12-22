import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, HelpCircle, ArrowRight } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'What is Scravix?',
    a: 'Scravix is a hyperlocal scrap trading marketplace that connects households and businesses with nearby local scrap collectors, scrap shops, and bulk dealers so you can compare offers and schedule pickups in one place.',
  },
  {
    q: 'Can I sell only 1 kg of scrap?',
    a: 'Yes. Scravix supports flexible quantities starting from 1 kg. Local collectors and neighbourhood scrap shops accept smaller household quantities depending on their minimum pickup threshold or self-delivery options.',
  },
  {
    q: 'Can I sell 500 kg of scrap?',
    a: 'Yes. For larger quantities up to 500 kg (and bulk commercial lots), Scravix matches your listing with bulk scrap dealers and recyclers equipped for higher-volume collection.',
  },
  {
    q: 'How are scrap prices determined?',
    a: 'Reference ranges shown on Scravix are illustrative guides. Actual buying prices are quoted directly by dealers in their offers based on material type, grade/condition, quantity, location, and any applicable pickup charges.',
  },
  {
    q: 'Can I compare multiple dealer offers?',
    a: 'Yes. Once you submit a scrap listing, eligible nearby dealers can send offers. You can compare offered rate per kg, pickup charges, and estimated net payout side by side before selecting any buyer.',
  },
  {
    q: 'Is doorstep pickup available?',
    a: 'Yes, most collectors and dealers offer doorstep pickup within their service radius, and you can also choose self-delivery to a dealer shop if preferred.',
  },
  {
    q: 'How will I receive payment?',
    a: 'After the scrap is weighed at collection and you confirm the final weight and net amount, payment is settled directly via UPI, cash, or bank transfer as supported by the dealer.',
  },
  {
    q: 'How can I become a scrap dealer on Scravix?',
    a: 'Click "Register as a Dealer" or "Become a Scravix Partner" to submit your business details, accepted scrap categories, quantity capacity, and service area.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 bg-white border-y border-[#E2E8F0]">
      <div className="scravix-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
              Frequently Asked Questions
            </h2>
            <p className="text-[16px] text-[#64748B] leading-relaxed">
              Everything you need to know about selling scrap with Scravix.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Contact Support</span>
              </Link>
              <Link
                to="/help"
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-sm font-semibold text-[#111827]"
              >
                Visit Help Centre <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Accordion */}
          <div className="lg:col-span-7 divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-[16px] bg-[#F8FAF9] overflow-hidden">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAF9] transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="font-semibold text-[16px] text-[#111827]">{item.q}</span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-[#16A34A] shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-[#64748B] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#64748B] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
