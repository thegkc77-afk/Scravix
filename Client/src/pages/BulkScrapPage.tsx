import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Warehouse,
  Store,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Truck,
  Scale,
  BarChart3,
  Upload,
  Trash2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { MaterialId } from '../types';

export const BulkScrapPage: React.FC = () => {
  const { materials, buyers, selectedCity, createListing } = useMarketplace();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [businessName, setBusinessName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [materialId, setMaterialId] = useState<MaterialId>('iron');
  const [estimatedWeight, setEstimatedWeight] = useState<number>(150);
  const [pickupAddress, setPickupAddress] = useState('');
  const [loadingReq, setLoadingReq] = useState('Ground floor access — tempo / pickup van');
  const [preferredDate, setPreferredDate] = useState('');
  const [photos, setPhotos] = useState<string[]>(['/images/dealer-shop-2.jpg']);
  const [error, setError] = useState('');

  const bulkDealers = buyers.filter((b) => b.maxQtyKg >= 100);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev, reader.result as string].slice(0, 6));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!businessName.trim() || !contactPerson.trim() || !email.includes('@') || !pickupAddress.trim()) {
      setError('Please fill in business name, contact person, valid email, and pickup address.');
      return;
    }
    if (estimatedWeight < 30) {
      setError('For quantities under 30 kg, please use our standard Sell Scrap flow or enter 30+ kg.');
      return;
    }

    const mat = materials.find((m) => m.id === materialId) ?? materials[0];
    const created = createListing({
      customerId: 'b2b-1',
      customerName: `${contactPerson} (${businessName})`,
      title: `Bulk Lot: ${mat.name} (${estimatedWeight} kg) — ${businessName}`,
      items: [
        {
          id: `bulk-${Date.now()}`,
          materialId: mat.id,
          materialName: mat.name,
          subcategory: mat.subcategories[0],
          estimatedWeightKg: estimatedWeight,
          unit: 'kg',
          condition: 'Heavy / Industrial',
          notes: `Loading: ${loadingReq}. Preferred Date: ${preferredDate || 'Flexible'}`,
        },
      ],
      totalEstimatedWeightKg: estimatedWeight,
      photos,
      locality: pickupAddress,
      city: selectedCity.short,
      pincode: selectedCity.pincode,
      pickupMode: 'doorstep',
      preferredSlot: preferredDate ? `${preferredDate}, 10:00 AM – 2:00 PM` : 'Tomorrow, 10:00 AM – 2:00 PM',
    });

    navigate(`/offers?listing=${created.id}`);
  };

  return (
    <div className="bg-[#F8FAF9] text-[#111827]">
      {/* Hero */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="scravix-container py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-3.5 py-1.5 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
              B2B &amp; Commercial Bulk Scrap
            </span>
            <h1 className="text-[40px] sm:text-[54px] font-extrabold text-[#111827] leading-[1.08]">
              Large Quantities. Greater Value.
            </h1>
            <p className="text-[16px] sm:text-lg text-[#64748B] leading-relaxed">
              Connect directly with suitable bulk scrap dealers and compare offers for commercial, office and larger scrap quantities.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#bulk-quote-form"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
              >
                Request Bulk Scrap Quote <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/buyers?qty=200"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAF9] text-[#111827] text-sm font-semibold"
              >
                View Bulk Dealers
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[16px] overflow-hidden border border-[#E2E8F0] aspect-[16/10]">
              <img
                src="/images/dealer-shop-2.jpg"
                alt="Recycling plant with bales of sorted paper and a materials handler"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Target Customer Categories */}
      <section className="py-14 scravix-container">
        <h2 className="text-[28px] sm:text-[34px] font-bold text-[#111827] mb-8 text-center">
          Built for Commercial &amp; Institutional Sellers
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Offices', desc: 'IT e-waste, paper & furniture', icon: Building2 },
            { label: 'Shops & Retail', desc: 'Corrugated cartons & packaging', icon: Store },
            { label: 'Warehouses', desc: 'Pallets, stretch wrap & metal', icon: Warehouse },
            { label: 'Institutions', desc: 'Colleges, hospitals & hostels', icon: GraduationCap },
            { label: 'Businesses', desc: 'Workshops & renovation contractors', icon: Briefcase },
          ].map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.label}
                className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 text-center space-y-2.5"
              >
                <div className="w-11 h-11 rounded-[12px] bg-[#DCFCE7] text-[#14532D] flex items-center justify-center mx-auto">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-[#111827]">{cat.label}</h3>
                <p className="text-xs text-[#64748B]">{cat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Benefits, Process & Dealer Capacity */}
      <section className="py-14 bg-white border-y border-[#E2E8F0]">
        <div className="scravix-container grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-[24px] font-bold text-[#111827]">Bulk Collection Benefits</h2>
            <div className="space-y-3 text-sm text-[#64748B]">
              <div className="flex items-start gap-2.5">
                <BarChart3 className="w-4 h-4 text-[#16A34A] shrink-0 mt-1" />
                <span>Compare multiple bulk dealer bids before scheduling dispatch.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#16A34A] shrink-0 mt-1" />
                <span>Scheduled tempo or pickup vehicle aligned to your loading dock.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Scale className="w-4 h-4 text-[#16A34A] shrink-0 mt-1" />
                <span>Digital weighing confirmation and clear price revision approval.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-[24px] font-bold text-[#111827]">4-Step Bulk Process</h2>
            <ol className="space-y-2.5 text-sm text-[#64748B]">
              <li><strong className="text-[#111827]">1. Submit Lot Details:</strong> Material, weight, photos &amp; loading access.</li>
              <li><strong className="text-[#111827]">2. Receive Bulk Offers:</strong> Eligible dealers quote rate/kg and logistics terms.</li>
              <li><strong className="text-[#111827]">3. Compare &amp; Schedule:</strong> Pick your preferred dealer and pickup date.</li>
              <li><strong className="text-[#111827]">4. Weigh &amp; Settle:</strong> Confirm verified weight and complete payout.</li>
            </ol>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-[24px] font-bold text-[#111827]">Sample Dealer Capacity</h2>
            <div className="space-y-2.5 text-xs">
              {bulkDealers.slice(0, 3).map((b) => (
                <div key={b.id} className="p-3 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0]">
                  <p className="font-bold text-[#111827]">{b.businessName}</p>
                  <p className="text-[#64748B]">
                    {b.buyerType} • Capacity: {b.minQtyKg}–{b.maxQtyKg} kg • {b.locality}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bulk Quote Request Form */}
      <section id="bulk-quote-form" className="py-16 scravix-container max-w-4xl">
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-10 space-y-6">
          <div>
            <h2 className="text-[28px] sm:text-[32px] font-bold text-[#111827]">
              Request Bulk Scrap Quote
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Submit your commercial lot details to generate comparable offers from eligible bulk dealers.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Business Name *</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Magadh Logistics Pvt Ltd"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Contact Person *</label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Business Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ops@company.com"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Primary Scrap Material</label>
                <select
                  value={materialId}
                  onChange={(e) => setMaterialId(e.target.value as MaterialId)}
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.hindiName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Estimated Weight (kg)</label>
                <input
                  type="number"
                  min={30}
                  max={5000}
                  value={estimatedWeight}
                  onChange={(e) => setEstimatedWeight(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Pickup Address *</label>
              <input
                type="text"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Building / Warehouse address, locality & PIN code"
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Loading Requirements</label>
                <select
                  value={loadingReq}
                  onChange={(e) => setLoadingReq(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white"
                >
                  <option>Ground floor access — tempo / pickup van</option>
                  <option>Service lift available — 2+ loaders needed</option>
                  <option>Staircase carry — extra labour required</option>
                  <option>Warehouse loading bay / dock</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Preferred Pickup Date</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Lot Photographs</label>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] hover:bg-[#DCFCE7]/40 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#16A34A]" /> Upload Photos
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                />
                {photos.map((src, i) => (
                  <div
                    key={`${src.slice(0, 15)}-${i}`}
                    className="relative w-14 h-14 rounded-[10px] overflow-hidden border border-[#E2E8F0]"
                  >
                    <img src={src} alt="Lot preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos((p) => p.filter((_, idx) => idx !== i))}
                      className="absolute top-0.5 right-0.5 p-0.5 bg-black/60 text-white rounded-full cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Request Bulk Scrap Quote</span>
              <CheckCircle2 className="w-5 h-5" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
