import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Store,
  ShieldCheck,
  PackageCheck,
  Layers,
  IndianRupee,
  Receipt,
  AlertTriangle,
  Star,
  FileText,
  BarChart3,
  Bell,
  KeyRound,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Lock,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

interface AdminPortalLayoutProps {
  children: React.ReactNode;
}

export const AdminPortalLayout: React.FC<AdminPortalLayoutProps> = ({ children }) => {
  const { currentUser, loginAsRole } = useMarketplace();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  if (currentUser?.role !== 'admin') {
    return (
      <div className="scravix-container py-16 max-w-lg text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#14532D] flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#111827]">Administrator Access Required</h1>
        <p className="text-sm text-[#64748B]">
          Role-based access control restricts the Admin Portal to Administrator accounts. Switch to the prototype Admin role to inspect this portal.
        </p>
        <button
          type="button"
          onClick={() => loginAsRole('admin')}
          className="px-6 py-3 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold cursor-pointer"
        >
          Switch to Admin Role (Prototype)
        </button>
      </div>
    );
  }

  const sidebarItems = [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'User Management', to: '/admin/users', icon: Users },
    { label: 'Dealer Management', to: '/admin/dealers', icon: Store },
    { label: 'Verification', to: '/admin/verification', icon: ShieldCheck },
    { label: 'Order Management', to: '/admin/orders', icon: PackageCheck },
    { label: 'Scrap Categories', to: '/admin/categories', icon: Layers },
    { label: 'Price Monitoring', to: '/admin/pricing', icon: IndianRupee },
    { label: 'Transactions', to: '/admin/transactions', icon: Receipt },
    { label: 'Dispute Management', to: '/admin/disputes', icon: AlertTriangle },
    { label: 'Review Moderation', to: '/admin/reviews', icon: Star },
    { label: 'Content Management', to: '/admin/content', icon: FileText },
    { label: 'Analytics & Reports', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Notifications', to: '/admin/notifications', icon: Bell },
    { label: 'Roles & Permissions', to: '/admin/roles', icon: KeyRound },
    { label: 'Platform Settings', to: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="scravix-container py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside
          className={`bg-white border border-[#E2E8F0] rounded-[16px] p-3 shrink-0 transition-all duration-200 w-full ${
            collapsed ? 'lg:w-[76px]' : 'lg:w-[250px]'
          }`}
        >
          <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-[#E2E8F0]">
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#111827] truncate">Scravix Admin</p>
                <p className="text-[11px] text-[#16A34A] font-medium">Operations Console</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-[10px] hover:bg-[#F8FAF9] text-[#64748B] hidden lg:inline-flex cursor-pointer"
              aria-label="Toggle admin sidebar"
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
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-medium transition-colors ${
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

        <div className="flex-1 min-w-0 w-full space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-[16px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search users, dealers, orders..."
                className="w-full pl-8 pr-3 py-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAF9] text-xs focus:outline-none focus:border-[#16A34A]"
              />
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/admin/notifications"
                className="p-2 rounded-[10px] border border-[#E2E8F0] hover:bg-[#F8FAF9] text-[#111827]"
                aria-label="Admin notifications"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">
                <span>{currentUser.name}</span>
              </div>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
