import React from 'react';
import { Recycle } from 'lucide-react';

interface BrandLogoProps {
  darkText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ darkText = true }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-10 h-10 rounded-[12px] bg-[#16A34A] flex items-center justify-center text-white shadow-xs">
        <Recycle className="w-5 h-5 stroke-[2.1]" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-bold text-xl tracking-tight ${
            darkText ? 'text-[#111827]' : 'text-white'
          }`}
        >
          Scravix
        </span>
        <span
          className={`text-[11px] font-medium tracking-wide ${
            darkText ? 'text-[#64748B]' : 'text-white/75'
          }`}
        >
          Scrap Marketplace
        </span>
      </div>
    </div>
  );
};
