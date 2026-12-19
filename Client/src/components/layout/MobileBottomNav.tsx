import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, PlusCircle, PackageCheck, User } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { currentUser } = useMarketplace();
  const profilePath =
    currentUser?.role === 'dealer'
      ? '/dealer'
      : currentUser?.role === 'admin'
      ? '/admin'
      : '/dashboard';

  const items = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'Explore', to: '/buyers', icon: Compass },
    { label: 'Sell', to: '/sell', icon: PlusCircle, isPrimary: true },
    { label: 'Orders', to: '/orders', icon: PackageCheck },
    { label: 'Profile', to: profilePath, icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#DFE5DE] px-2 pt-2 pb-3 flex items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.to === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.to);

        if (item.isPrimary) {
          return (
            <Link
              key={item.label}
              to={item.to}
              className="flex flex-col items-center justify-center -mt-5 px-4 py-2 rounded-[12px] bg-[#174D39] text-white shadow-md"
            >
              <Icon className="w-5 h-5 text-[#C8E876]" />
              <span className="text-[11px] font-semibold mt-0.5">{item.label}</span>
            </Link>
          );
        }

        return (
          <Link
            key={item.label}
            to={item.to}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 rounded-[8px] ${
              active ? 'text-[#174D39] font-semibold' : 'text-[#5C6B62]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
