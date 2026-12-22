import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MapPin,
  ChevronDown,
  Menu,
  X,
  User,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { DEMO_CITIES } from '../../data/mockData';
import { useMarketplace } from '../../context/MarketplaceContext';
import { BrandLogo } from '../common/BrandLogo';

export const Navbar: React.FC = () => {
  const { selectedCity, setSelectedCity, currentUser, logout, loginAsRole } = useMarketplace();
  const [locationOpen, setLocationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Scrap Rates', to: '/rates' },
    { label: 'Find Dealers', to: '/buyers' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'About Us', to: '/about' },
  ];

  const handleNavClick = (to: string) => {
    setMobileMenuOpen(false);
    if (to.startsWith('/#')) {
      const id = to.replace('/#', '');
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(to);
    }
  };

  const dashboardRoute =
    currentUser?.role === 'dealer'
      ? '/dealer'
      : currentUser?.role === 'admin'
      ? '/admin'
      : '/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
      <div className="scravix-container h-20 flex items-center justify-between gap-6">
        {/* Left: Scravix Logo & Wordmark */}
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Centre: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-2" aria-label="Main navigation">
          {navLinks.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/' && !location.hash
                : !item.to.startsWith('/#') && location.pathname.startsWith(item.to);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                className={`relative px-3.5 py-2 rounded-[12px] text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#14532D] bg-[#DCFCE7] font-semibold'
                    : 'text-[#64748B] hover:text-[#111827] hover:bg-[#F8FAF9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Location Selector + Login + Primary Sell Scrap */}
        <div className="flex items-center gap-3">
          {/* Location Selector */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setLocationOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAF9] hover:border-[#16A34A] text-xs font-semibold text-[#111827] transition-colors cursor-pointer"
              aria-label="Select location"
            >
              <MapPin className="w-4 h-4 text-[#16A34A]" />
              <span className="max-w-[130px] truncate">{selectedCity.short}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
            </button>

            {locationOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E2E8F0] rounded-[16px] shadow-lg py-2 z-50">
                <div className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Select Service Area
                </div>
                {DEMO_CITIES.map((city) => (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => {
                      setSelectedCity(city);
                      setLocationOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-[#F8FAF9] transition-colors cursor-pointer ${
                      selectedCity.name === city.name
                        ? 'text-[#14532D] font-semibold bg-[#DCFCE7]/50'
                        : 'text-[#111827]'
                    }`}
                  >
                    <span>{city.name}</span>
                    <span className="text-xs text-[#64748B]">{city.pincode}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Login / Account */}
          {currentUser ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] hover:border-[#16A34A] text-sm font-medium text-[#111827] bg-white transition-colors cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-[#DCFCE7] text-[#14532D] flex items-center justify-center text-xs font-bold">
                  {currentUser.name.charAt(0)}
                </span>
                <span className="max-w-[96px] truncate">{currentUser.name.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E2E8F0] rounded-[16px] shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#E2E8F0]">
                    <p className="text-sm font-semibold text-[#111827] truncate">{currentUser.name}</p>
                    <p className="text-xs text-[#64748B] capitalize">{currentUser.role} View</p>
                  </div>
                  <Link
                    to={dashboardRoute}
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-[#111827] hover:bg-[#F8FAF9]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#16A34A]" />
                    Dashboard
                  </Link>
                  <Link
                    to="/offers"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-[#111827] hover:bg-[#F8FAF9]"
                  >
                    <Store className="w-4 h-4 text-[#16A34A]" />
                    Compare Offers
                  </Link>
                  <div className="border-t border-[#E2E8F0] my-1.5" />
                  <div className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Switch Role
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('customer');
                      setUserMenuOpen(false);
                      navigate('/dashboard');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-1.5 text-xs text-[#111827] hover:bg-[#F8FAF9] cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#64748B]" /> Customer View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('dealer');
                      setUserMenuOpen(false);
                      navigate('/dealer');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-1.5 text-xs text-[#111827] hover:bg-[#F8FAF9] cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5 text-[#64748B]" /> Dealer View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('admin');
                      setUserMenuOpen(false);
                      navigate('/admin');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-1.5 text-xs text-[#111827] hover:bg-[#F8FAF9] cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#64748B]" /> Admin View
                  </button>
                  <div className="border-t border-[#E2E8F0] my-1.5" />
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                      navigate('/auth/login');
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-[#F8FAF9] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth/login"
              className="hidden md:inline-flex items-center px-4 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm font-semibold text-[#111827] hover:bg-[#F8FAF9] transition-colors"
            >
              Login
            </Link>
          )}

          {/* Primary Sell Scrap Button */}
          <Link
            to="/sell"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-[12px] bg-[#16A34A] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors shadow-xs"
          >
            Sell Scrap
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden p-2.5 rounded-[12px] border border-[#E2E8F0] text-[#111827]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#E2E8F0] px-4 py-4 space-y-2">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <span className="text-xs font-medium text-[#64748B] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#16A34A]" /> {selectedCity.name}
            </span>
            <select
              value={selectedCity.name}
              onChange={(e) => {
                const found = DEMO_CITIES.find((c) => c.name === e.target.value);
                if (found) setSelectedCity(found);
              }}
              className="text-xs border border-[#E2E8F0] rounded-[12px] px-2.5 py-1.5 bg-[#F8FAF9]"
            >
              {DEMO_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.short}
                </option>
              ))}
            </select>
          </div>
          {navLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item.to)}
              className="w-full text-left px-3.5 py-2.5 rounded-[12px] text-sm font-medium text-[#111827] hover:bg-[#F8FAF9]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E2E8F0] flex flex-col gap-2">
            <Link
              to={dashboardRoute}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-[12px] bg-[#DCFCE7] text-sm font-semibold text-[#14532D]"
            >
              Dashboard ({currentUser?.role ?? 'Guest'})
            </Link>
            <Link
              to="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-[12px] border border-[#E2E8F0] text-sm font-semibold text-center text-[#111827]"
            >
              Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
