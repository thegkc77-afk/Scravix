import React, { useState } from 'react';
import { Download, Plus, CheckCircle2, Info } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { DealerPortalLayout } from '../components/layout/DealerPortalLayout';

/* 6. INVENTORY */
export const DealerInventoryPage: React.FC = () => {
  const { transactions } = useMarketplace();
  const [manualItems, setManualItems] = useState<
    { id: string; material: string; weightKg: number; status: 'In Stock' | 'Dispatched' }[]
  >([]);
  const [matInput, setMatInput] = useState('Iron');
  const [weightInput, setWeightInput] = useState(50);

  const combined = [
    ...transactions.map((t) => ({
      id: t.id,
      material: t.materialSummary,
      weightKg: t.weightKg,
      status: 'In Stock' as const,
    })),
    ...manualItems,
  ];

  return (
    <DealerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <h1 className="text-2xl font-bold text-[#111827]">Inventory</h1>

        <div className="flex flex-wrap gap-2 items-end bg-[#F8FAF9] border border-[#E2E8F0] p-4 rounded-[12px]">
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Material</label>
            <input
              type="text"
              value={matInput}
              onChange={(e) => setMatInput(e.target.value)}
              className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] bg-white text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Weight (kg)</label>
            <input
              type="number"
              value={weightInput}
              onChange={(e) => setWeightInput(Number(e.target.value))}
              className="w-28 px-3 py-2 rounded-[10px] border border-[#E2E8F0] bg-white text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              setManualItems((prev) => [
                { id: `INV-${prev.length + 1}`, material: matInput, weightKg: weightInput, status: 'In Stock' },
                ...prev,
              ])
            }
            className="px-4 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Log Collection
          </button>
        </div>

        {combined.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase">
                  <th className="py-2.5">Record ID</th>
                  <th className="py-2.5">Material</th>
                  <th className="py-2.5">Weight</th>
                  <th className="py-2.5">Stock Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {combined.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 font-bold">{item.id}</td>
                    <td className="py-3">{item.material}</td>
                    <td className="py-3 font-semibold">{item.weightKg} kg</td>
                    <td className="py-3">
                      <span className="px-2.5 py-0.5 rounded-[8px] bg-[#DCFCE7] text-[#14532D] font-semibold">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#64748B] py-4">
            No stock recorded yet. Completed pickups or logged collections will appear here.
          </p>
        )}
      </div>
    </DealerPortalLayout>
  );
};

/* 7. EARNINGS */
export const DealerEarningsPage: React.FC = () => {
  const { transactions } = useMarketplace();
  const totalSpend = transactions.reduce((s, t) => s + t.amount, 0);

  const handleDownloadCsv = () => {
    const csv = [
      'ID,Date,Materials,WeightKg,Amount',
      ...transactions.map((t) => `${t.id},${t.date},"${t.materialSummary}",${t.weightKg},${t.amount}`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scravix-dealer-transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DealerPortalLayout>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5">
            <span className="text-xs text-[#64748B]">Session Purchase Volume</span>
            <p className="text-2xl font-extrabold text-[#14532D] mt-1">₹{totalSpend}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5">
            <span className="text-xs text-[#64748B]">Pickup Expenses</span>
            <p className="text-2xl font-extrabold text-[#111827] mt-1">₹0</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#64748B]">Export Report</span>
              <p className="text-sm font-bold text-[#111827] mt-1">CSV Statement</p>
            </div>
            <button
              type="button"
              disabled={transactions.length === 0}
              onClick={handleDownloadCsv}
              className="px-3.5 py-2 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-3">
          <h2 className="font-bold text-lg text-[#111827]">Transaction History</h2>
          {transactions.length > 0 ? (
            transactions.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-[12px] bg-[#F8FAF9] border border-[#E2E8F0] flex justify-between text-xs"
              >
                <span>{t.id} • {t.materialSummary} ({t.weightKg} kg)</span>
                <span className="font-bold text-[#14532D]">₹{t.amount}</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-[#64748B]">No completed transactions in this session yet.</p>
          )}
        </div>
      </div>
    </DealerPortalLayout>
  );
};

/* 8. CUSTOMERS & 9. REVIEWS (Honest empty states) */
export const DealerCustomersPage: React.FC = () => (
  <DealerPortalLayout>
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-10 text-center space-y-2">
      <Info className="w-7 h-7 text-[#16A34A] mx-auto" />
      <h1 className="text-xl font-bold text-[#111827]">Customers</h1>
      <p className="text-sm text-[#64748B]">
        Customer records appear automatically once you complete pickups on Scravix.
      </p>
    </div>
  </DealerPortalLayout>
);

export const DealerReviewsPage: React.FC = () => (
  <DealerPortalLayout>
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-10 text-center space-y-2">
      <Info className="w-7 h-7 text-[#16A34A] mx-auto" />
      <h1 className="text-xl font-bold text-[#111827]">Customer Reviews</h1>
      <p className="text-sm text-[#64748B]">
        No reviews yet. Verified customer ratings appear after completed transactions.
      </p>
    </div>
  </DealerPortalLayout>
);

/* 10. BUSINESS PROFILE */
export const DealerBusinessProfilePage: React.FC = () => {
  const { buyers, materials } = useMarketplace();
  const dealer = buyers[0];
  const [saved, setSaved] = useState(false);

  return (
    <DealerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#111827]">Business Profile</h1>
          <span className="px-3 py-1 rounded-[10px] bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
            {dealer.verificationStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Business Name</label>
            <input
              type="text"
              defaultValue={dealer.businessName}
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Service Area</label>
            <input
              type="text"
              defaultValue={`${dealer.locality}, ${dealer.city} (${dealer.serviceRadiusKm} km)`}
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Capacity Range</label>
            <input
              type="text"
              defaultValue={`${dealer.minQtyKg} kg – ${dealer.maxQtyKg} kg`}
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">Verification Document</label>
            <input
              type="text"
              defaultValue="Trade License / Udyam (Uploaded at onboarding)"
              className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0]"
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#64748B] mb-2">Accepted Categories</p>
          <div className="flex flex-wrap gap-1.5">
            {materials.map((m) => (
              <span
                key={m.id}
                className={`px-3 py-1 rounded-[10px] text-xs font-semibold border ${
                  dealer.acceptedMaterials.includes(m.id)
                    ? 'bg-[#16A34A] text-white border-[#16A34A]'
                    : 'bg-[#F8FAF9] text-[#64748B] border-[#E2E8F0]'
                }`}
              >
                {m.name}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSaved(true)}
          className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" /> {saved ? 'Profile Saved (Demo)' : 'Save Profile'}
        </button>
      </div>
    </DealerPortalLayout>
  );
};

/* 11. SETTINGS */
export const DealerSettingsPage: React.FC = () => {
  const [saved, setSaved] = useState(false);
  return (
    <DealerPortalLayout>
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 space-y-4">
        <h1 className="text-2xl font-bold text-[#111827]">Dealer Settings</h1>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input type="checkbox" defaultChecked className="accent-[#16A34A] w-4 h-4" />
          <span>Notify me immediately for new scrap requests in my service radius</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input type="checkbox" defaultChecked className="accent-[#16A34A] w-4 h-4" />
          <span>Enable doorstep pickup availability</span>
        </label>
        <button
          type="button"
          onClick={() => setSaved(true)}
          className="px-5 py-2.5 rounded-[12px] bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
        >
          {saved ? 'Settings Saved (Demo)' : 'Save Settings'}
        </button>
      </div>
    </DealerPortalLayout>
  );
};
