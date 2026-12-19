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
    { label: 'Sell Scrap', to: '/sell' },
    { label: 'Find Buyers', to: '/buyers' },
    { label: 'Scrap Rates', to: '/#rates' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'Become a Partner', to: '/#partner' },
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
    <header className="sticky top-0 z-40 bg-white border-b border-[#DFE5DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        {/* Left: Logo + Location Selector */}
        <div className="flex items-center gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setLocationOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#DFE5DE] bg-[#F7F8F3] hover:border-[#174D39]/40 text-xs font-medium text-[#15231B] transition-colors cursor-pointer"
              aria-label="Select location"
            >
              <MapPin className="w-3.5 h-3.5 text-[#174D39]" />
              <span className="max-w-[130px] truncate">{selectedCity.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#647067]" />
            </button>

            {locationOpen && (
              <div className="absolute left-0 mt-2 w-60 bg-white border border-[#DFE5DE] rounded-[12px] shadow-lg py-1.5 z-50">
                <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#647067]">
                  Select Demo Location
                </div>
                {DEMO_CITIES.map((city) => (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => {
                      setSelectedCity(city);
                      setLocationOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-[#F7F8F3] transition-colors cursor-pointer ${
                      selectedCity.name === city.name
                        ? 'text-[#174D39] font-semibold bg-[#F7F8F3]'
                        : 'text-[#15231B]'
                    }`}
                  >
                    <span>{city.name}</span>
                    <span className="text-xs text-[#647067]">{city.pincode}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : !item.to.startsWith('/#') && location.pathname.startsWith(item.to);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                className={`px-3 py-2 rounded-[8px] text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#174D39] bg-[#EFF4EC]'
                    : 'text-[#647067] hover:text-[#15231B] hover:bg-[#F7F8F3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Auth + Primary Sell CTA */}
        <div className="flex items-center gap-2.5">
          {currentUser ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 px-3 py-2 rounded-[8px] border border-[#DFE5DE] hover:border-[#174D39]/40 text-sm font-medium text-[#15231B] bg-white transition-colors cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-[#174D39] text-[#C8E876] flex items-center justify-center text-xs font-bold">
                  {currentUser.name.charAt(0)}
                </span>
                <span className="max-w-[110px] truncate">{currentUser.name.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#647067]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-[#DFE5DE] rounded-[12px] shadow-lg py-1.5 z-50">
                  <div className="px-3 py-2 border-b border-[#DFE5DE]">
                    <p className="text-sm font-semibold text-[#15231B] truncate">{currentUser.name}</p>
                    <p className="text-xs text-[#647067] capitalize">{currentUser.role} Account (Demo)</p>
                  </div>
                  <Link
                    to={dashboardRoute}
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-[#15231B] hover:bg-[#F7F8F3]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#174D39]" />
                    Go to Dashboard
                  </Link>
                  <Link
                    to="/offers"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-[#15231B] hover:bg-[#F7F8F3]"
                  >
                    <Store className="w-4 h-4 text-[#174D39]" />
                    Compare Offers
                  </Link>
                  <div className="border-t border-[#DFE5DE] my-1" />
                  <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#647067]">
                    Switch Demo Role
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('customer');
                      setUserMenuOpen(false);
                      navigate('/dashboard');
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-1.5 text-xs text-[#15231B] hover:bg-[#F7F8F3] cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#647067]" /> Customer View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('dealer');
                      setUserMenuOpen(false);
                      navigate('/dealer');
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-1.5 text-xs text-[#15231B] hover:bg-[#F7F8F3] cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5 text-[#647067]" /> Dealer View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loginAsRole('admin');
                      setUserMenuOpen(false);
                      navigate('/admin');
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-1.5 text-xs text-[#15231B] hover:bg-[#F7F8F3] cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#647067]" /> Admin View
                  </button>
                  <div className="border-t border-[#DFE5DE] my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                      navigate('/auth/login');
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-[#DC2626] hover:bg-[#F7F8F3] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth/login"
              className="hidden md:inline-flex items-center px-3.5 py-2 rounded-[8px] border border-[#DFE5DE] text-sm font-medium text-[#15231B] hover:bg-[#F7F8F3] transition-colors"
            >
              Login / Sign Up
            </Link>
          )}

          <Link
            to="/sell"
            className="inline-flex items-center justify-center px-4 py-2 rounded-[8px] bg-[#174D39] hover:bg-[#123E2E] text-white text-sm font-semibold transition-colors shadow-xs"
          >
            Sell Scrap
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden p-2 rounded-[8px] border border-[#DFE5DE] text-[#15231B]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#DFE5DE] px-4 py-4 space-y-2">
          <div className="flex items-center justify-between pb-3 border-b border-[#DFE5DE]">
            <span className="text-xs font-medium text-[#647067] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#174D39]" /> {selectedCity.name}
            </span>
            <select
              value={selectedCity.name}
              onChange={(e) => {
                const found = DEMO_CITIES.find((c) => c.name === e.target.value);
                if (found) setSelectedCity(found);
              }}
              className="text-xs border border-[#DFE5DE] rounded-[8px] px-2 py-1 bg-[#F7F8F3]"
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
              className="w-full text-left px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#15231B] hover:bg-[#F7F8F3]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#DFE5DE] flex flex-col gap-2">
            <Link
              to={dashboardRoute}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-[8px] bg-[#F7F8F3] text-sm font-medium text-[#174D39]"
            >
              Dashboard ({currentUser?.role ?? 'Guest'})
            </Link>
            <Link
              to="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-[8px] border border-[#DFE5DE] text-sm font-medium text-center text-[#15231B]"
            >
              Login / Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
