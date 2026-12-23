import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Home, Building2 } from 'lucide-react';

export const ServiceTiersSection: React.FC = () => {
  return (
    <section className="py-16 scravix-container">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
          One Platform. Every Scrap Need.
        </h2>
        <p className="text-[16px] text-[#64748B] mt-3">
          Suggested customer segments to help match you faster—actual eligibility depends on dealer capacity rather than rigid limits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1 — Household Scrap (Light Green Theme) */}
        <div className="lg:col-span-6 bg-[#DCFCE7]/55 border border-[#16A34A]/25 rounded-[16px] overflow-hidden flex flex-col justify-between">
          <div className="p-7 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[12px] bg-white text-[#14532D] text-xs font-bold">
                <Home className="w-3.5 h-3.5 text-[#16A34A]" /> Household Scrap
              </span>
              <span className="px-3 py-1 rounded-[12px] bg-[#16A34A]/15 text-[#14532D] text-xs font-bold">
                Suggested: 1–30 kg
              </span>
            </div>

            <h3 className="text-[26px] sm:text-[30px] font-bold text-[#14532D] leading-tight">
              Small Scrap. Real Value.
            </h3>

            <p className="text-[16px] text-[#111827]/80 leading-relaxed">
              Sell newspapers, plastic, old appliances and everyday household scrap without worrying about finding the right collector.
            </p>

            <div className="pt-2">
              <Link
                to="/sell?material=newspaper"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
              >
                <span>Sell Household Scrap</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="h-52 sm:h-60 overflow-hidden border-t border-[#16A34A]/15">
            <img
              src="/images/cat-paper.jpg"
              alt="Man carrying a stack of old newspapers collected for recycling"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>

        {/* Card 2 — Bulk Scrap (Deeper Green Theme) */}
        <div className="lg:col-span-6 bg-[#14532D] border border-[#14532D] rounded-[16px] overflow-hidden flex flex-col justify-between text-white">
          <div className="p-7 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[12px] bg-white/15 text-[#DCFCE7] text-xs font-bold">
                <Building2 className="w-3.5 h-3.5" /> Bulk Scrap
              </span>
              <span className="px-3 py-1 rounded-[12px] bg-[#16A34A] text-white text-xs font-bold">
                Suggested: 30–500 kg
              </span>
            </div>

            <h3 className="text-[26px] sm:text-[30px] font-bold text-white leading-tight">
              Big Scrap. Bigger Opportunities.
            </h3>

            <p className="text-[16px] text-white/85 leading-relaxed">
              Connect directly with bulk scrap dealers and compare offers for commercial, office and larger scrap quantities.
            </p>

            <div className="pt-2">
              <Link
                to="/bulk"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-white hover:bg-[#DCFCE7] text-[#14532D] text-sm font-semibold transition-colors"
              >
                <span>Request Bulk Pickup</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="h-52 sm:h-60 overflow-hidden border-t border-white/10">
            <img
              src="/images/dealer-shop-2.jpg"
              alt="Recycling plant with bales of sorted paper and a materials handler"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
