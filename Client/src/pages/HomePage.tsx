import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  MapPin,
  Scale,
  Layers,
  BarChart3,
  Wallet,
  ShieldCheck,
  Truck,
  Sparkles,
  ClipboardList,
  MessageSquareMore,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DEMO_CITIES } from '../data/mockData';
import { BuyerCard } from '../components/common/BuyerCard';

export const HomePage: React.FC = () => {
  const { materials, buyers, selectedCity, setSelectedCity } = useMarketplace();
  const navigate = useNavigate();

  const [heroMaterial, setHeroMaterial] = useState<string>('copper');
  const [heroQty, setHeroQty] = useState<string>('25');
  const [heroPincode, setHeroPincode] = useState<string>(selectedCity.pincode);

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
        m.name.toLowerCase().includes(rateSearch.toLowerCase()) || m.hindiName.includes(rateSearch);
      if (!matchesQuery) return false;
      if (rateGroup === 'metals') return ['iron', 'steel', 'copper', 'aluminium', 'brass'].includes(m.id);
      if (rateGroup === 'paper') return ['newspaper', 'cardboard'].includes(m.id);
      if (rateGroup === 'ewaste') return ['ewaste', 'appliances'].includes(m.id);
      if (rateGroup === 'other') return ['plastic', 'glass', 'other'].includes(m.id);
      return true;
    });
  }, [materials, rateSearch, rateGroup]);

  const benchmark = useMemo(
    () =>
      ['newspaper', 'iron', 'copper']
        .map((id) => materials.find((m) => m.id === id))
        .filter((m): m is NonNullable<typeof m> => Boolean(m)),
    [materials],
  );

  const rateValues = materials.map((m) => m.indicativeRatePerKg);
  const minRate = rateValues.length ? Math.min(...rateValues) : 0;
  const maxRate = rateValues.length ? Math.max(...rateValues) : 0;

  return (
    <div className="bg-[#F7F8F3] text-[#2C3B33]">
      {/* 1. HERO */}
      <section className="sx-band sx-band--white">
        <div className="sx-wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <span className="sx-eyebrow">Sell scrap · {selectedCity.short}</span>
              <h1 className="sx-h1">
                Any scrap.
                <br />
                <span className="sx-accent">Any quantity.</span>
              </h1>
              <p className="sx-lead">
                List once, and every buyer whose capacity fits your lot sends a quote. You pick on the
                net payment, not the loudest rate.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Link to="/sell" className="sx-btn sx-btn--lime">
                  Sell your scrap
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/buyers" className="sx-btn sx-btn--ghost">
                  Find buyers
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[20px] overflow-hidden border border-[#DFE5DE] bg-[#F7F8F3] aspect-[4/3.2]">
                <img
                  src="/images/hero-scrap.jpg"
                  alt="Neatly arranged newspapers, copper, aluminium, steel and cardboard"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Quick find form */}
          <form onSubmit={handleQuickFindBuyers} className="sx-card mt-8 p-4 sm:p-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-4 sx-field">
                <label htmlFor="hero-material">Scrap material</label>
                <div className="relative">
                  <Layers className="w-4 h-4 text-[#5C6B62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="hero-material"
                    value={heroMaterial}
                    onChange={(e) => setHeroMaterial(e.target.value)}
                    className="sx-input pl-10 appearance-none"
                  >
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.hindiName}) — ~₹{m.indicativeRatePerKg}/{m.unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-3 sx-field">
                <label htmlFor="hero-qty">Estimated quantity</label>
                <div className="relative">
                  <Scale className="w-4 h-4 text-[#5C6B62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-qty"
                    type="number"
                    min={1}
                    max={10000}
                    value={heroQty}
                    onChange={(e) => setHeroQty(e.target.value)}
                    placeholder="e.g. 25"
                    className="sx-input pl-10 pr-12"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#5C6B62]">
                    kg
                  </span>
                </div>
              </div>

              <div className="md:col-span-3 sx-field">
                <label htmlFor="hero-pin">Location or PIN code</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#5C6B62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-pin"
                    type="text"
                    value={heroPincode}
                    onChange={(e) => setHeroPincode(e.target.value)}
                    placeholder="e.g. 800020"
                    className="sx-input pl-10"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <button type="submit" className="sx-btn sx-btn--primary sx-btn--block">
                  <Search className="w-4 h-4" />
                  Find buyers
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 2. TODAY'S BENCHMARK */}
      <section className="sx-band--dark sx-band sx-band--tight">
        <div className="sx-wrap">
          <span className="sx-eyebrow">Today&apos;s benchmark</span>
          <div className="grid grid-cols-3 gap-2.5 mt-5">
            {benchmark.map((m) => (
              <div key={m.id} className="sx-ratechip">
                <div className="n">{m.name}</div>
                <div className="v">
                  ₹{m.indicativeRatePerKg}
                  <small>/{m.unit}</small>
                </div>
              </div>
            ))}
          </div>
          <div className="sx-statstrip">
            <div className="sx-stat">
              <b>{materials.length}</b>
              <span>materials priced</span>
            </div>
            <div className="sx-stat">
              <b>{buyers.length}</b>
              <span>sample buyers</span>
            </div>
            <div className="sx-stat">
              <b>
                ₹{minRate}–{maxRate}
              </b>
              <span>per kg range</span>
            </div>
          </div>
          <p className="sx-muted mt-5">
            Indicative Patna rates. Your payment is the net offer you accept, at the weight the
            buyer&apos;s scale shows.
          </p>
        </div>
      </section>

      {/* 3. MATERIALS */}
      <section className="sx-band sx-band--white">
        <div className="sx-wrap">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <span className="sx-eyebrow">Materials</span>
              <h2 className="sx-h2">
                Every material,
                <br />
                <span className="sx-accent">one benchmark.</span>
              </h2>
              <p className="sx-lead">
                Pick a material to see its indicative rate, or list several together in one lot.
              </p>
            </div>
            <Link
              to="/sell"
              className="text-sm font-semibold text-[#174D39] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              List several materials <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-7">
            {materials.map((mat) => (
              <Link
                key={mat.id}
                to={`/sell?material=${mat.id}`}
                className="sx-card overflow-hidden flex flex-col hover:border-[#174D39] transition-colors"
              >
                <div className="aspect-[4/3] bg-[#F7F8F3] overflow-hidden">
                  <img src={mat.image} alt={mat.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-3.5 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-heading font-bold text-[14px] text-[#15231B] leading-tight">
                      {mat.name}
                    </div>
                    <span className="block text-[11.5px] text-[#5C6B62] mt-0.5">{mat.hindiName}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-heading font-extrabold text-[15px] text-[#174D39]">
                      ₹{mat.indicativeRatePerKg}
                    </div>
                    <span className="block text-[10.5px] text-[#5C6B62]">per {mat.unit}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. QUANTITY TIERS */}
      <section className="sx-band">
        <div className="sx-wrap">
          <span className="sx-eyebrow">Quantities</span>
          <h2 className="sx-h2">
            Every quantity
            <br />
            <span className="sx-accent">has a buyer.</span>
          </h2>
          <p className="sx-lead">
            Buyers are matched on material and capacity. These ranges are illustrative rather than
            fixed eligibility rules.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-7">
            {[
              {
                title: 'Household scrap',
                range: '1–30 kg',
                matchedWith: 'Local kabadiwalas & neighbourhood shops',
                desc: 'Monthly newspapers, cartons, plastic bottles and small kitchen utensils.',
                qtyPreset: '15',
              },
              {
                title: 'Medium quantity',
                range: '30–100 kg',
                matchedWith: 'Verified scrap shops & e-waste collectors',
                desc: 'Home cleanouts, old appliances, ceiling fans, AC units and office paper.',
                qtyPreset: '50',
              },
              {
                title: 'Bulk scrap',
                range: '100–500+ kg',
                matchedWith: 'Wholesale dealers & industrial recyclers',
                desc: 'Renovation metal, commercial cartons, factory offcuts and society drives.',
                qtyPreset: '200',
              },
            ].map((tier) => (
              <div key={tier.title} className="sx-card p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="sx-tag">{tier.range}</span>
                  <h3 className="sx-h3 mt-3">{tier.title}</h3>
                  <p className="text-[13px] font-semibold text-[#174D39] mt-1">{tier.matchedWith}</p>
                  <p className="sx-muted mt-2">{tier.desc}</p>
                </div>
                <Link
                  to={`/buyers?qty=${tier.qtyPreset}`}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#174D39] hover:underline"
                >
                  Browse matching buyers <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. RATES */}
      <section id="rates" className="sx-band sx-band--white">
        <div className="sx-wrap">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="sx-eyebrow">Rates</span>
              <h2 className="sx-h2">
                Today&apos;s rates,
                <br />
                <span className="sx-accent">out in the open.</span>
              </h2>
              <p className="sx-lead">
                Indicative local reference rates. The final payout is the offer you accept, at the
                verified weight.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5C6B62] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={rateSearch}
                  onChange={(e) => setRateSearch(e.target.value)}
                  placeholder="Search material"
                  className="sx-input pl-10 w-full sm:w-56"
                />
              </div>
              <select
                value={rateCity}
                onChange={(e) => {
                  setRateCity(e.target.value);
                  const found = DEMO_CITIES.find((c) => c.short === e.target.value);
                  if (found) setSelectedCity(found);
                }}
                className="sx-input w-auto"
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

          <div className="flex flex-wrap gap-2 mt-6">
            {[
              { id: 'all', label: 'All materials' },
              { id: 'metals', label: 'Metals' },
              { id: 'paper', label: 'Paper & cardboard' },
              { id: 'ewaste', label: 'E-waste & appliances' },
              { id: 'other', label: 'Plastic, glass & other' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRateGroup(tab.id as typeof rateGroup)}
                className={`sx-chip ${rateGroup === tab.id ? 'sx-chip--on' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="sx-card overflow-hidden mt-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F8F3] border-b border-[#DFE5DE] text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C6B62]">
                    <th className="py-3.5 px-4">Material</th>
                    <th className="py-3.5 px-4">Indicative / kg</th>
                    <th className="py-3.5 px-4 hidden sm:table-cell">Location</th>
                    <th className="py-3.5 px-4 hidden md:table-cell">Updated</th>
                    <th className="py-3.5 px-4 text-right">Buyers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF0E8] text-sm">
                  {filteredRates.map((mat) => (
                    <tr key={mat.id} className="hover:bg-[#F7F8F3]/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={mat.image}
                            alt={mat.name}
                            className="w-10 h-10 rounded-[10px] object-cover border border-[#DFE5DE] shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-[#15231B]">{mat.name}</p>
                            <p className="text-xs text-[#5C6B62]">{mat.hindiName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-heading font-extrabold text-[#174D39]">
                          ₹{mat.indicativeRatePerKg}
                        </span>
                        <span className="text-xs text-[#5C6B62]"> / {mat.unit}</span>
                        <p className="text-[11px] text-[#5C6B62]">
                          Range ₹{mat.rateRange[0]}–₹{mat.rateRange[1]}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[#5C6B62] hidden sm:table-cell">
                        {rateCity}, Bihar
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5C6B62] hidden md:table-cell">
                        {mat.lastUpdated}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link to={`/buyers?material=${mat.id}`} className="sx-btn sx-btn--ghost sx-btn--sm">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BUYERS */}
      <section className="sx-band">
        <div className="sx-wrap">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <span className="sx-eyebrow">Buyers</span>
              <h2 className="sx-h2">
                Five shops,
                <br />
                <span className="sx-accent">all within six km.</span>
              </h2>
              <p className="sx-lead">
                Sample kabadiwalas, scrap shops and wholesale dealers in {selectedCity.short}.
              </p>
            </div>
            <Link
              to="/buyers"
              className="text-sm font-semibold text-[#174D39] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              All buyers &amp; map <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
            {buyers.slice(0, 3).map((buyer) => (
              <BuyerCard key={buyer.id} buyer={buyer} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS */}
      <section id="how-it-works" className="sx-band sx-band--white">
        <div className="sx-wrap">
          <span className="sx-eyebrow">How it works</span>
          <h2 className="sx-h2">
            Four steps,
            <br />
            <span className="sx-accent">no haggling.</span>
          </h2>
          <p className="sx-lead">A transparent marketplace flow built for fair scrap pricing.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-7">
            {[
              {
                step: '01',
                title: 'List your scrap',
                desc: 'Material, estimated weight, photos, and pickup or drop-off.',
                icon: ClipboardList,
              },
              {
                step: '02',
                title: 'Buyers quote',
                desc: 'Eligible nearby kabadiwalas, shops and dealers send rate offers.',
                icon: MessageSquareMore,
              },
              {
                step: '03',
                title: 'Compare & choose',
                desc: 'Rate, pickup charge and net payment side by side.',
                icon: BarChart3,
              },
              {
                step: '04',
                title: 'Weigh & get paid',
                desc: 'Digital weighing at collection, then the buyer pays you directly.',
                icon: Wallet,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="sx-step">
                  <div className="flex items-center justify-between">
                    <div className="sx-step__n">{item.step}</div>
                    <Icon className="w-4 h-4 text-[#174D39]" />
                  </div>
                  <h3 className="sx-h3">{item.title}</h3>
                  <p className="sx-muted mt-1.5">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. WHY SCRAVIX */}
      <section id="why-scravix" className="sx-band">
        <div className="sx-wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <span className="sx-eyebrow">Why Scravix</span>
              <h2 className="sx-h2">
                One listing,
                <br />
                <span className="sx-accent">several buyers.</span>
              </h2>
              <p className="sx-lead">
                Traditional scrap selling leaves you guessing the fair rate. Scravix brings
                marketplace transparency to every kilogram.
              </p>
              <Link to="/offers" className="sx-btn sx-btn--primary mt-6">
                Preview offer comparison
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Sell any quantity',
                  desc: 'From 1 kg of newspapers to 500+ kg commercial metal lots.',
                  icon: Scale,
                },
                {
                  title: 'Competitive offers',
                  desc: 'Several local buyers quote, so you never settle for one number.',
                  icon: Sparkles,
                },
                {
                  title: 'Transparent pricing',
                  desc: 'Gross value, pickup fee and estimated net, spelled out.',
                  icon: BarChart3,
                },
                {
                  title: 'Verified buyers',
                  desc: 'Clear ratings, service areas and digital weighing practices.',
                  icon: ShieldCheck,
                },
                {
                  title: 'Pickup or drop-off',
                  desc: 'Book doorstep collection or deliver at a nearby depot.',
                  icon: Truck,
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="sx-card p-4 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-[10px] bg-[#EFF4EC] text-[#174D39] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-[14px] text-[#15231B]">{feat.title}</h3>
                      <p className="sx-muted mt-1">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. PARTNER CTA */}
      <section id="partner" className="sx-band sx-band--dark">
        <div className="sx-wrap">
          <span className="sx-eyebrow">For shops &amp; dealers</span>
          <h2 className="sx-h2">
            The listings come to you.
            <br />
            <span className="sx-accent">You decide what to quote.</span>
          </h2>
          <p className="sx-lead">
            Receive verified local scrap requests that match your materials, capacity and service
            radius. Set daily rates once and quote from one dashboard.
          </p>
          <Link to="/auth/signup-dealer" className="sx-btn sx-btn--lime mt-7">
            Register as a buyer
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
