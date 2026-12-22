import React from 'react';
import { Scale, Users, Store, CheckSquare } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const SustainabilitySection: React.FC = () => {
  const { orders, transactions, buyers } = useMarketplace();

  const totalCollectedKg = transactions.reduce((sum, t) => sum + t.weightKg, 0);
  const completedCount = transactions.length;
  const sessionCustomers = orders.length > 0 ? 1 : 0;

  const metrics = [
    {
      label: 'Total Scrap Collected (Session)',
      value: `${totalCollectedKg} kg`,
      note: 'Updates as orders complete',
      icon: Scale,
    },
    {
      label: 'Customers Served (Session)',
      value: `${sessionCustomers}`,
      note: 'Pre-launch prototype counter',
      icon: Users,
    },
    {
      label: 'Sample Dealer Profiles',
      value: `${buyers.length}`,
      note: 'Illustrative local partners',
      icon: Store,
    },
    {
      label: 'Completed Transactions',
      value: `${completedCount}`,
      note: 'Live session settlements',
      icon: CheckSquare,
    },
  ];

  return (
    <section className="py-16 bg-[#DCFCE7]/40 border-y border-[#E2E8F0]">
      <div className="scravix-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-[36px] sm:text-[42px] font-bold text-[#111827] leading-[1.15]">
              Every Kilogram Makes a Difference
            </h2>
            <p className="text-[16px] text-[#64748B] leading-relaxed max-w-2xl">
              Together, we can reduce waste, encourage responsible recycling and build a cleaner, more sustainable future.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {metrics.map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.label}
                    className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#64748B]">{m.label}</span>
                      <Icon className="w-4 h-4 text-[#16A34A]" />
                    </div>
                    <p className="text-3xl font-extrabold text-[#14532D]">{m.value}</p>
                    <p className="text-[11px] text-[#64748B]">{m.note}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[16px] overflow-hidden border border-[#E2E8F0] bg-white aspect-[4/3.5]">
              <img
                src="/images/hero-scrap.jpg"
                alt="Organised recyclable materials ready for responsible recovery"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
