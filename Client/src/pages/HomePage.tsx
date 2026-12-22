import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Search,
  MapPin,
  LocateFixed,
  Scale,
  IndianRupee,
  Truck,
  CheckCircle2,
  ClipboardList,
  MessageSquareMore,
  CalendarClock,
  Wallet,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DEMO_CITIES } from '../data/mockData';
import type { MaterialId } from '../types';
import { ScrapCalculatorSection } from '../components/home/ScrapCalculatorSection';
import { NearbyDealersSection } from '../components/home/NearbyDealersSection';
import { WhyScravixBento } from '../components/home/WhyScravixBento';
import { ServiceTiersSection } from '../components/home/ServiceTiersSection';
import { DealerPartnerSection } from '../components/home/DealerPartnerSection';
import { SustainabilitySection } from '../components/home/SustainabilitySection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { FaqSection } from '../components/home/FaqSection';
import { FinalCtaBanner } from '../components/home/FinalCtaBanner';

const HOMEPAGE_CATEGORIES: {
  title: string;
  desc: string;
  image: string;
  materialParam: MaterialId;
}[] = [
  {
    title: 'Paper & Cardboard',
    desc: 'Newspapers, books, cartons and magazines.',
    image: '/images/cat-paper.jpg',
    materialParam: 'newspaper',
  },
  {
    title: 'Plastic',
    desc: 'Bottles, containers and plastic items.',
    image: '/images/cat-plastic-glass.jpg',
    materialParam: 'plastic',
  },
  {
    title: 'Metal',
    desc: 'Iron, steel, aluminium and copper.',
    image: '/images/cat-metals.jpg',
    materialParam: 'iron',
  },
  {
    title: 'E-Waste',
    desc: 'Computers, phones and electronics.',
    image: '/images/cat-ewaste.jpg',
    materialParam: 'ewaste',
  },
  {
    title: 'Glass',
    desc: 'Glass bottles, jars and containers.',
    image: '/images/cat-plastic-glass.jpg',
    materialParam: 'glass',
  },
  {
    title: 'Textile',
    desc: 'Old clothes and recyclable fabrics.',
    image: '/images/cat-textile.jpg',
    materialParam: 'other',
  },
  {
    title: 'Appliances',
    desc: 'Old household electrical appliances.',
    image: '/images/cat-ewaste.jpg',
    materialParam: 'appliances',
  },
  {
    title: 'Industrial Scrap',
    desc: 'Commercial and bulk materials.',
    image: '/images/dealer-shop-2.jpg',
    materialParam: 'steel',
  },
  {
    title: 'Other Scrap',
    desc: 'Other accepted recyclable materials.',
    image: '/images/hero-scrap.jpg',
    materialParam: 'other',
  },
];

const PRICING_MATERIALS: MaterialId[] = [
  'newspaper',
  'cardboard',
  'plastic',
  'iron',
  'aluminium',
  'copper',
  'brass',
  'ewaste',
];

