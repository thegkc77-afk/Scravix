import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Compass,
  IndianRupee,
  MessageSquareMore,
  PackageCheck,
  MessageSquare,
  Wallet,
  Bookmark,
  User,
  Settings,
  HelpCircle,
  Bell,
  Search,
  MapPin,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { DEMO_CITIES } from '../../data/mockData';

interface CustomerPortalLayoutProps {
  children: React.ReactNode;
}

export const CustomerPortalLayout: React.FC<CustomerPortalLayoutProps> = ({ children }) => {
  const { currentUser, selectedCity, setSelectedCity } = useMarketplace();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [portalSearch, setPortalSearch] = useState('');

  const sidebarItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Sell Scrap', to: '/sell', icon: PlusCircle },
    { label: 'Find Dealers', to: '/buyers', icon: Compass },
    { label: 'Scrap Rates', to: '/rates', icon: IndianRupee },
    { label: 'My Offers', to: '/offers', icon: MessageSquareMore },
    { label: 'My Orders', to: '/dashboard/orders', icon: PackageCheck },
    { label: 'Messages', to: '/dashboard/messages', icon: MessageSquare },
    { label: 'Earnings', to: '/dashboard/earnings', icon: Wallet },
    { label: 'Saved Dealers', to: '/dashboard/saved-dealers', icon: Bookmark },
    { label: 'Profile', to: '/dashboard/profile', icon: User },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings },
    { label: 'Support', to: '/dashboard/support', icon: HelpCircle },
  ];

  return (
    <div className="scravix-container py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Collapsible Left Sidebar */}
        <aside
          className={`bg-white border border-[#E2E8F0] rounded-[16px] p-3 shrink-0 transition-all duration-200 w-full ${
            collapsed ? 'lg:w-[76px]' : 'lg:w-[250px]'
          }`}
        >
          <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-[#E2E8F0]">
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#111827] truncate">
                  {currentUser?.name ?? 'Demo Seller'}
                </p>
                <p className="text-[11px] text-[#64748B]">Customer Portal</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-[10px] hover:bg-[#F8FAF9] text-[#64748B] hidden lg:inline-flex cursor-pointer"
              aria-label="Toggle sidebar"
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
              const active =
                item.to === '/dashboard'
                  ? location.pathname === '/dashboard'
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

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Portal Navigation Bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F8FAF9] border border-[#E2E8F0] text-xs">
                <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                <select
                  value={selectedCity.name}
                  onChange={(e) => {
                    const found = DEMO_CITIES.find((c) => c.name === e.target.value);
                    if (found) setSelectedCity(found);
                  }}
                  className="bg-transparent font-semibold text-[#111827] focus:outline-none"
                  aria-label="Portal location"
                >
                  {DEMO_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.short}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex-1 max-w-xs hidden sm:block">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={portalSearch}
                  onChange={(e) => setPortalSearch(e.target.value)}
                  placeholder="Search orders, offers..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAF9] text-xs focus:outline-none focus:border-[#16A34A]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/dashboard/notifications"
                className="relative p-2 rounded-[10px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-[#111827]"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#16A34A]" />
              </Link>
              <Link
                to="/dashboard/profile"
                className="w-8 h-8 rounded-full bg-[#DCFCE7] text-[#14532D] font-bold text-xs flex items-center justify-center"
                aria-label="Profile"
              >
                {(currentUser?.name ?? 'D').charAt(0)}
              </Link>
              <Link
                to="/sell"
                className="px-4 py-2 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-xs font-semibold"
              >
                Sell Scrap
              </Link>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
