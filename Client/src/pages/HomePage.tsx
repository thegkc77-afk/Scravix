import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Search,
  MapPin,
  Scale,
  Layers,
  CheckCircle2,
  ClipboardList,
  MessageSquareMore,
  BarChart3,
  Wallet,
  ShieldCheck,
  Truck,
  Sparkles,
  Building2,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DEMO_CITIES } from '../data/mockData';
import { BuyerCard } from '../components/common/BuyerCard';

export const HomePage: React.FC = () => {
  const { materials, buyers, selectedCity, setSelectedCity } = useMarketplace();
  const navigate = useNavigate();

  // Integrated hero quick-sell form state
  const [heroMaterial, setHeroMaterial] = useState<string>('copper');
  const [heroQty, setHeroQty] = useState<string>('25');
  const [heroPincode, setHeroPincode] = useState<string>(selectedCity.pincode);

  // Today's Scrap Rates filters
  const [rateSearch, setRateSearch] = useState('');
  const [rateGroup, setRateGroup] = useState<'all' | 'metals' | 'paper' | 'ewaste' | 'other'>('all');
  const [rateCity, setRateCity] = useState<string>(selectedCity.short);

  const handleQuickFindBuyers = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroMaterial) params.set('material', heroMaterial);
    if (heroQty) params.set('qty', heroQty);
    if (heroPincode) params.set('loc', heroPincode);
    navigate(`/buyers?${params.toString()}`);
  };

  const filteredRates = useMemo(() => {
    return materials.filter((m) => {
      const matchesQuery =
        m.name.toLowerCase().includes(rateSearch.toLowerCase()) ||
        m.hindiName.includes(rateSearch);
      if (!matchesQuery) return false;
      if (rateGroup === 'metals') return ['iron', 'steel', 'copper', 'aluminium', 'brass'].includes(m.id);
      if (rateGroup === 'paper') return ['newspaper', 'cardboard'].includes(m.id);
      if (rateGroup === 'ewaste') return ['ewaste', 'appliances'].includes(m.id);
      if (rateGroup === 'other') return ['plastic', 'glass', 'other'].includes(m.id);
      return true;
    });
  }, [materials, rateSearch, rateGroup]);

  return (
    <div className="bg-[#F7F8F3] text-[#15231B]">
      {/* 1. HERO SECTION */}
      <section className="bg-white border-b border-[#DFE5DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] text-xs font-semibold text-[#174D39]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Live in {selectedCity.name} • Verified Local Buyers</span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#15231B] leading-[1.15]">
                Your Scrap. Your Choice. Better Value.
              </h1>

              <p className="text-base sm:text-lg text-[#647067] leading-relaxed max-w-xl">
                Sell anything from 1 kg to 500+ kg of scrap. Find nearby verified buyers, compare offers and choose the best available price.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/sell"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white font-semibold text-sm transition-colors shadow-xs"
                >
                  <span>Sell Your Scrap</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/buyers"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] border border-[#DFE5DE] bg-white hover:bg-[#F7F8F3] text-[#15231B] font-semibold text-sm transition-colors"
                >
                  <span>Explore Buyers</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#647067]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Digital weighing scale
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Compare multiple offers
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Instant UPI / cash payout
                </span>
              </div>
            </motion.div>

            {/* Right column: Editorial Photography */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-[12px] overflow-hidden border border-[#DFE5DE] shadow-sm bg-[#F7F8F3] aspect-[16/10]">
                <img
                  src="/images/hero-scrap.jpg"
                  alt="Neatly arranged recyclable newspapers, copper wires, aluminium, steel, and cardboard"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-auto bg-white/95 border border-[#DFE5DE] rounded-[12px] px-4 py-2.5 shadow-sm flex items-center gap-3">
                  <div className="w-9 h-9 rounded-[8px] bg-[#C8E876] flex items-center justify-center text-[#15231B] font-bold text-sm shrink-0">
                    ₹
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#15231B]">Any Scrap. Any Quantity. Best Value.</p>
                    <p className="text-[11px] text-[#647067]">
                      Compare net payouts from kabadiwalas, shops &amp; wholesalers
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Integrated Quick Scrap-Selling Form */}
          <form
            onSubmit={handleQuickFindBuyers}
            className="mt-8 bg-[#F7F8F3] border border-[#DFE5DE] rounded-[12px] p-4 sm:p-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-[#15231B] mb-1.5">
                  Select Scrap Material
                </label>
                <div className="relative">
                  <Layers className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={heroMaterial}
                    onChange={(e) => setHeroMaterial(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-[8px] border border-[#DFE5DE] bg-white text-sm text-[#15231B] focus:outline-none focus:border-[#174D39]"
                  >
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.hindiName}) — ~₹{m.indicativeRatePerKg}/{m.unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#15231B] mb-1.5">
                  Estimated Quantity (kg)
                </label>
                <div className="relative">
                  <Scale className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={heroQty}
                    onChange={(e) => setHeroQty(e.target.value)}
                    placeholder="e.g. 25"
                    className="w-full pl-9 pr-10 py-2.5 rounded-[8px] border border-[#DFE5DE] bg-white text-sm text-[#15231B] focus:outline-none focus:border-[#174D39]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#647067] font-medium">
                    kg
                  </span>
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#15231B] mb-1.5">
                  Location or PIN Code
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={heroPincode}
                    onChange={(e) => setHeroPincode(e.target.value)}
                    placeholder="e.g. 800020 or Patna"
                    className="w-full pl-9 pr-3 py-2.5 rounded-[8px] border border-[#DFE5DE] bg-white text-sm text-[#15231B] focus:outline-none focus:border-[#174D39]"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Buyers</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 2. SCRAP MATERIAL CATEGORIES */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
              Scrap Material Categories
            </h2>
            <p className="text-sm text-[#647067] mt-1">
              Select a material to check local indicative rates or start listing in seconds.
            </p>
          </div>
          <Link
            to="/sell"
            className="text-sm font-semibold text-[#174D39] hover:underline inline-flex items-center gap-1"
          >
            Sell multiple materials together <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {materials.map((mat) => (
            <div
              key={mat.id}
              className="bg-white border border-[#DFE5DE] rounded-[12px] overflow-hidden hover:border-[#174D39]/40 hover:shadow-sm transition-all flex flex-col"
            >
              <div className="h-32 sm:h-36 bg-[#F7F8F3] overflow-hidden">
                <img
                  src={mat.image}
                  alt={mat.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <div className="flex items-baseline justify-between gap-1">
                    <h3 className="font-heading font-bold text-sm sm:text-base text-[#15231B]">
                      {mat.name}
                    </h3>
                    <span className="text-[11px] text-[#647067]">{mat.hindiName}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#174D39] mt-1">
                    ~₹{mat.indicativeRatePerKg}/{mat.unit}{' '}
                    <span className="font-normal text-[#647067]">indicative</span>
                  </p>
                </div>
                <Link
                  to={`/sell?material=${mat.id}`}
                  className="w-full inline-flex items-center justify-center py-1.5 px-3 rounded-[8px] bg-[#F7F8F3] hover:bg-[#174D39] text-[#15231B] hover:text-white border border-[#DFE5DE] hover:border-[#174D39] text-xs font-semibold transition-colors"
                >
                  Sell Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SCRAP QUANTITY SECTION */}
      <section className="py-14 bg-white border-y border-[#DFE5DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
              Every Quantity Has a Buyer.
            </h2>
            <p className="text-sm text-[#647067] mt-2 leading-relaxed">
              Customers are matched with suitable local collectors, scrap shops, or wholesale dealers depending on material and buyer capacity. These quantity ranges are illustrative rather than fixed eligibility rules.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Household Scrap',
                range: '1–30 kg',
                matchedWith: 'Local Kabadiwalas & Neighbourhood Shops',
                desc: 'Ideal for monthly newspapers, cartons, plastic bottles, and small kitchen utensils.',
                qtyPreset: '15',
              },
              {
                title: 'Medium Quantity',
                range: '30–100 kg',
                matchedWith: 'Verified Scrap Shops & E-Waste Collectors',
                desc: 'Great for home cleanouts, old appliances, ceiling fans, AC units, and office paper.',
                qtyPreset: '50',
              },
              {
                title: 'Bulk Scrap',
                range: '100–500+ kg',
                matchedWith: 'Wholesale Dealers & Industrial Recyclers',
                desc: 'Best suited for renovation metal, commercial cartons, factory offcuts, and society drives.',
                qtyPreset: '200',
              },
            ].map((tier) => (
              <div
                key={tier.title}
                className="bg-[#F7F8F3] border border-[#DFE5DE] rounded-[12px] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="inline-block px-3 py-1 rounded-[8px] bg-[#C8E876] text-[#15231B] text-xs font-bold">
                    {tier.range}
                  </div>
                  <h3 className="font-heading text-xl font-bold text-[#15231B]">{tier.title}</h3>
                  <p className="text-xs font-semibold text-[#174D39]">{tier.matchedWith}</p>
                  <p className="text-sm text-[#647067] leading-relaxed">{tier.desc}</p>
                </div>
                <Link
                  to={`/buyers?qty=${tier.qtyPreset}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D39] hover:underline"
                >
                  Browse matching buyers <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TODAY'S SCRAP RATES */}
      <section id="rates" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
              Today&apos;s Scrap Rates
            </h2>
            <p className="text-sm text-[#647067] mt-1">
              Indicative local reference rates. Final payout depends on buyer offers and verified inspection.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rateSearch}
                onChange={(e) => setRateSearch(e.target.value)}
                placeholder="Search material..."
                className="pl-9 pr-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm focus:outline-none focus:border-[#174D39]"
              />
            </div>

            <select
              value={rateCity}
              onChange={(e) => {
                setRateCity(e.target.value);
                const found = DEMO_CITIES.find((c) => c.short === e.target.value);
                if (found) setSelectedCity(found);
              }}
              className="px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm text-[#15231B] focus:outline-none focus:border-[#174D39]"
              aria-label="Select city for rates"
            >
              {DEMO_CITIES.map((c) => (
                <option key={c.name} value={c.short}>
                  {c.short}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'all', label: 'All Materials' },
            { id: 'metals', label: 'Metals (Iron, Copper, Steel)' },
            { id: 'paper', label: 'Paper & Cardboard' },
            { id: 'ewaste', label: 'E-waste & Appliances' },
            { id: 'other', label: 'Plastic, Glass & Others' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRateGroup(tab.id as typeof rateGroup)}
              className={`px-3.5 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                rateGroup === tab.id
                  ? 'bg-[#174D39] text-white'
                  : 'bg-white border border-[#DFE5DE] text-[#647067] hover:text-[#15231B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white border border-[#DFE5DE] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F8F3] border-b border-[#DFE5DE] text-xs font-semibold uppercase tracking-wider text-[#647067]">
                  <th className="py-3.5 px-4">Material</th>
                  <th className="py-3.5 px-4">Indicative Price / kg</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Last Updated</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE5DE] text-sm">
                {filteredRates.map((mat) => (
                  <tr key={mat.id} className="hover:bg-[#F7F8F3]/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={mat.image}
                          alt={mat.name}
                          className="w-10 h-10 rounded-[8px] object-cover border border-[#DFE5DE] shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-[#15231B]">{mat.name}</p>
                          <p className="text-xs text-[#647067]">{mat.hindiName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-[#174D39]">₹{mat.indicativeRatePerKg}</span>
                      <span className="text-xs text-[#647067]"> / {mat.unit}</span>
                      <p className="text-[11px] text-[#647067]">
                        Range: ₹{mat.rateRange[0]}–₹{mat.rateRange[1]}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#647067]">{rateCity}, Bihar</td>
                    <td className="py-3 px-4 text-xs text-[#647067]">{mat.lastUpdated}</td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/buyers?material=${mat.id}`}
                        className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-[8px] border border-[#174D39] text-[#174D39] hover:bg-[#174D39] hover:text-white text-xs font-semibold transition-colors"
                      >
                        View Buyers
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. NEARBY SCRAP BUYERS */}
      <section className="py-14 bg-white border-y border-[#DFE5DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
                Nearby Scrap Buyers in {selectedCity.short}
              </h2>
              <p className="text-sm text-[#647067] mt-1">
                Sample local kabadiwalas, scrap shops, and wholesale dealers ready for pickup.
              </p>
            </div>
            <Link
              to="/buyers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D39] hover:underline"
            >
              View all buyers &amp; map <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {buyers.slice(0, 3).map((buyer) => (
              <BuyerCard key={buyer.id} buyer={buyer} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW SCRAVIX WORKS */}
      <section id="how-it-works" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
            How Scravix Works
          </h2>
          <p className="text-sm text-[#647067] mt-2">
            A transparent 4-step marketplace flow built for fair scrap pricing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'List your scrap',
              desc: 'Select materials, enter estimated weight, upload photos, and choose pickup or drop-off.',
              icon: ClipboardList,
            },
            {
              step: '02',
              title: 'Receive buyer offers',
              desc: 'Eligible nearby kabadiwalas, shops, and dealers send competitive rate offers.',
              icon: MessageSquareMore,
            },
            {
              step: '03',
              title: 'Compare & choose',
              desc: 'Compare offered rates, pickup charges, and net payment side by side to pick any buyer.',
              icon: BarChart3,
            },
            {
              step: '04',
              title: 'Weigh & get paid',
              desc: 'Scrap is weighed digitally at collection, final price confirmed, and payment settled.',
              icon: Wallet,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white border border-[#DFE5DE] rounded-[12px] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-[8px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-center justify-center text-[#174D39]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#647067]">STEP {item.step}</span>
                </div>
                <h3 className="font-heading font-bold text-base text-[#15231B]">{item.title}</h3>
                <p className="text-sm text-[#647067] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. WHY SCRAVIX */}
      <section id="why-scravix" className="py-14 bg-white border-y border-[#DFE5DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
                Why Choose Scravix
              </h2>
              <p className="text-sm text-[#647067] leading-relaxed">
                Traditional scrap selling leaves you guessing the fair rate. Scravix brings marketplace transparency to every kilogram.
              </p>
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#174D39] text-white text-sm font-semibold hover:bg-[#123E2E] transition-colors"
              >
                Preview Offer Comparison <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Sell any quantity',
                  desc: 'From 1 kg household newspapers to 500+ kg commercial metal lots.',
                  icon: Scale,
                },
                {
                  title: 'Competitive buyer offers',
                  desc: 'Multiple local buyers bid on your listing so you never settle for one quote.',
                  icon: Sparkles,
                },
                {
                  title: 'Transparent pricing',
                  desc: 'Clear breakdown of gross value, pickup fees, and estimated net payout.',
                  icon: BarChart3,
                },
                {
                  title: 'Verified scrap buyers',
                  desc: 'Clear buyer ratings, service areas, and digital weighing practices.',
                  icon: ShieldCheck,
                },
                {
                  title: 'Convenient pickup options',
                  desc: 'Schedule doorstep collection or opt for self-delivery at nearby depots.',
                  icon: Truck,
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="p-4 rounded-[12px] bg-[#F7F8F3] border border-[#DFE5DE] flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-[8px] bg-white border border-[#DFE5DE] flex items-center justify-center text-[#174D39] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-sm text-[#15231B]">{feat.title}</h3>
                      <p className="text-xs text-[#647067] mt-1 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. BECOME A PARTNER */}
      <section id="partner" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#174D39] rounded-[12px] p-8 sm:p-10 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-white/10 text-[#C8E876] text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>For Kabadiwalas, Scrap Shops &amp; Wholesale Dealers</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold">
              Grow Your Scrap Business with Scravix.
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-2xl">
              Receive verified local scrap requests matching your accepted materials, quantity capacity, and service radius. Manage daily rates and pickups from one clean dashboard.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/auth/signup-dealer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-[#C8E876] hover:bg-[#B8DC5E] text-[#15231B] font-bold text-sm transition-colors"
            >
              <span>Register as a Buyer</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