export const HomePage: React.FC = () => {
  const { materials, selectedCity, setSelectedCity } = useMarketplace();
  const navigate = useNavigate();

  const [heroLocation, setHeroLocation] = useState<string>('');
  const [rateSearch, setRateSearch] = useState('');
  const [rateGroup, setRateGroup] = useState<'all' | 'paper' | 'metals' | 'plastic_ewaste'>('all');
  const [rateCity, setRateCity] = useState<string>(selectedCity.short);

  const handleUseCurrentLocation = () => {
    setHeroLocation(`${selectedCity.short}, ${selectedCity.pincode}`);
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const loc = heroLocation.trim() || selectedCity.pincode;
    navigate(`/buyers?loc=${encodeURIComponent(loc)}`);
  };

  const pricingItems = useMemo(() => {
    return PRICING_MATERIALS.map((id) => materials.find((m) => m.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .filter((m) => {
        const matchesQuery =
          m.name.toLowerCase().includes(rateSearch.toLowerCase()) ||
          m.hindiName.includes(rateSearch);
        if (!matchesQuery) return false;
        if (rateGroup === 'paper') return ['newspaper', 'cardboard'].includes(m.id);
        if (rateGroup === 'metals') return ['iron', 'aluminium', 'copper', 'brass'].includes(m.id);
        if (rateGroup === 'plastic_ewaste') return ['plastic', 'ewaste'].includes(m.id);
        return true;
      });
  }, [materials, rateSearch, rateGroup]);

  return (
    <div className="bg-[#F8FAF9] text-[#111827]">
      {/* 1. HERO SECTION (55% Left / 45% Right) */}
      <section className="bg-[#F8FAF9] border-b border-[#E2E8F0]">
        <div className="scravix-container pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left ~55% (7 cols on 12-col grid) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[12px] bg-[#DCFCE7] text-xs sm:text-sm font-semibold text-[#14532D]">
                <span>A Smarter Way to Sell Scrap</span>
              </div>

              <h1 className="text-[44px] sm:text-[58px] lg:text-[64px] xl:text-[68px] font-extrabold text-[#111827] leading-[1.06] tracking-tight">
                Your Scrap.
                <br />
                <span className="text-[#16A34A]">Your Price.</span>
                <br />
                Your Choice.
              </h1>

              <p className="text-[16px] sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                From 1 kg to 500 kg, sell your scrap effortlessly. Connect with nearby scrap collectors and dealers, compare competitive prices, and schedule convenient pickups — all in one place.
              </p>

              {/* Location Search Field */}
              <form onSubmit={handleHeroSearch} className="max-w-xl">
                <div className="flex items-center bg-white border border-[#E2E8F0] rounded-[12px] p-1.5 shadow-xs focus-within:border-[#16A34A]">
                  <MapPin className="w-5 h-5 text-[#16A34A] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={heroLocation}
                    onChange={(e) => setHeroLocation(e.target.value)}
                    placeholder="Enter your location or PIN code"
                    className="flex-1 px-3 py-2.5 text-sm text-[#111827] bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    title="Use current demo location"
                    className="p-2.5 rounded-[10px] hover:bg-[#F8FAF9] text-[#64748B] hover:text-[#16A34A] transition-colors cursor-pointer"
                    aria-label="Use current location"
                  >
                    <LocateFixed className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/sell"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-base transition-colors shadow-xs"
                >
                  <span>Sell Your Scrap</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/buyers"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#DCFCE7]/30 text-[#111827] font-semibold text-base transition-colors"
                >
                  <span>Find Nearby Dealers</span>
                </Link>
              </div>

              {/* Small Supporting Indicators */}
              <div className="flex flex-wrap items-center gap-6 pt-1 text-xs sm:text-sm text-[#64748B]">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Flexible quantities
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Competitive offers
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Doorstep pickup
                </span>
              </div>
            </motion.div>

            {/* Right ~45% (5 cols on 12-col grid) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-[16px] overflow-hidden border border-[#E2E8F0] shadow-sm bg-white aspect-[4/4.3]">
                <img
                  src="/images/hero-worker.jpg"
                  alt="Scrap collection worker with digital scale and neatly organised cardboard, newspapers, and metal recyclables"
                  className="w-full h-full object-cover"
                />

                {/* Subtle Floating Info Cards */}
                <div className="absolute top-4 left-4 bg-white/95 border border-[#E2E8F0] rounded-[12px] px-3.5 py-2 shadow-sm">
                  <p className="text-xs font-bold text-[#14532D]">1–500 kg supported quantity</p>
                </div>

                <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-2.5">
                  <div className="bg-white/95 border border-[#E2E8F0] rounded-[12px] px-3.5 py-2.5 shadow-sm">
                    <p className="text-xs font-bold text-[#111827]">Compare dealer offers</p>
                    <p className="text-[11px] text-[#64748B]">Side-by-side net payout</p>
                  </div>
                  <div className="bg-white/95 border border-[#E2E8F0] rounded-[12px] px-3.5 py-2.5 shadow-sm">
                    <p className="text-xs font-bold text-[#111827]">Schedule pickup</p>
                    <p className="text-[11px] text-[#64748B]">At your chosen time slot</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. COMPACT PLATFORM HIGHLIGHTS SECTION */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="scravix-container py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#E2E8F0]">
            {[
              {
                heading: '1–500 kg',
                desc: 'Sell small or bulk quantities',
                icon: Scale,
              },
              {
                heading: 'Hyperlocal',
                desc: 'Discover nearby scrap dealers',
                icon: MapPin,
              },
              {
                heading: 'Better Value',
                desc: 'Compare available price offers',
                icon: IndianRupee,
              },
              {
                heading: 'Easy Pickup',
                desc: 'Schedule convenient collection',
                icon: Truck,
              },
            ].map((block) => {
              const Icon = block.icon;
              return (
                <div
                  key={block.heading}
                  className="flex items-center gap-4 lg:px-6 first:lg:pl-0 last:lg:pr-0"
                >
                  <div className="w-11 h-11 rounded-[12px] bg-[#DCFCE7] flex items-center justify-center text-[#16A34A] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[18px] text-[#111827] leading-snug">
                      {block.heading}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#64748B]">{block.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SCRAP CATEGORIES SECTION (9 Categories, 4-column desktop grid) */}
      <section className="py-16 scravix-container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
            Turn Your Unused Items Into Value
          </h2>
          <p className="text-[16px] text-[#64748B] mt-3">
            Explore different scrap categories and discover what your waste is worth.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOMEPAGE_CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              to={`/sell?material=${cat.materialParam}`}
              className="group bg-white border border-[#E2E8F0] hover:border-[#16A34A] rounded-[16px] overflow-hidden transition-all duration-200 hover:shadow-md flex flex-col"
            >
              <div className="h-40 bg-[#F8FAF9] overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-5 flex-1 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[18px] text-[#111827] group-hover:text-[#16A34A] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-1 leading-snug">{cat.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#16A34A] group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/sell"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] border border-[#16A34A] text-[#14532D] hover:bg-[#16A34A] hover:text-white font-semibold text-sm transition-colors"
          >
            <span>Explore All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 4. HOW SCRAVIX WORKS (5-Step Horizontal Process) */}
      <section id="how-it-works" className="py-16 bg-white border-y border-[#E2E8F0]">
        <div className="scravix-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
              Selling Scrap Has Never Been Easier
            </h2>
            <p className="text-[16px] text-[#64748B] mt-3">
              Turn unwanted materials into money in five simple steps.
            </p>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Subtle connecting line on desktop */}
            <div className="hidden lg:block absolute top-8 left-[10%] right-[10%] h-[2px] bg-[#E2E8F0] z-0" />

            {[
              {
                num: '01',
                title: 'Set Your Location',
                desc: 'Enter your address or PIN code to discover local dealers.',
                icon: MapPin,
              },
              {
                num: '02',
                title: 'Select Your Scrap',
                desc: 'Choose your scrap category, enter weight and upload photos.',
                icon: ClipboardList,
              },
              {
                num: '03',
                title: 'Compare Offers',
                desc: 'Review price offers from available collectors and dealers.',
                icon: MessageSquareMore,
              },
              {
                num: '04',
                title: 'Schedule Pickup',
                desc: 'Choose a convenient date and time for collection.',
                icon: CalendarClock,
              },
              {
                num: '05',
                title: 'Get Paid',
                desc: 'Confirm actual weight, complete the transaction and receive payment.',
                icon: Wallet,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="relative z-10 flex flex-col items-center text-center space-y-3 px-2"
                >
                  <div className="w-16 h-16 rounded-full bg-[#DCFCE7] border-4 border-white shadow-xs flex items-center justify-center text-[#14532D]">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-extrabold tracking-widest text-[#16A34A]">
                    STEP {step.num}
                  </span>
                  <h3 className="font-bold text-[18px] text-[#111827]">{step.title}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/sell"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-base transition-colors"
            >
              <span>Start Selling Scrap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. SCRAP PRICING SECTION */}
      <section id="rates" className="py-16 scravix-container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
              Know What Your Scrap Is Worth
            </h2>
            <p className="text-[16px] text-[#64748B] mt-2">
              Explore indicative scrap prices in your area before selling. Compare dealer offers and make informed decisions.
            </p>
          </div>
          <span className="text-xs font-medium text-[#64748B] bg-white border border-[#E2E8F0] px-3 py-1.5 rounded-[12px]">
            Design Placeholder • Sample Reference Guide
          </span>
        </div>

        {/* Pricing Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Materials' },
              { id: 'paper', label: 'Paper & Cardboard' },
              { id: 'metals', label: 'Metals' },
              { id: 'plastic_ewaste', label: 'Plastic & E-Waste' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRateGroup(tab.id as typeof rateGroup)}
                className={`px-4 py-2 rounded-[12px] text-xs font-semibold transition-colors cursor-pointer ${
                  rateGroup === tab.id
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rateSearch}
                onChange={(e) => setRateSearch(e.target.value)}
                placeholder="Search material..."
                className="pl-10 pr-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#16A34A]"
              />
            </div>
            <select
              value={rateCity}
              onChange={(e) => {
                setRateCity(e.target.value);
                const found = DEMO_CITIES.find((c) => c.short === e.target.value);
                if (found) setSelectedCity(found);
              }}
              className="px-3.5 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-sm text-[#111827]"
              aria-label="Select city or PIN code"
            >
              {DEMO_CITIES.map((c) => (
                <option key={c.name} value={c.short}>
                  {c.short} ({c.pincode})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Pricing Table */}
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#E2E8F0] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">Material</th>
                  <th className="py-3.5 px-5">Placeholder Range (₹/kg)</th>
                  <th className="py-3.5 px-5">Price Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {pricingItems.map((mat) => (
                  <tr key={mat.id} className="hover:bg-[#F8FAF9]/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={mat.image}
                          alt={mat.name}
                          className="w-10 h-10 rounded-[10px] object-cover border border-[#E2E8F0] shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-[#111827]">{mat.name}</p>
                          <p className="text-xs text-[#64748B]">{mat.hindiName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="font-bold text-[#16A34A]">
                        ₹{mat.rateRange[0]}–₹{mat.rateRange[1]} / {mat.unit}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-1 rounded-[8px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs font-medium text-[#64748B]">
                        Illustrative Placeholder
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        to={`/sell?material=${mat.id}`}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-[12px] bg-[#DCFCE7] hover:bg-[#16A34A] text-[#14532D] hover:text-white text-xs font-semibold transition-colors"
                      >
                        Sell Now
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#64748B]">
            Scrap prices vary based on location, material quality, quantity and dealer offers.
          </p>
          <Link
            to="/offers"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAF9] text-xs font-semibold text-[#111827] shrink-0"
          >
            View All Scrap Rates <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 6. INTERACTIVE SCRAP VALUE CALCULATOR */}
      <ScrapCalculatorSection />

      {/* 7. ONE PLATFORM. EVERY SCRAP NEED (Household vs Bulk) */}
      <ServiceTiersSection />

      {/* 8. NEARBY SCRAP DEALER DISCOVERY */}
      <NearbyDealersSection />

      {/* 9. WHY CHOOSE SCRAVIX? BENTO GRID */}
      <WhyScravixBento />

      {/* 10. DEALER PARTNERSHIP SECTION */}
      <DealerPartnerSection />

      {/* 11. SUSTAINABILITY & ENVIRONMENTAL IMPACT */}
      <SustainabilitySection />

      {/* 12. COMMUNITY TESTIMONIALS (PRE-LAUNCH PLACEHOLDER) */}
      <TestimonialsSection />

      {/* 13. FREQUENTLY ASKED QUESTIONS */}
      <FaqSection />

      {/* 14. FINAL CALL-TO-ACTION BANNER */}
      <FinalCtaBanner />
    </div>
  );
};
