import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  Send,
  Truck,
  IndianRupee,
  Boxes,
  Wallet,
  Users,
  Star,
  Store,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  MapPin,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

interface DealerPortalLayoutProps {
  children: React.ReactNode;
}

export const DealerPortalLayout: React.FC<DealerPortalLayoutProps> = ({ children }) => {
  const { buyers } = useMarketplace();
  const dealer = buyers[0];
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');

  const sidebarItems = [
    { label: 'Dashboard', to: '/dealer', icon: LayoutDashboard, exact: true },
    { label: 'Incoming Requests', to: '/dealer/requests', icon: Inbox },
    { label: 'My Offers', to: '/dealer/offers', icon: Send },
    { label: 'Pickups', to: '/dealer/pickups', icon: Truck },
    { label: 'Price Management', to: '/dealer/pricing', icon: IndianRupee },
    { label: 'Inventory', to: '/dealer/inventory', icon: Boxes },
    { label: 'Earnings', to: '/dealer/earnings', icon: Wallet },
    { label: 'Customers', to: '/dealer/customers', icon: Users },
    { label: 'Reviews', to: '/dealer/reviews', icon: Star },
    { label: 'Business Profile', to: '/dealer/profile', icon: Store },
    { label: 'Settings', to: '/dealer/settings', icon: Settings },
  ];

  return (
    <div className="scravix-container py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar */}
        <aside
          className={`bg-white border border-[#E2E8F0] rounded-[16px] p-3 shrink-0 transition-all duration-200 w-full ${
            collapsed ? 'lg:w-[76px]' : 'lg:w-[250px]'
          }`}
        >
          <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-[#E2E8F0]">
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#111827] truncate">{dealer.businessName}</p>
                <p className="text-[11px] text-[#16A34A] font-medium">
                  {dealer.buyerType} • {dealer.verificationStatus}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-[10px] hover:bg-[#F8FAF9] text-[#64748B] hidden lg:inline-flex cursor-pointer"
              aria-label="Toggle dealer sidebar"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  title={item.label}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#16A34A] text-white font-semibold'
                      : 'text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#111827]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs font-semibold text-[#111827]">
                <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                {dealer.locality} ({dealer.serviceRadiusKm} km)
              </span>
              <div className="relative flex-1 max-w-xs hidden sm:block">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search requests, offers..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAF9] text-xs focus:outline-none focus:border-[#16A34A]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/dealer/pricing"
                className="px-3.5 py-2 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-xs font-semibold text-[#111827]"
              >
                Update Scrap Rates
              </Link>
              <Link
                to="/dealer/requests"
                className="px-4 py-2 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-semibold"
              >
                View New Requests
              </Link>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
