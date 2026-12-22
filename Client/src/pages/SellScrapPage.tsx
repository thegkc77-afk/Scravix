import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import {
  CheckCircle2,
  Plus,
  Trash2,
  Upload,
  MapPin,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { MaterialId, ScrapItem, ScrapListing } from '../types';
import { marketplaceService } from '../services/marketplaceService';

const STEPS = ['Material', 'Scrap Details', 'Location', 'Review'];

export const SellScrapPage: React.FC = () => {
  const { materials, selectedCity, currentUser, createListing } = useMarketplace();
  const [searchParams] = useSearchParams();
  const initialMatParam = (searchParams.get('material') as MaterialId) || 'newspaper';

  const [step, setStep] = useState(1);
  const [submittedListing, setSubmittedListing] = useState<ScrapListing | null>(null);

  const initialMat = materials.find((m) => m.id === initialMatParam) ?? materials[0];
  const [items, setItems] = useState<ScrapItem[]>([
    {
      id: 'item-init-1',
      materialId: initialMat.id,
      materialName: initialMat.name,
      subcategory: initialMat.subcategories[0],
      estimatedWeightKg: 15,
      unit: 'kg',
      condition: 'Clean & Sorted',
      notes: '',
    },
  ]);

  // Step 2: Details & Photos
  const [photos, setPhotos] = useState<string[]>([initialMat.image]);
  const [description, setDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Step 3: Location & Map Picker
  const [pickupAddress, setPickupAddress] = useState(selectedCity.short);
  const [pincode, setPincode] = useState(selectedCity.pincode);
  const [landmark, setLandmark] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [pickupCoords, setPickupCoords] = useState<[number, number]>([
    selectedCity.lat,
    selectedCity.lng,
  ]);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (step !== 3 || !mapRef.current || leafletMapRef.current) return;
    const map = L.map(mapRef.current, { center: pickupCoords, zoom: 13 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    const marker = L.marker(pickupCoords).addTo(map);
    map.on('click', (e: L.LeafletMouseEvent) => {
      const coords: [number, number] = [e.latlng.lat, e.latlng.lng];
      marker.setLatLng(coords);
      setPickupCoords(coords);
    });
    leafletMapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      leafletMapRef.current = null;
      markerRef.current = null;
    };
  }, [step]);

  const totalWeightKg = useMemo(
    () => items.reduce((sum, i) => sum + (Number(i.estimatedWeightKg) || 0), 0),
    [items]
  );

  const estimatedReferenceValue = useMemo(
    () => marketplaceService.calculateReferenceValue(items),
    [items]
  );

  const updateItem = (id: string, patch: Partial<ScrapItem>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...patch };
        if (patch.materialId) {
          const mat = materials.find((m) => m.id === patch.materialId);
          if (mat) {
            next.materialName = mat.name;
            next.subcategory = mat.subcategories[0];
          }
        }
        return next;
      })
    );
  };

  const addAnotherItem = () => {
    const fallbackMat =
      materials.find((m) => !items.some((i) => i.materialId === m.id)) ?? materials[0];
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        materialId: fallbackMat.id,
        materialName: fallbackMat.name,
        subcategory: fallbackMat.subcategories[0],
        estimatedWeightKg: 10,
        unit: 'kg',
        condition: 'Clean & Sorted',
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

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

  const validateStep = (): boolean => {
    setErrorMsg('');
    if (step === 2) {
      if (totalWeightKg < 1 || totalWeightKg > 500) {
        setErrorMsg('Total estimated weight must be between 1 kg and 500 kg.');
        return false;
      }
    }
    if (step === 3) {
      if (!pickupAddress.trim() || !/^\d{6}$/.test(pincode.trim())) {
        setErrorMsg('Please enter a valid pickup address and 6-digit PIN code.');
        return false;
      }
    }
    if (step === 4 && !termsAccepted) {
      setErrorMsg('Please confirm the terms before submitting your scrap request.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = () => {
    if (!validateStep()) return;
    const autoTitle = `${items.map((i) => i.materialName).slice(0, 2).join(' & ')} (${totalWeightKg} kg)`;

    const created = createListing({
      customerId: currentUser?.id ?? 'cust-1',
      customerName: currentUser?.name ?? 'Demo Seller',
      title: autoTitle,
      items,
      totalEstimatedWeightKg: totalWeightKg,
      photos: photos.length > 0 ? photos : ['/images/hero-scrap.jpg'],
      locality: landmark ? `${pickupAddress} (Near ${landmark})` : pickupAddress,
      city: selectedCity.short,
      pincode: pincode.trim(),
      pickupMode: 'doorstep',
      preferredSlot: preferredDate || 'Tomorrow, 10:00 AM – 1:00 PM',
    });

    setSubmittedListing(created);
  };

  if (submittedListing) {
    return (
      <div className="scravix-container py-14 max-w-3xl">
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-8 text-center space-y-6 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
              Request ID: {submittedListing.id}
            </span>
            <h1 className="text-3xl font-bold text-[#111827]">
              Your scrap request has been submitted.
            </h1>
            <p className="text-base text-[#64748B] max-w-lg mx-auto">
              Eligible dealers near {submittedListing.locality} ({submittedListing.pincode}) have generated offers for you to compare.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={`/offers?listing=${submittedListing.id}`}
              className="w-full sm:w-auto px-6 py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              View Dealer Offers
            </Link>
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-6 py-3 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAF9] text-[#111827] font-semibold text-sm"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scravix-container py-10">
      <div className="mb-6">
        <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#111827] leading-tight">
          Tell Us About Your Scrap
        </h1>
        <p className="text-base text-[#64748B] mt-1">
          Complete 4 simple steps to receive comparable offers from nearby dealers.
        </p>
      </div>

      {/* 4-Step Progress Indicator */}
      <div className="mb-8 bg-white border border-[#E2E8F0] rounded-[16px] p-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => num < step && setStep(num)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#16A34A] text-white'
                    : done
                    ? 'bg-[#DCFCE7] text-[#14532D] cursor-pointer'
                    : 'text-[#64748B] bg-[#F8FAF9]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                    active
                      ? 'bg-white text-[#14532D]'
                      : done
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-white border border-[#E2E8F0]'
                  }`}
                >
                  {done ? '✓' : num}
                </span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1 — Material */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold text-[#111827]">
                  Step 1 — Select Scrap Material
                </h2>
                <button
                  type="button"
                  onClick={addAnotherItem}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#DCFCE7] text-xs font-semibold text-[#14532D] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Multiple Materials
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item, idx) => {
                  const matObj = materials.find((m) => m.id === item.materialId) ?? materials[0];
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-[16px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                          Material #{idx + 1}
                        </span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {materials.slice(0, 6).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => updateItem(item.id, { materialId: m.id })}
                            className={`p-2 rounded-[12px] border text-center text-xs font-semibold transition-all cursor-pointer ${
                              item.materialId === m.id
                                ? 'border-[#16A34A] bg-[#DCFCE7]/60 text-[#14532D]'
                                : 'border-[#E2E8F0] bg-white text-[#111827]'
                            }`}
                          >
                            {m.name}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-xs font-semibold mb-1">All Categories</label>
                          <select
                            value={item.materialId}
                            onChange={(e) =>
                              updateItem(item.id, { materialId: e.target.value as MaterialId })
                            }
                            className="w-full px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm"
                          >
                            {materials.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} ({m.hindiName})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Material Subtype</label>
                          <select
                            value={item.subcategory}
                            onChange={(e) => updateItem(item.id, { subcategory: e.target.value })}
                            className="w-full px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm"
                          >
                            {matObj.subcategories.map((sub) => (
                              <option key={sub} value={sub}>
                                {sub}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2 — Scrap Details */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-[20px] font-bold text-[#111827]">
                Step 2 — Scrap Details &amp; Photos
              </h2>

              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-[16px] bg-[#F8FAF9] border border-[#E2E8F0] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-sm text-[#111827]">
                        {item.materialName} — {item.subcategory}
                      </strong>
                      <span className="text-sm font-bold text-[#16A34A]">
                        {item.estimatedWeightKg} kg
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={500}
                      value={item.estimatedWeightKg}
                      onChange={(e) =>
                        updateItem(item.id, { estimatedWeightKg: Number(e.target.value) })
                      }
                      className="w-full accent-[#16A34A]"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Exact Estimate (1–500 kg)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={item.estimatedWeightKg}
                          onChange={(e) =>
                            updateItem(item.id, {
                              estimatedWeightKg: Math.min(500, Math.max(1, Number(e.target.value) || 1)),
                            })
                          }
                          className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Material Condition</label>
                        <select
                          value={item.condition}
                          onChange={(e) =>
                            updateItem(item.id, {
                              condition: e.target.value as ScrapItem['condition'],
                            })
                          }
                          className="w-full px-3 py-2 rounded-[12px] border border-[#E2E8F0] bg-white text-sm"
                        >
                          <option value="Clean & Sorted">Clean &amp; Sorted</option>
                          <option value="Mixed / Unsorted">Mixed / Unsorted</option>
                          <option value="Heavy / Industrial">Heavy / Industrial</option>
                          <option value="Damaged / Old">Damaged / Old</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Drag and Drop Upload */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-[16px] p-6 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[#16A34A] bg-[#DCFCE7]/40'
                    : 'border-[#E2E8F0] bg-[#F8FAF9]'
                }`}
              >
                <Upload className="w-7 h-7 text-[#16A34A] mx-auto mb-1.5" />
                <p className="text-sm font-semibold text-[#111827]">
                  Drag &amp; drop scrap images or click to upload
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                />
              </div>

              {photos.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {photos.map((src, i) => (
                    <div
                      key={`${src.slice(0, 15)}-${i}`}
                      className="relative rounded-[10px] overflow-hidden border border-[#E2E8F0] aspect-square"
                    >
                      <img src={src} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((p) => p.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Additional Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional details about packaging, floor access, or mixed items..."
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 3 — Location */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-[20px] font-bold text-[#111827]">Step 3 — Pickup Location</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Pickup Address *</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#16A34A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      placeholder="House / Flat, Street, Locality"
                      className="w-full pl-9 pr-3 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">PIN Code *</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="800020"
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Landmark</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near Metro / Temple / Park"
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Preferred Collection Date</label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Map Location Selector (Click map to pin pickup point)
                </label>
                <div className="scravix-map-container h-52 rounded-[12px] overflow-hidden border border-[#E2E8F0]">
                  <div ref={mapRef} className="w-full h-full" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Special Instructions</label>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="e.g. Call on arrival, parking near gate 2"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 4 — Review */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-[20px] font-bold text-[#111827]">Step 4 — Review &amp; Submit</h2>

              <div className="bg-[#F8FAF9] border border-[#E2E8F0] rounded-[16px] p-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
                  <span className="text-[#64748B]">Pickup Address</span>
                  <span className="font-semibold text-[#111827]">
                    {pickupAddress} ({pincode})
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#E2E8F0] pb-2">
                  <span className="text-[#64748B]">Total Estimated Weight</span>
                  <span className="font-bold text-[#111827]">{totalWeightKg} kg</span>
                </div>
                <div>
                  <span className="text-[#64748B] block mb-1.5">Materials</span>
                  {items.map((i) => (
                    <div key={i.id} className="flex justify-between text-xs py-0.5">
                      <span>
                        {i.materialName} ({i.subcategory}) — {i.condition}
                      </span>
                      <span className="font-semibold">{i.estimatedWeightKg} kg</span>
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="accent-[#16A34A] w-4 h-4 mt-0.5"
                />
                <span>
                  I confirm that the scrap details are accurate and understand final payment depends on verified weight and inspection.
                </span>
              </label>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold cursor-pointer"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold cursor-pointer"
              >
                Submit Scrap Request <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Summary Panel */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4 lg:sticky lg:top-24">
          <h3 className="font-bold text-[18px] text-[#111827]">Request Summary</h3>
          <div className="space-y-2 text-xs">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-[#64748B]">
                  {item.materialName} ({item.estimatedWeightKg} kg)
                </span>
                <span className="font-semibold">
                  ~₹
                  {Math.round(
                    (materials.find((m) => m.id === item.materialId)?.indicativeRatePerKg ?? 15) *
                      item.estimatedWeightKg
                  )}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-baseline">
            <span className="text-sm text-[#64748B]">Total Weight</span>
            <span className="font-bold text-base text-[#111827]">{totalWeightKg} kg</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-[#64748B]">Sample Ref. Value</span>
            <span className="text-xl font-extrabold text-[#14532D]">
              ~₹{estimatedReferenceValue}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
