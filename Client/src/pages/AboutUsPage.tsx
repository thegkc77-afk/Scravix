import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Eye,
  Users,
  Lightbulb,
  Leaf,
  Home,
  Building2,
  Truck,
  Store,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const AboutUsPage: React.FC = () => {
  return (
    <div className="bg-[#F8FAF9] text-[#111827]">
      {/* 1. HERO */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="scravix-container py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-3.5 py-1.5 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
              About Scravix
            </span>
            <h1 className="text-[40px] sm:text-[52px] font-extrabold text-[#111827] leading-[1.08]">
              Redefining the Way India Sells Scrap
            </h1>
            <p className="text-[16px] sm:text-lg text-[#64748B] leading-relaxed">
              Scravix is building a transparent, digital hyperlocal marketplace where households and businesses can sell anywhere from 1 kg to 500 kg of scrap with clarity and choice.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
              >
                Sell Your Scrap <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/buyers"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAF9] text-[#111827] text-sm font-semibold"
              >
                Explore Nearby Dealers
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[16px] overflow-hidden border border-[#E2E8F0] aspect-[16/10]">
              <img
                src="/images/hero-worker.jpg"
                alt="Scrap dealer weighing material on a traditional hanging balance at his shop"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR STORY */}
      <section className="py-16 bg-[#DCFCE7]/35 border-b border-[#E2E8F0]">
        <div className="scravix-container max-w-4xl space-y-5 text-center">
          <h2 className="text-[34px] sm:text-[40px] font-bold text-[#111827]">Our Story</h2>
          <p className="text-[16px] text-[#111827]/85 leading-relaxed">
            In India, scrap trading has traditionally relied on informal, fragmented channels. Household sellers often have no clear way to know what their materials are worth or which local collector is available nearby, while bulk sellers struggle to compare offers across wholesale dealers.
          </p>
          <p className="text-[16px] text-[#64748B] leading-relaxed">
            Scravix was conceptualised to bridge that gap — connecting small household sellers with local collectors and bulk sellers with suitable scrap dealers through one structured, transparent platform.
          </p>
        </div>
      </section>

      {/* 3. THE PROBLEM & 4. OUR SOLUTION */}
      <section className="py-16 bg-white border-b border-[#E2E8F0]">
        <div className="scravix-container grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-[#F8FAF9] border border-[#E2E8F0] rounded-[16px] p-8 space-y-4">
            <span className="inline-block px-3 py-1 rounded-[12px] bg-white border border-[#E2E8F0] text-xs font-bold text-[#64748B]">
              The Problem
            </span>
            <h2 className="text-[28px] font-bold text-[#111827]">Why Traditional Scrap Selling Is Broken</h2>
            <ul className="space-y-3 text-sm text-[#64748B]">
              <li className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>Lack of price transparency and inconsistent rate quotes.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>Difficulty finding suitable buyers for specific materials or quantities.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>Fragmented collection services with unclear pickup schedules.</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 bg-[#DCFCE7]/50 border border-[#16A34A]/25 rounded-[16px] p-8 space-y-4">
            <span className="inline-block px-3 py-1 rounded-[12px] bg-white text-xs font-bold text-[#14532D]">
              Our Solution
            </span>
            <h2 className="text-[28px] font-bold text-[#14532D]">One Marketplace for 1 kg to 500 kg</h2>
            <ul className="space-y-3 text-sm text-[#111827]/85">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Structured listings supporting single or multiple scrap materials.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Side-by-side offer comparison showing gross value, charges, and net payout.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Digital weighing confirmation and scheduled doorstep or self-delivery options.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. MISSION & VISION */}
      <section id="mission" className="py-16 bg-[#F8FAF9] border-b border-[#E2E8F0]">
        <div className="scravix-container grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-8 space-y-3">
            <h2 className="text-[24px] font-bold text-[#14532D]">Our Mission</h2>
            <p className="text-[16px] text-[#64748B] leading-relaxed">
              To make scrap selling accessible, transparent, and fair for every household and business while giving local collectors and dealers digital tools to grow.
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-8 space-y-3">
            <h2 className="text-[24px] font-bold text-[#14532D]">Our Vision</h2>
            <p className="text-[16px] text-[#64748B] leading-relaxed">
              A connected local recycling ecosystem where recyclable materials are recovered efficiently, weighed transparently, and valued fairly.
            </p>
          </div>
        </div>
      </section>

      {/* 6. CORE VALUES */}
      <section className="py-16 bg-white border-b border-[#E2E8F0]">
        <div className="scravix-container">
          <h2 className="text-[34px] sm:text-[40px] font-bold text-[#111827] mb-10 text-center">
            Core Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              { title: 'Trust', desc: 'Clear processes and honest expectations at every step.', icon: ShieldCheck },
              { title: 'Transparency', desc: 'Itemised offer breakdowns with no hidden deductions.', icon: Eye },
              { title: 'Accessibility', desc: 'Built for both everyday households and bulk commercial lots.', icon: Users },
              { title: 'Innovation', desc: 'Bringing modern marketplace comparison to local scrap trade.', icon: Lightbulb },
              { title: 'Sustainability', desc: 'Encouraging responsible recovery and reuse of materials.', icon: Leaf },
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="bg-[#F8FAF9] border border-[#E2E8F0] rounded-[16px] p-5 space-y-3"
                >
                  <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] flex items-center justify-center text-[#14532D]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-[18px] text-[#111827]">{val.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. WHO WE SERVE */}
      <section className="py-16 bg-[#DCFCE7]/35 border-b border-[#E2E8F0]">
        <div className="scravix-container">
          <h2 className="text-[34px] sm:text-[40px] font-bold text-[#111827] mb-10 text-center">
            Who We Serve
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: 'Households', desc: 'Sell newspapers, cartons, plastics, and old appliances from 1 kg upward.', icon: Home },
              { title: 'Offices & Businesses', desc: 'Clear out IT e-waste, packaging cartons, and commercial scrap.', icon: Building2 },
              { title: 'Local Collectors', desc: 'Connect with nearby household pickups within your neighbourhood.', icon: Truck },
              { title: 'Bulk Dealers', desc: 'Source high-volume metal and industrial lots with digital rate cards.', icon: Store },
            ].map((seg) => {
              const Icon = seg.icon;
              return (
                <div key={seg.title} className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
                  <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] flex items-center justify-center text-[#16A34A]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-[18px] text-[#111827]">{seg.title}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{seg.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. ENVIRONMENTAL COMMITMENT */}
      <section className="py-16 bg-white border-b border-[#E2E8F0]">
        <div className="scravix-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-[16px] overflow-hidden border border-[#E2E8F0] aspect-[16/10]">
              <img
                src="/images/cat-metals.jpg"
                alt="Crushed scrap metal ready for recycling"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
              Environmental Commitment
            </span>
            <h2 className="text-[32px] sm:text-[38px] font-bold text-[#111827] leading-tight">
              Responsible Material Recovery
            </h2>
            <p className="text-[16px] text-[#64748B] leading-relaxed">
              Every sorted kilogram of paper, metal, plastic, glass, and e-waste routed through local collectors and authorised recyclers supports cleaner neighbourhoods and reduces raw material waste.
            </p>
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="py-16 scravix-container">
        <div className="bg-[#14532D] text-white rounded-[16px] p-8 sm:p-12 text-center space-y-5">
          <h2 className="text-[34px] sm:text-[42px] font-extrabold">
            Join the Scravix Movement.
          </h2>
          <p className="text-[16px] text-white/80 max-w-xl mx-auto">
            Start selling your scrap transparently or partner with us as a local collector or bulk dealer.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to="/sell"
              className="px-7 py-3.5 rounded-[12px] bg-white hover:bg-[#DCFCE7] text-[#14532D] font-bold text-sm transition-colors"
            >
              Sell Scrap Now
            </Link>
            <Link
              to="/auth/signup-dealer"
              className="px-7 py-3.5 rounded-[12px] border border-white/35 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
            >
              Become a Dealer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
