import React, { useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  Store,
  Truck,
  Building2,
  Recycle,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { FaqSection } from '../components/home/FaqSection';

export const DealerOnboardingPage: React.FC = () => {
  const { materials } = useMarketplace();

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [selectedMats, setSelectedMats] = useState<string[]>(['newspaper', 'iron', 'copper']);
  const [serviceRadius, setServiceRadius] = useState(10);
  const [minQty, setMinQty] = useState(5);
  const [maxQty, setMaxQty] = useState(500);
  const [docType, setDocType] = useState('Shop & Establishment / Trade License');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const toggleMat = (id: string) => {
    setSelectedMats((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !businessName.trim() || !mobile.trim() || !email.includes('@') || !address.trim()) {
      setError('Please complete all required personal and business fields.');
      return;
    }
    if (selectedMats.length === 0) {
      setError('Please select at least one accepted scrap category.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="bg-[#F8FAF9] text-[#111827]">
      {/* Hero */}
      <section className="bg-[#14532D] text-white">
        <div className="scravix-container py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-3.5 py-1.5 rounded-[12px] bg-white/10 text-[#DCFCE7] text-xs font-bold">
              Dealer Onboarding
            </span>
            <h1 className="text-[40px] sm:text-[52px] font-extrabold leading-[1.08]">
              Take Your Scrap Business Digital
            </h1>
            <p className="text-[16px] sm:text-lg text-white/85 leading-relaxed">
              Whether you run a local collection route, a neighbourhood scrap shop, or a bulk recycling yard, Scravix helps you receive structured scrap requests and manage pickups cleanly.
            </p>
            <div className="pt-1">
              <a
                href="#dealer-register-form"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#16A34A]/90 text-white font-semibold text-sm transition-colors"
              >
                Register as a Dealer <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[16px] overflow-hidden border border-white/15 aspect-[16/10]">
              <img
                src="/images/dealer-shop-1.jpg"
                alt="Scrap yard with an excavator loading end-of-life vehicles"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Supported Dealer Types & Eligibility */}
      <section className="py-14 scravix-container">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-[32px] sm:text-[38px] font-bold text-[#111827]">
            Who Can Join Scravix?
          </h2>
          <p className="text-[16px] text-[#64748B] mt-2">
            Open to local collectors and established scrap businesses operating with transparent weighing practices.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { title: 'Local Collectors', desc: 'Doorstep household collection (1–50 kg).', icon: Truck },
            { title: 'Scrap Shops', desc: 'Neighbourhood shops with digital scales.', icon: Store },
            { title: 'Bulk Dealers', desc: 'Commercial & warehouse lots (50–500+ kg).', icon: Building2 },
            { title: 'Recyclers', desc: 'Authorised e-waste & material processors.', icon: Recycle },
          ].map((d) => {
            const Icon = d.icon;
            return (
              <div key={d.title} className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
                <div className="w-10 h-10 rounded-[12px] bg-[#DCFCE7] text-[#14532D] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[18px] text-[#111827]">{d.title}</h3>
                <p className="text-sm text-[#64748B]">{d.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Step Onboarding Process */}
      <section className="py-14 bg-white border-y border-[#E2E8F0]">
        <div className="scravix-container">
          <h2 className="text-[32px] sm:text-[38px] font-bold text-[#111827] text-center mb-10">
            Four-Step Onboarding Process
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Register', desc: 'Create your dealer account with basic contact details.' },
              { step: '02', title: 'Submit Details', desc: 'Specify accepted materials, radius, and quantity capacity.' },
              { step: '03', title: 'Complete Verification', desc: 'Submit applicable business documents for manual review.' },
              { step: '04', title: 'Activate Profile', desc: 'Start receiving local scrap requests once approved.' },
            ].map((s) => (
              <div key={s.step} className="p-6 rounded-[16px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-2">
                <span className="text-xs font-extrabold text-[#16A34A]">STEP {s.step}</span>
                <h3 className="font-bold text-[18px] text-[#111827]">{s.title}</h3>
                <p className="text-sm text-[#64748B]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Form + Verification Requirements */}
      <section id="dealer-register-form" className="py-16 scravix-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 space-y-6">
            <h2 className="text-[28px] font-bold text-[#111827]">Dealer Registration Form</h2>

            {submitted ? (
              <div className="p-6 rounded-[16px] bg-[#DCFCE7]/60 border border-[#16A34A]/30 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                <h3 className="font-bold text-lg text-[#14532D]">Application Recorded (Prototype)</h3>
                <p className="text-sm text-[#111827]/80 max-w-md mx-auto">
                  Your dealer profile details for <strong>{businessName}</strong> have been captured for onboarding review. Verification is reviewed manually before profile activation.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                {error && (
                  <div className="p-3 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Owner / Representative name"
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Business Name *</label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Shop or business name"
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="business@example.com"
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Business Address *</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Shop / Yard address, locality, city & PIN code"
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">Accepted Scrap Categories *</label>
                  <div className="flex flex-wrap gap-2">
                    {materials.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMat(m.id)}
                        className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold border cursor-pointer ${
                          selectedMats.includes(m.id)
                            ? 'bg-[#16A34A] text-white border-[#16A34A]'
                            : 'bg-[#F8FAF9] text-[#64748B] border-[#E2E8F0]'
                        }`}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Service Radius (km)</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={serviceRadius}
                      onChange={(e) => setServiceRadius(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Min Quantity (kg)</label>
                    <input
                      type="number"
                      min={1}
                      value={minQty}
                      onChange={(e) => setMinQty(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Max Quantity (kg)</label>
                    <input
                      type="number"
                      min={1}
                      value={maxQty}
                      onChange={(e) => setMaxQty(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Applicable Business Document Type
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white"
                  >
                    <option>Shop &amp; Establishment / Trade License</option>
                    <option>Udyam Registration (MSME)</option>
                    <option>GST Registration (Optional for small collectors)</option>
                    <option>Local Collector Identity Verification</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-base cursor-pointer"
                >
                  Register as a Dealer
                </button>
              </form>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#14532D]">
                <FileCheck className="w-5 h-5" />
                <h3 className="font-bold text-[18px]">Verification Requirements</h3>
              </div>
              <ul className="space-y-2 text-xs text-[#64748B] list-disc pl-4">
                <li>Active Indian mobile number and valid business or shop address.</li>
                <li>Applicable local trade license, Udyam certificate, or collector ID during review.</li>
                <li>Commitment to calibrated digital weighing at collection.</li>
              </ul>
              <p className="text-[11px] text-[#64748B] bg-[#F8FAF9] p-3 rounded-[12px] border border-[#E2E8F0]">
                Verification is reviewed manually and is not instant. No guaranteed order volume or earnings are promised.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <FaqSection />
    </div>
  );
};
