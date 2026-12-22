import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, RotateCcw, ArrowRight, Calculator } from 'lucide-react';
import { DEMO_CITIES, MATERIAL_CATEGORIES } from '../../data/mockData';
import type { MaterialId } from '../../types';

interface CalcRow {
  id: string;
  group: string;
  materialId: MaterialId;
  weightKg: number;
}

const MATERIAL_GROUPS: { id: string; label: string; materialIds: MaterialId[] }[] = [
  { id: 'paper', label: 'Paper & Cardboard', materialIds: ['newspaper', 'cardboard'] },
  { id: 'metals', label: 'Metals', materialIds: ['iron', 'steel', 'copper', 'aluminium', 'brass'] },
  { id: 'plastic_glass', label: 'Plastic & Glass', materialIds: ['plastic', 'glass'] },
  { id: 'ewaste', label: 'E-Waste & Appliances', materialIds: ['ewaste', 'appliances'] },
  { id: 'other', label: 'Other Scrap', materialIds: ['other'] },
];

export const ScrapCalculatorSection: React.FC = () => {
  const [location, setLocation] = useState(DEMO_CITIES[0].name);
  const [rows, setRows] = useState<CalcRow[]>([
    { id: 'row-1', group: 'metals', materialId: 'copper', weightKg: 25 },
  ]);

  const updateRow = (id: string, patch: Partial<CalcRow>) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const next = { ...r, ...patch };
        if (patch.group && !patch.materialId) {
          const grp = MATERIAL_GROUPS.find((g) => g.id === patch.group);
          if (grp) next.materialId = grp.materialIds[0];
        }
        return next;
      })
    );
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}`, group: 'paper', materialId: 'newspaper', weightKg: 15 },
    ]);
  };

  const removeRow = (id: string) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const resetCalculator = () => {
    setLocation(DEMO_CITIES[0].name);
    setRows([{ id: 'row-1', group: 'metals', materialId: 'copper', weightKg: 25 }]);
  };

  const summary = useMemo(() => {
    let totalWeight = 0;
    let grossValue = 0;
    const breakdown = rows.map((row) => {
      const mat = MATERIAL_CATEGORIES.find((m) => m.id === row.materialId) ?? MATERIAL_CATEGORIES[0];
      const val = Math.round(mat.indicativeRatePerKg * row.weightKg);
      totalWeight += row.weightKg;
      grossValue += val;
      return {
        id: row.id,
        name: mat.name,
        weightKg: row.weightKg,
        rate: mat.indicativeRatePerKg,
        value: val,
      };
    });
    const estimatedPickupCharge = totalWeight >= 25 || totalWeight === 0 ? 0 : 40;
    const netEarnings = Math.max(0, grossValue - estimatedPickupCharge);
    return { totalWeight, grossValue, estimatedPickupCharge, netEarnings, breakdown };
  }, [rows]);

  const primaryRow = rows[0];
  const primaryMat =
    MATERIAL_CATEGORIES.find((m) => m.id === primaryRow.materialId) ?? MATERIAL_CATEGORIES[0];

  return (
    <section id="calculator" className="py-16 bg-white border-y border-[#E2E8F0]">
      <div className="scravix-container">
        <div className="max-w-2xl mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[12px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold mb-3">
            <Calculator className="w-3.5 h-3.5" />
            <span>Interactive Value Estimator</span>
          </div>
          <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
            Calculate Your Scrap Value
          </h2>
          <p className="text-[16px] text-[#64748B] mt-2">
            Find out how much you could earn before booking your pickup.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel */}
          <div className="lg:col-span-7 bg-[#F8FAF9] border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Location
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm text-[#111827]"
                >
                  {DEMO_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.pincode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:text-right">
                <span className="block text-xs text-[#64748B]">Sample Rate (Primary Item)</span>
                <strong className="text-base font-bold text-[#14532D]">
                  ~₹{primaryMat.indicativeRatePerKg} / kg (Illustrative)
                </strong>
              </div>
            </div>

            <div className="space-y-4">
              {rows.map((row, idx) => {
                const grp = MATERIAL_GROUPS.find((g) => g.id === row.group) ?? MATERIAL_GROUPS[0];
                const groupMaterials = MATERIAL_CATEGORIES.filter((m) =>
                  grp.materialIds.includes(m.id)
                );

                return (
                  <div
                    key={row.id}
                    className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Material #{idx + 1}
                      </span>
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#111827] mb-1">
                          Scrap Category
                        </label>
                        <select
                          value={row.group}
                          onChange={(e) => updateRow(row.id, { group: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm"
                        >
                          {MATERIAL_GROUPS.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#111827] mb-1">
                          Material Type
                        </label>
                        <select
                          value={row.materialId}
                          onChange={(e) =>
                            updateRow(row.id, { materialId: e.target.value as MaterialId })
                          }
                          className="w-full px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] text-sm"
                        >
                          {groupMaterials.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} (~₹{m.indicativeRatePerKg}/kg)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#111827] mb-1">
                          Weight (kg)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={row.weightKg}
                          onChange={(e) =>
                            updateRow(row.id, {
                              weightKg: Math.min(500, Math.max(1, Number(e.target.value) || 1)),
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-white text-sm font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-[#64748B] mb-1">
                        <span>1 kg</span>
                        <span className="font-semibold text-[#111827]">{row.weightKg} kg</span>
                        <span>500 kg</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={500}
                        value={row.weightKg}
                        onChange={(e) =>
                          updateRow(row.id, { weightKg: Number(e.target.value) })
                        }
                        className="w-full accent-[#16A34A] cursor-pointer"
                        aria-label={`Quantity slider for material ${idx + 1}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] border border-[#16A34A] text-[#14532D] hover:bg-[#DCFCE7] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add another material
            </button>
          </div>

          {/* Right Panel: Financial Breakdown */}
          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5 shadow-xs">
            <div className="bg-[#DCFCE7]/50 border border-[#16A34A]/20 rounded-[16px] p-5 text-center space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#14532D]">
                Estimated Net Earnings (Illustrative)
              </span>
              <p className="text-4xl sm:text-5xl font-extrabold text-[#16A34A]">
                ₹{summary.netEarnings.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-[#64748B]">
                Total Estimated Weight: <strong>{summary.totalWeight} kg</strong>
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Material-Wise Breakdown
              </p>
              {summary.breakdown.map((b) => (
                <div key={b.id} className="flex justify-between text-xs">
                  <span className="text-[#64748B]">
                    {b.name} ({b.weightKg} kg × ~₹{b.rate}/kg)
                  </span>
                  <span className="font-semibold text-[#111827]">₹{b.value}</span>
                </div>
              ))}
              <div className="pt-2.5 border-t border-[#E2E8F0] flex justify-between text-xs">
                <span className="text-[#64748B]">Estimated Scrap Value</span>
                <span className="font-semibold text-[#111827]">₹{summary.grossValue}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#64748B]">Est. Pickup Charge (Illustrative)</span>
                <span
                  className={`font-semibold ${
                    summary.estimatedPickupCharge === 0 ? 'text-[#16A34A]' : 'text-[#F59E0B]'
                  }`}
                >
                  {summary.estimatedPickupCharge === 0
                    ? 'Free (₹0 above 25 kg)'
                    : `− ₹${summary.estimatedPickupCharge}`}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <Link
                to={`/sell?material=${primaryRow.materialId}`}
                className="w-full py-3.5 px-5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>Get Actual Dealer Offers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={resetCalculator}
                className="w-full py-2.5 px-4 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-xs font-semibold text-[#64748B] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Calculator
              </button>
            </div>

            <p className="text-[11px] text-[#64748B] leading-relaxed bg-[#F8FAF9] p-3 rounded-[12px] border border-[#E2E8F0]">
              Illustrative rates are design placeholders and not verified market prices. Final payment depends on actual weight, material quality, and the accepted dealer offer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
