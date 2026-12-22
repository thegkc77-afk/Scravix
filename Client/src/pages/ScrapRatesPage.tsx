import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpDown, BarChart2, Info } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DEMO_CITIES } from '../data/mockData';
import { ScrapCalculatorSection } from '../components/home/ScrapCalculatorSection';
import { FaqSection } from '../components/home/FaqSection';

export const ScrapRatesPage: React.FC = () => {
  const { materials, buyers, selectedCity, setSelectedCity } = useMarketplace();
  const [search, setSearch] = useState('');
  const [categoryGroup, setCategoryGroup] = useState<'all' | 'paper' | 'metals' | 'plastic_glass' | 'ewaste'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'rate_desc' | 'rate_asc'>('name');

  const filteredMaterials = useMemo(() => {
    const list = materials.filter((m) => {
      const matchesSearch =
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.hindiName.includes(search);
      if (!matchesSearch) return false;
      if (categoryGroup === 'paper') return ['newspaper', 'cardboard'].includes(m.id);
      if (categoryGroup === 'metals') return ['iron', 'steel', 'copper', 'aluminium', 'brass'].includes(m.id);
      if (categoryGroup === 'plastic_glass') return ['plastic', 'glass'].includes(m.id);
      if (categoryGroup === 'ewaste') return ['ewaste', 'appliances'].includes(m.id);
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rate_desc') return b.indicativeRatePerKg - a.indicativeRatePerKg;
      if (sortBy === 'rate_asc') return a.indicativeRatePerKg - b.indicativeRatePerKg;
      return a.name.localeCompare(b.name);
    });
  }, [materials, search, categoryGroup, sortBy]);

  return (
    <div className="bg-[#F8FAF9] text-[#111827]">
      {/* Hero */}
      <section className="bg-white border-b border-[#E2E8F0] py-12">
        <div className="scravix-container flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
              Illustrative Rate Dashboard
            </span>
            <h1 className="text-[38px] sm:text-[48px] font-extrabold text-[#111827] leading-[1.1]">
              Know the Price Before You Sell
            </h1>
            <p className="text-[16px] text-[#64748B]">
              Browse sample reference ranges in ₹/kg and compare how different dealers value materials. Actual rates are quoted per listing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCity.name}
              onChange={(e) => {
                const found = DEMO_CITIES.find((c) => c.name === e.target.value);
                if (found) setSelectedCity(found);
              }}
              className="px-4 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm font-semibold"
              aria-label="Select city"
            >
              {DEMO_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.pincode})
                </option>
              ))}
            </select>
            <span className="text-xs text-[#64748B] bg-[#F8FAF9] border border-[#E2E8F0] px-3 py-2.5 rounded-[12px]">
              Status: Design Placeholder
            </span>
          </div>
        </div>
      </section>

      {/* Main Dashboard */}
      <section className="py-12 scravix-container grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Category Filter Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4">
          <h2 className="font-bold text-[18px] text-[#111827]">Filters</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material..."
              className="w-full pl-9 pr-3 py-2 rounded-[12px] border border-[#E2E8F0] text-sm"
            />
          </div>

          <div className="space-y-1.5">
            {[
              { id: 'all', label: 'All Categories' },
              { id: 'paper', label: 'Paper & Cardboard' },
              { id: 'metals', label: 'Metals (Iron, Copper, Steel)' },
              { id: 'plastic_glass', label: 'Plastic & Glass' },
              { id: 'ewaste', label: 'E-Waste & Appliances' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryGroup(cat.id as typeof categoryGroup)}
                className={`w-full text-left px-3.5 py-2 rounded-[12px] text-xs font-semibold transition-colors cursor-pointer ${
                  categoryGroup === cat.id
                    ? 'bg-[#16A34A] text-white'
                    : 'text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#111827]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2E8F0]">
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort Materials
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold"
            >
              <option value="name">Name (A–Z)</option>
              <option value="rate_desc">Sample Range (High to Low)</option>
              <option value="rate_asc">Sample Range (Low to High)</option>
            </select>
          </div>
        </aside>

        {/* Sortable Table + Dealer Comparison + Trend Placeholder */}
        <div className="lg:col-span-9 space-y-8">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAF9] border-b border-[#E2E8F0] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3.5 px-5">Material</th>
                    <th className="py-3.5 px-5">Sample Range (₹/kg)</th>
                    <th className="py-3.5 px-5">Applicable Conditions</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {filteredMaterials.map((mat) => (
                    <tr key={mat.id} className="hover:bg-[#F8FAF9]/60">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={mat.image}
                            alt={mat.name}
                            className="w-10 h-10 rounded-[10px] object-cover border border-[#E2E8F0]"
                          />
                          <div>
                            <p className="font-semibold text-[#111827]">{mat.name}</p>
                            <p className="text-xs text-[#64748B]">{mat.hindiName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-bold text-[#16A34A]">
                        ₹{mat.rateRange[0]}–₹{mat.rateRange[1]} / {mat.unit}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#64748B] max-w-xs">
                        {mat.description}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link
                          to={`/sell?material=${mat.id}`}
                          className="inline-flex px-4 py-2 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-semibold"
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

          {/* Dealer-wise Price Comparison (Sample) */}
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
            <h2 className="font-bold text-[20px] text-[#111827]">
              Sample Dealer Rate Comparison ({selectedCity.short})
            </h2>
            <p className="text-xs text-[#64748B]">
              Illustrative sample rates configured on demo dealer profiles. Submit a listing to receive live quotes.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {buyers.slice(0, 3).map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-2.5"
                >
                  <p className="font-bold text-sm text-[#111827]">{b.businessName}</p>
                  <p className="text-xs text-[#64748B]">{b.buyerType} • {b.verificationStatus}</p>
                  <div className="space-y-1 pt-2 border-t border-[#E2E8F0] text-xs">
                    {b.sampleRates.slice(0, 3).map((r) => (
                      <div key={r.materialId} className="flex justify-between">
                        <span className="text-[#64748B]">{r.materialName}</span>
                        <span className="font-bold text-[#14532D]">₹{r.ratePerKg}/kg</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Honest Empty State for Price Trend Charts + Factors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#14532D]">
                <BarChart2 className="w-5 h-5" />
                <h3 className="font-bold text-[18px]">Price Trend Charts</h3>
              </div>
              <div className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs text-[#64748B] flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <p>
                  Historical price trend charts are not fabricated during pre-launch. Charts will populate automatically once verified market transaction history is recorded.
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
              <h3 className="font-bold text-[18px] text-[#111827]">Factors Affecting Scrap Prices</h3>
              <ul className="space-y-1.5 text-xs text-[#64748B] list-disc pl-4">
                <li>Material purity, sorting, and moisture level (dry vs. wet paper/cardboard).</li>
                <li>Total lot weight (bulk quantities often attract higher per-kg offers).</li>
                <li>Pickup distance and doorstep collection vs. self-delivery at shop.</li>
                <li>Regional demand from local recyclers and wholesale buyers.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <ScrapCalculatorSection />
      <FaqSection />
    </div>
  );
};
