import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export const DealerPartnerSection: React.FC = () => {
  const benefits = [
    'Discover new customers.',
    'Receive relevant scrap requests.',
    'Set your own material rates.',
    'Manage pickups digitally.',
    'Track orders and earnings.',
  ];

  return (
    <section id="partner" className="py-16 bg-[#14532D] text-white">
      <div className="scravix-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Realistic Photograph */}
          <div className="lg:col-span-5">
            <div className="rounded-[16px] overflow-hidden border border-white/15 aspect-[4/3.6] bg-white/5">
              <img
                src="/images/dealer-shop-1.jpg"
                alt="Indian scrap collection shop with digital scale and organised materials"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>

          {/* Right: Content */}
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block px-3.5 py-1.5 rounded-[12px] bg-white/10 text-[#DCFCE7] text-xs font-semibold">
              For Scrap Collectors &amp; Dealers
            </span>

            <h2 className="text-[36px] sm:text-[42px] font-bold leading-[1.15]">
              Grow Your Scrap Business With Scravix
            </h2>

            <p className="text-[16px] text-white/85 leading-relaxed max-w-2xl">
              Reach more customers, discover relevant scrap collection opportunities and manage your business digitally — all through one platform.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2.5 text-sm text-white/95">
                  <CheckCircle2 className="w-5 h-5 text-[#DCFCE7] shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/become-a-dealer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#16A34A]/90 text-white font-semibold text-sm transition-colors"
              >
                <span>Become a Scravix Partner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
              >
                Learn How It Works
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
