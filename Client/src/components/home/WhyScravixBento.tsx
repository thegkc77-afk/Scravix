import React from 'react';
import {
  Scale,
  BarChart3,
  MapPin,
  CheckCircle2,
  Truck,
  ShieldCheck,
  FileText,
  Leaf,
} from 'lucide-react';

export const WhyScravixBento: React.FC = () => {
  return (
    <section id="why-scravix" className="py-16 bg-white border-y border-[#E2E8F0]">
      <div className="scravix-container">
        <div className="max-w-2xl mb-10">
          <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
            More Than Just Scrap Collection
          </h2>
          <p className="text-[16px] text-[#64748B] mt-2">
            A smarter marketplace built around transparency, convenience and better value.
          </p>
        </div>

        {/* 12-column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Large Hero Feature 1: Flexible Quantities */}
          <div className="md:col-span-6 bg-[#DCFCE7]/55 border border-[#16A34A]/20 rounded-[16px] p-7 flex flex-col justify-between gap-6">
            <div className="w-12 h-12 rounded-[12px] bg-white border border-[#E2E8F0] flex items-center justify-center text-[#14532D]">
              <Scale className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-1 rounded-[8px] bg-white text-[#14532D] text-xs font-bold">
                1 kg – 500 kg
              </span>
              <h3 className="text-[22px] font-bold text-[#14532D]">Flexible Quantities</h3>
              <p className="text-[16px] text-[#111827]/80 leading-relaxed">
                Sell anywhere from 1 kg to 500 kg. Whether it&apos;s household newspapers or bulk renovation metal, Scravix matches your lot with appropriately sized collectors and dealers.
              </p>
            </div>
          </div>

          {/* Large Hero Feature 2: Competitive Pricing */}
          <div className="md:col-span-6 bg-[#F8FAF9] border border-[#E2E8F0] rounded-[16px] p-7 flex flex-col justify-between gap-6">
            <div className="w-12 h-12 rounded-[12px] bg-[#DCFCE7] flex items-center justify-center text-[#14532D]">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-1 rounded-[8px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
                Side-by-Side Comparison
              </span>
              <h3 className="text-[22px] font-bold text-[#14532D]">Competitive Pricing</h3>
              <p className="text-[16px] text-[#64748B] leading-relaxed">
                Compare available dealer offers transparently. Review rate per kg, pickup charges, and estimated net payout before choosing who collects your scrap.
              </p>
            </div>
          </div>

          {/* 6 Supporting Bento Cards */}
          {[
            {
              title: 'Hyperlocal Discovery',
              desc: 'Find relevant buyers near you based on distance and accepted materials.',
              icon: MapPin,
              span: 'md:col-span-4',
            },
            {
              title: 'Transparent Weighing',
              desc: 'Review actual verified weight and final price before settlement.',
              icon: CheckCircle2,
              span: 'md:col-span-4',
            },
            {
              title: 'Convenient Pickup',
              desc: 'Choose suitable doorstep collection slots or self-delivery.',
              icon: Truck,
              span: 'md:col-span-4',
            },
            {
              title: 'Dealer Verification',
              desc: 'Identify dealers who complete onboarding verification.',
              icon: ShieldCheck,
              span: 'md:col-span-4',
            },
            {
              title: 'Digital Records',
              desc: 'Access order timelines, price breakdowns, and payment history.',
              icon: FileText,
              span: 'md:col-span-4',
            },
            {
              title: 'Sustainable Recycling',
              desc: 'Encourage responsible material recovery through local channels.',
              icon: Leaf,
              span: 'md:col-span-4',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`${item.span} bg-[#F8FAF9] border border-[#E2E8F0] rounded-[16px] p-6 space-y-3 hover:border-[#16A34A]/50 transition-colors`}
              >
                <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] flex items-center justify-center text-[#14532D]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-[18px] font-bold text-[#14532D]">{item.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
