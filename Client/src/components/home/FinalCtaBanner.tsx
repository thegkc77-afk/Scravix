import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Recycle } from 'lucide-react';

export const FinalCtaBanner: React.FC = () => {
  return (
    <section className="py-16 scravix-container">
      <div className="relative overflow-hidden bg-[#14532D] rounded-[16px] p-8 sm:p-12 lg:p-14 text-white">
        {/* Subtle decorative recycling motif */}
        <Recycle className="hidden md:block absolute -right-8 -bottom-10 w-64 h-64 text-white/5 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-[36px] sm:text-[44px] font-extrabold leading-[1.12]">
              Don&apos;t Waste It. Scravix It.
            </h2>
            <p className="text-[16px] sm:text-lg text-white/85 max-w-2xl leading-relaxed">
              Turn your unused scrap into value while contributing to a cleaner tomorrow.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[12px] bg-white hover:bg-[#DCFCE7] text-[#14532D] font-bold text-sm sm:text-base transition-colors"
              >
                <span>Start Selling Today</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/become-a-dealer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[12px] border border-white/40 hover:bg-white/10 text-white font-semibold text-sm sm:text-base transition-colors"
              >
                Become a Dealer
              </Link>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4">
            <div className="rounded-[16px] overflow-hidden border border-white/15 aspect-[4/3]">
              <img
                src="/images/cat-copper.jpg"
                alt="Stripped copper wire bundled for recycling"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
