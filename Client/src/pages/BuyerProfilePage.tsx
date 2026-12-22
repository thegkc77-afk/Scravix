import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import L from 'leaflet';
import {
  MapPin,
  Clock,
  Truck,
  Package,
  ArrowLeft,
  CheckCircle2,
  Info,
  Flag,
  Star,
  AlertTriangle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MATERIAL_CATEGORIES } from '../data/mockData';
import type { MaterialId } from '../types';

export const BuyerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { buyers, materials, orders, selectedCity, createListing } = useMarketplace();
  const buyer = buyers.find((b) => b.id === id) ?? buyers[0];

  // Sticky right-side Request Quote state
  const [quoteMaterial, setQuoteMaterial] = useState<MaterialId>(
    buyer?.acceptedMaterials[0] ?? 'iron'
  );
  const [quoteWeight, setQuoteWeight] = useState<number>(25);
  const [quoteLocation, setQuoteLocation] = useState<string>(
    `${selectedCity.short}, ${selectedCity.pincode}`
  );
  const [quoteSent, setQuoteSent] = useState(false);

  // Report Dealer modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate rates or terms');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  // Service area Leaflet map
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!buyer || !mapContainerRef.current || mapInstanceRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: buyer.coordinates,
      zoom: 12,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    L.circle(buyer.coordinates, {
      radius: buyer.serviceRadiusKm * 1000,
      color: '#16A34A',
      fillColor: '#DCFCE7',
      fillOpacity: 0.35,
      weight: 2,
    }).addTo(map);

    L.marker(buyer.coordinates).addTo(map).bindPopup(buyer.businessName);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [buyer]);

  if (!buyer) return null;

  const completedTransactionsForBuyer = orders.filter(
    (o) => o.buyerId === buyer.id && o.status === 'order_completed'
  ).length;

  const handleRequestQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const mat = materials.find((m) => m.id === quoteMaterial) ?? materials[0];
    const listing = createListing({
      customerId: 'cust-1',
      customerName: 'Demo Seller',
      title: `Quote Request: ${mat.name} (${quoteWeight} kg)`,
      items: [
        {
          id: `item-${Date.now()}`,
          materialId: mat.id,
          materialName: mat.name,
          subcategory: mat.subcategories[0],
          estimatedWeightKg: quoteWeight,
          unit: mat.unit,
          condition: 'Clean & Sorted',
        },
      ],
      totalEstimatedWeightKg: quoteWeight,
      photos: [mat.image],
      locality: quoteLocation,
      city: selectedCity.short,
      pincode: selectedCity.pincode,
      pickupMode: buyer.pickupAvailable ? 'doorstep' : 'self_delivery',
      preferredSlot: 'Tomorrow, 10:00 AM – 1:00 PM',
    });
    setQuoteSent(true);
    setTimeout(() => {
      navigate(`/offers?listing=${listing.id}`);
    }, 600);
  };

  return (
    <div className="scravix-container py-8 space-y-6">
      <Link
        to="/buyers"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A] hover:text-[#14532D]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Nearby Dealers
      </Link>

      {/* Top Cover & Header Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden">
        <div className="h-52 sm:h-64 bg-[#F8FAF9] relative">
          <img
            src={buyer.photos[0]}
            alt={buyer.businessName}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4">
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] bg-white/95 border border-[#E2E8F0] text-xs font-semibold text-[#64748B] hover:text-red-600 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" /> Report Dealer
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-[16px] bg-[#DCFCE7] border border-[#16A34A]/20 text-[#14532D] font-extrabold text-2xl flex items-center justify-center shrink-0">
              {buyer.businessName.charAt(0)}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs font-semibold text-[#111827]">
                  {buyer.buyerType}
                </span>
                <span
                  className={`px-3 py-1 rounded-[12px] text-xs font-semibold ${
                    buyer.verificationStatus === 'Verified'
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#DCFCE7] text-[#14532D]'
                  }`}
                >
                  {buyer.verificationStatus}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
                {buyer.businessName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#64748B]">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-[#64748B]" />
                  No ratings yet
                </span>
                <span>•</span>
                <span>{completedTransactionsForBuyer} completed transactions (session)</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#16A34A]" />
                  {buyer.locality}, {buyer.city} ({buyer.pincode})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main 12-column Content + Sticky Right Quote Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 columns */}
        <div className="lg:col-span-8 space-y-6">
          {/* About & Capacity */}
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
            <div>
              <h2 className="text-[20px] font-bold text-[#111827]">About the Business</h2>
              <p className="text-sm text-[#64748B] leading-relaxed mt-2">{buyer.about}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E2E8F0] text-sm">
              <div className="flex items-start gap-2.5">
                <Package className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#111827]">Accepted Quantity</p>
                  <p className="text-xs text-[#64748B]">
                    {buyer.minQtyKg} kg min – {buyer.maxQtyKg} kg max
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#111827]">Pickup Availability</p>
                  <p className="text-xs text-[#64748B]">{buyer.pickupCondition}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#111827]">Business Hours</p>
                  <p className="text-xs text-[#64748B]">{buyer.businessHours}</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0]">
              <p className="text-xs font-semibold text-[#111827] mb-2">Accepted Scrap Categories</p>
              <div className="flex flex-wrap gap-2">
                {buyer.acceptedMaterials.map((matId) => {
                  const mat = MATERIAL_CATEGORIES.find((m) => m.id === matId);
                  return (
                    <span
                      key={matId}
                      className="px-3 py-1 rounded-[10px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs font-medium text-[#111827]"
                    >
                      {mat?.name ?? matId}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Material-wise Price Table */}
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
            <div>
              <h2 className="text-[20px] font-bold text-[#111827]">Material-Wise Price Table</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Sample illustrative rates only—actual rate is confirmed in the dealer&apos;s offer.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs text-[#64748B] uppercase">
                    <th className="py-2.5">Material</th>
                    <th className="py-2.5">Sample Rate</th>
                    <th className="py-2.5 text-right">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {buyer.sampleRates.map((r) => (
                    <tr key={r.materialId}>
                      <td className="py-3 font-medium text-[#111827]">{r.materialName}</td>
                      <td className="py-3 font-bold text-[#14532D]">₹{r.ratePerKg} / kg</td>
                      <td className="py-3 text-right text-xs text-[#64748B]">{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Service Area Map */}
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold text-[#111827]">Service Area Map</h2>
              <span className="text-xs font-semibold text-[#16A34A]">
                ~{buyer.serviceRadiusKm} km radius around {buyer.locality}
              </span>
            </div>
            <div className="scravix-map-container h-64 rounded-[12px] overflow-hidden border border-[#E2E8F0]">
              <div ref={mapContainerRef} className="w-full h-full" />
            </div>
          </div>

          {/* Genuine Customer Reviews */}
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
            <h2 className="text-[20px] font-bold text-[#111827]">Customer Reviews</h2>
            <div className="p-4 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex items-start gap-3 text-sm text-[#64748B]">
              <Info className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <p>
                No customer reviews yet. Verified reviews from real transactions will appear here once pickups are completed.
              </p>
            </div>
          </div>
        </div>

        {/* Right 4 columns: Sticky Request Quote Panel */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4 lg:sticky lg:top-24 shadow-xs">
          <h3 className="text-[20px] font-bold text-[#111827]">Request a Quote</h3>
          <p className="text-xs text-[#64748B]">
            Enter your scrap details to request an offer and compare with other nearby dealers.
          </p>

          <form onSubmit={handleRequestQuote} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Select Material
              </label>
              <select
                value={quoteMaterial}
                onChange={(e) => setQuoteMaterial(e.target.value as MaterialId)}
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm"
              >
                {buyer.acceptedMaterials.map((matId) => {
                  const mat = materials.find((m) => m.id === matId);
                  return (
                    <option key={matId} value={matId}>
                      {mat?.name ?? matId}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Estimated Quantity (kg)
              </label>
              <input
                type="number"
                min={buyer.minQtyKg}
                max={buyer.maxQtyKg}
                value={quoteWeight}
                onChange={(e) => setQuoteWeight(Number(e.target.value) || buyer.minQtyKg)}
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm font-semibold"
              />
              <span className="text-[11px] text-[#64748B]">
                Dealer range: {buyer.minQtyKg}–{buyer.maxQtyKg} kg
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Pickup Location
              </label>
              <input
                type="text"
                value={quoteLocation}
                onChange={(e) => setQuoteLocation(e.target.value)}
                placeholder="Locality or PIN code"
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {quoteSent ? 'Creating Quote Request...' : 'Request Quote'}
            </button>
          </form>
        </aside>
      </div>

      {/* Report Dealer Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-md w-full p-6 space-y-4 shadow-lg">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold text-lg text-[#111827]">Report Dealer Profile</h3>
            </div>
            {reportSubmitted ? (
              <div className="space-y-3 text-sm">
                <p className="text-[#14532D] font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Report logged for review (Prototype).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setReportOpen(false);
                    setReportSubmitted(false);
                  }}
                  className="w-full py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <label className="block text-xs font-semibold text-[#64748B]">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] text-sm"
                >
                  <option>Inaccurate rates or terms</option>
                  <option>Incorrect service area or capacity</option>
                  <option>Unresponsive or cancelled pickup</option>
                </select>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="px-4 py-2 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportSubmitted(true)}
                    className="px-4 py-2 rounded-[12px] bg-red-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit Report
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
