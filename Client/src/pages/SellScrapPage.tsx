import React, { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Plus,
  Trash2,
  Upload,
  MapPin,
  Truck,
  Store,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { MaterialId, ScrapItem, ScrapListing } from '../types';
import { marketplaceService } from '../services/marketplaceService';

const STEPS = [
  'Material & Subcategory',
  'Quantity & Unit',
  'Photos & Condition',
  'Location & Pickup',
  'Review & Submit',
];

export const SellScrapPage: React.FC = () => {
  const { materials, selectedCity, currentUser, createListing } = useMarketplace();
  const [searchParams] = useSearchParams();
  const initialMatParam = (searchParams.get('material') as MaterialId) || 'newspaper';

  const [step, setStep] = useState(1);
  const [submittedListing, setSubmittedListing] = useState<ScrapListing | null>(null);

  // Multi-item list
  const initialMat = materials.find((m) => m.id === initialMatParam) ?? materials[0];
  const [items, setItems] = useState<ScrapItem[]>([
    {
      id: 'item-init-1',
      materialId: initialMat.id,
      materialName: initialMat.name,
      subcategory: initialMat.subcategories[0],
      estimatedWeightKg: 15,
      unit: initialMat.unit,
      condition: 'Clean & Sorted',
      notes: '',
    },
  ]);

  // Step 3: Photos & Condition
  const [photos, setPhotos] = useState<string[]>([initialMat.image]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Step 4: Location & Pickup
  const [locality, setLocality] = useState(selectedCity.short);
  const [pincode, setPincode] = useState(selectedCity.pincode);
  const [pickupMode, setPickupMode] = useState<'doorstep' | 'self_delivery'>('doorstep');
  const [preferredSlot, setPreferredSlot] = useState('Tomorrow, 10:00 AM – 1:00 PM');
  const [listingTitle, setListingTitle] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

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
            next.unit = mat.unit;
          }
        }
        return next;
      })
    );
  };

  const addAnotherItem = () => {
    const fallbackMat = materials.find((m) => !items.some((i) => i.materialId === m.id)) ?? materials[0];
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        materialId: fallbackMat.id,
        materialName: fallbackMat.name,
        subcategory: fallbackMat.subcategories[0],
        estimatedWeightKg: 10,
        unit: fallbackMat.unit,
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
      const invalid = items.some((i) => !i.estimatedWeightKg || i.estimatedWeightKg <= 0);
      if (invalid) {
        setErrorMsg('Please enter a valid quantity greater than 0 kg for each material.');
        return false;
      }
    }
    if (step === 4) {
      if (!locality.trim() || !/^\d{6}$/.test(pincode.trim())) {
        setErrorMsg('Please enter a valid locality and 6-digit Indian PIN code (e.g. 800020).');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmit = () => {
    if (!validateStep()) return;
    const autoTitle =
      listingTitle.trim() ||
      `${items.map((i) => i.materialName).slice(0, 2).join(' & ')} (${totalWeightKg} kg)`;

    const created = createListing({
      customerId: currentUser?.id ?? 'cust-1',
      customerName: currentUser?.name ?? 'Guest Seller',
      title: autoTitle,
      items,
      totalEstimatedWeightKg: totalWeightKg,
      photos: photos.length > 0 ? photos : ['/images/hero-scrap.jpg'],
      locality: locality.trim(),
      city: selectedCity.short,
      pincode: pincode.trim(),
      pickupMode,
      preferredSlot,
    });

    setSubmittedListing(created);
  };

  if (submittedListing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white border border-[#DFE5DE] rounded-[18px] p-8 text-center space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-[8px] bg-[#C8E876] text-[#15231B] text-xs font-bold">
              Listing ID: {submittedListing.id}
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#15231B]">
              Scrap Listing Published!
            </h1>
            <p className="text-sm text-[#647067] max-w-lg mx-auto">
              Nearby eligible buyers in {submittedListing.locality} ({submittedListing.pincode}) have received your request and generated competitive demo offers for comparison.
            </p>
          </div>

          <div className="bg-[#F7F8F3] border border-[#DFE5DE] rounded-[18px] p-4 text-left grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[#647067] block">Materials</span>
              <strong className="text-[#15231B]">{submittedListing.items.length} item(s)</strong>
            </div>
            <div>
              <span className="text-[#647067] block">Est. Weight</span>
              <strong className="text-[#15231B]">{submittedListing.totalEstimatedWeightKg} kg</strong>
            </div>
            <div>
              <span className="text-[#647067] block">Reference Value</span>
              <strong className="text-[#174D39]">~₹{submittedListing.referenceEstimateValue}</strong>
            </div>
            <div>
              <span className="text-[#647067] block">Collection</span>
              <strong className="text-[#15231B] capitalize">
                {submittedListing.pickupMode === 'doorstep' ? 'Doorstep Pickup' : 'Self-Delivery'}
              </strong>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={`/offers?listing=${submittedListing.id}`}
              className="w-full sm:w-auto px-6 py-3 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#C8E876]" />
              Compare Buyer Offers Now
            </Link>
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-6 py-3 rounded-[8px] border border-[#DFE5DE] bg-white hover:bg-[#F7F8F3] text-[#15231B] font-semibold text-sm"
            >
              Go to My Listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F8F3]">
      <section className="sx-band sx-band--white" style={{ paddingBottom: 24 }}>
        <div className="sx-wrap">
          <span className="sx-eyebrow">New listing</span>
          <h1 className="sx-h1" style={{ fontSize: 'clamp(28px, 5vw, 46px)' }}>
            What are you
            <br />
            <span className="sx-accent">selling today?</span>
          </h1>
          <p className="sx-lead">
            Add one or several materials and every buyer whose capacity fits your lot sends a quote.
          </p>
        </div>
      </section>

      <section className="sx-band" style={{ paddingTop: 24 }}>
        <div className="sx-wrap" style={{ maxWidth: 1000 }}>

      {/* Step Progress Indicator */}
      <div className="mb-8 bg-white border border-[#DFE5DE] rounded-[18px] p-3 sm:p-4">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <React.Fragment key={label}>
                <button
                  type="button"
                  onClick={() => num < step && setStep(num)}
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Step ${num} of ${STEPS.length}: ${label}`}
                  className={`flex items-center gap-2 shrink-0 rounded-[8px] px-1.5 lg:px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#174D39] text-white'
                      : done
                      ? 'text-[#15231B] cursor-pointer hover:bg-[#F7F8F3]'
                      : 'text-[#647067]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      active
                        ? 'bg-[#C8E876] text-[#15231B]'
                        : done
                        ? 'bg-[#174D39] text-white'
                        : 'bg-[#F7F8F3] border border-[#DFE5DE]'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : num}
                  </span>
                  <span className="hidden lg:inline whitespace-nowrap">{label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-px flex-1 min-w-2 ${done ? 'bg-[#174D39]' : 'bg-[#DFE5DE]'}`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
        <p className="lg:hidden mt-2 text-center text-[11px] font-semibold text-[#647067]">
          Step {step} of {STEPS.length} · {STEPS[step - 1]}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Form Card */}
        <div className="lg:col-span-8 bg-white border border-[#DFE5DE] rounded-[18px] p-6 space-y-6">
          {errorMsg && (
            <div className="p-3 rounded-[8px] bg-[#DC2626]/10 border border-[#DC2626]/30 text-[#DC2626] text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Material & Subcategory */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="font-heading text-[17px] font-bold text-[#15231B] leading-snug">
                  Step 1 — Select scrap material &amp; subcategory
                </h2>
                <button
                  type="button"
                  onClick={addAnotherItem}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[9px] bg-[#F7F8F3] hover:bg-[#C8E876]/40 border border-[#DFE5DE] text-xs font-semibold text-[#174D39] cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" /> Add another material
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item, idx) => {
                  const matObj = materials.find((m) => m.id === item.materialId) ?? materials[0];
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-[18px] bg-[#F7F8F3] border border-[#DFE5DE] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#647067]">
                          Material #{idx + 1}
                        </span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-xs text-[#DC2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-2">
                          <img
                            src={matObj.image}
                            alt={matObj.name}
                            className="w-full h-16 rounded-[8px] object-cover border border-[#DFE5DE]"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="block text-xs font-semibold text-[#15231B] mb-1">
                            Material Category
                          </label>
                          <select
                            value={item.materialId}
                            onChange={(e) =>
                              updateItem(item.id, { materialId: e.target.value as MaterialId })
                            }
                            className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                          >
                            {materials.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} ({m.hindiName}) — ~₹{m.indicativeRatePerKg}/kg
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-5">
                          <label className="block text-xs font-semibold text-[#15231B] mb-1">
                            Subcategory
                          </label>
                          <select
                            value={item.subcategory}
                            onChange={(e) => updateItem(item.id, { subcategory: e.target.value })}
                            className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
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

          {/* STEP 2: Quantity & Unit */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-heading text-lg font-bold text-[#15231B]">
                Step 2 — Enter Estimated Quantity
              </h2>
              <p className="text-xs text-[#647067]">
                Final weight is verified on a digital scale at collection. Enter your closest estimate.
              </p>

              <div className="space-y-4">
                {items.map((item) => {
                  const matObj = materials.find((m) => m.id === item.materialId) ?? materials[0];
                  const itemRefVal = Math.round(matObj.indicativeRatePerKg * item.estimatedWeightKg);
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-[18px] bg-[#F7F8F3] border border-[#DFE5DE] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#15231B]">{item.materialName}</p>
                        <p className="text-xs text-[#647067]">{item.subcategory}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-28">
                          <label className="block text-[11px] font-semibold text-[#647067] mb-1">
                            Quantity
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={10000}
                            value={item.estimatedWeightKg}
                            onChange={(e) =>
                              updateItem(item.id, {
                                estimatedWeightKg: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm font-semibold"
                          />
                        </div>
                        <div className="w-24">
                          <label className="block text-[11px] font-semibold text-[#647067] mb-1">
                            Unit
                          </label>
                          <select
                            value={item.unit}
                            onChange={(e) =>
                              updateItem(item.id, { unit: e.target.value as 'kg' | 'piece' })
                            }
                            className="w-full px-2.5 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                          >
                            <option value="kg">kg</option>
                            <option value="piece">piece</option>
                          </select>
                        </div>
                        <div className="text-right min-w-[90px]">
                          <span className="block text-[11px] text-[#647067]">Ref. Value</span>
                          <strong className="text-sm text-[#174D39]">~₹{itemRefVal}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Photos & Condition */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-heading text-lg font-bold text-[#15231B]">
                Step 3 — Upload Scrap Photographs &amp; Condition
              </h2>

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
                className={`border-2 border-dashed rounded-[18px] p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[#174D39] bg-[#C8E876]/15'
                    : 'border-[#DFE5DE] bg-[#F7F8F3] hover:border-[#174D39]/50'
                }`}
              >
                <Upload className="w-8 h-8 text-[#174D39] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#15231B]">
                  Drag &amp; drop scrap photos here, or click to browse
                </p>
                <p className="text-xs text-[#647067] mt-1">
                  Up to 6 photos (JPG, PNG). Clear photos help buyers send accurate offers.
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
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {photos.map((src, i) => (
                    <div
                      key={`${src.slice(0, 20)}-${i}`}
                      className="relative group rounded-[8px] overflow-hidden border border-[#DFE5DE] aspect-square"
                    >
                      <img src={src} alt={`Scrap preview ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 p-1 rounded-full bg-black/65 text-white hover:bg-[#DC2626] cursor-pointer"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 pt-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-[18px] bg-[#F7F8F3] border border-[#DFE5DE] grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-[#15231B] mb-1">
                        Condition for {item.materialName}
                      </label>
                      <select
                        value={item.condition}
                        onChange={(e) =>
                          updateItem(item.id, {
                            condition: e.target.value as ScrapItem['condition'],
                          })
                        }
                        className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                      >
                        <option value="Clean & Sorted">Clean &amp; Sorted</option>
                        <option value="Mixed / Unsorted">Mixed / Unsorted</option>
                        <option value="Heavy / Industrial">Heavy / Industrial</option>
                        <option value="Damaged / Old">Damaged / Old</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#15231B] mb-1">
                        Notes (Optional)
                      </label>
                      <input
                        type="text"
                        value={item.notes ?? ''}
                        onChange={(e) => updateItem(item.id, { notes: e.target.value })}
                        placeholder="e.g. Dry bundled, 2nd floor with lift"
                        className="w-full px-3 py-2 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Location & Pickup */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-heading text-lg font-bold text-[#15231B]">
                Step 4 — Location &amp; Collection Preference
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#15231B] mb-1">
                    Locality / Area ({selectedCity.short})
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#647067] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="e.g. Kankarbagh, Boring Road"
                      className="w-full pl-9 pr-3 py-2.5 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#15231B] mb-1">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="800020"
                    className="w-full px-3 py-2.5 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15231B] mb-2">
                  Collection Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPickupMode('doorstep')}
                    className={`p-4 rounded-[18px] border text-left transition-all cursor-pointer ${
                      pickupMode === 'doorstep'
                        ? 'border-[#174D39] bg-[#F7F8F3]'
                        : 'border-[#DFE5DE] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-[#15231B]">
                      <Truck className="w-4 h-4 text-[#174D39]" />
                      Doorstep Pickup
                    </div>
                    <p className="text-xs text-[#647067] mt-1">
                      Buyer visits your address with digital scale.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPickupMode('self_delivery')}
                    className={`p-4 rounded-[18px] border text-left transition-all cursor-pointer ${
                      pickupMode === 'self_delivery'
                        ? 'border-[#174D39] bg-[#F7F8F3]'
                        : 'border-[#DFE5DE] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-[#15231B]">
                      <Store className="w-4 h-4 text-[#174D39]" />
                      Self-Delivery to Buyer Shop
                    </div>
                    <p className="text-xs text-[#647067] mt-1">
                      Drop off at buyer&apos;s shop with zero pickup charge.
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15231B] mb-1">
                  Preferred Time Slot
                </label>
                <select
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                >
                  <option>Today, 4:00 PM – 6:30 PM</option>
                  <option>Tomorrow, 10:00 AM – 1:00 PM</option>
                  <option>Tomorrow, 2:00 PM – 5:00 PM</option>
                  <option>Weekend Morning (9:00 AM – 12:00 PM)</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 5: Review & Submit */}
          {step === 5 && (
            <div className="space-y-5">
              <h2 className="font-heading text-lg font-bold text-[#15231B]">
                Step 5 — Review Listing &amp; Submit
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#15231B] mb-1">
                  Listing Title (Optional)
                </label>
                <input
                  type="text"
                  value={listingTitle}
                  onChange={(e) => setListingTitle(e.target.value)}
                  placeholder={`${items.map((i) => i.materialName).join(' & ')} (${totalWeightKg} kg)`}
                  className="w-full px-3 py-2.5 rounded-[8px] border border-[#DFE5DE] bg-white text-sm"
                />
              </div>

              <div className="bg-[#F7F8F3] border border-[#DFE5DE] rounded-[18px] p-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-[#DFE5DE] pb-2">
                  <span className="text-[#647067]">Location</span>
                  <span className="font-semibold text-[#15231B]">
                    {locality}, {selectedCity.short} ({pincode})
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#DFE5DE] pb-2">
                  <span className="text-[#647067]">Collection Mode</span>
                  <span className="font-semibold text-[#15231B]">
                    {pickupMode === 'doorstep' ? 'Doorstep Pickup' : 'Self-Delivery'} ({preferredSlot})
                  </span>
                </div>
                <div>
                  <span className="text-[#647067] block mb-2">Included Scrap Items</span>
                  <ul className="space-y-1.5">
                    {items.map((i) => (
                      <li key={i.id} className="flex justify-between text-xs">
                        <span>
                          <strong>{i.materialName}</strong> ({i.subcategory}) — {i.condition}
                        </span>
                        <span className="font-semibold">
                          {i.estimatedWeightKg} {i.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation Buttons */}
          <div className="pt-4 border-t border-[#DFE5DE] flex items-center justify-between gap-3 sticky bottom-14 z-20 bg-white -mx-6 px-6 pb-3 shadow-[0_-10px_18px_-16px_rgba(21,35,27,0.45)] sm:static sm:mx-0 sm:px-0 sm:pb-0 sm:shadow-none">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-[#DFE5DE] text-sm font-semibold text-[#15231B] disabled:opacity-40 hover:bg-[#F7F8F3] cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-sm font-semibold cursor-pointer"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-sm font-semibold cursor-pointer"
              >
                Submit Listing &amp; Get Offers <CheckCircle2 className="w-4 h-4 text-[#C8E876]" />
              </button>
            )}
          </div>
        </div>

        {/* Right Sidebar: Live Listing Summary */}
        <aside className="lg:col-span-4 bg-white border border-[#DFE5DE] rounded-[18px] p-5 space-y-4 lg:sticky lg:top-24">
          <h3 className="font-heading font-bold text-base text-[#15231B]">Listing Summary</h3>

          <div className="space-y-2.5 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-xs">
                <span className="text-[#647067]">
                  {item.materialName} ({item.estimatedWeightKg} {item.unit})
                </span>
                <span className="font-medium text-[#15231B]">
                  ~₹
                  {Math.round(
                    (materials.find((m) => m.id === item.materialId)?.indicativeRatePerKg ?? 15) *
                      item.estimatedWeightKg
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#DFE5DE] space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#647067]">Total Est. Weight</span>
              <span className="font-bold text-[#15231B]">{totalWeightKg} kg</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-[#647067]">Indicative Ref. Value</span>
              <span className="text-xl font-extrabold text-[#174D39]">
                ~₹{estimatedReferenceValue}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-[#647067] bg-[#F7F8F3] p-3 rounded-[8px] border border-[#DFE5DE] leading-relaxed">
            Reference value is based on today&apos;s local rates. Actual buyer offers may be higher or include pickup adjustments, which you can compare before accepting.
          </p>
        </aside>
      </div>
        </div>
      </section>
    </div>
  );
};
