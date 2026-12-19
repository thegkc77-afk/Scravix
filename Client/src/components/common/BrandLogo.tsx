import React from 'react';
import { Recycle } from 'lucide-react';

interface BrandLogoProps {
  darkText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ darkText = true }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-9 h-9 rounded-[8px] bg-[#174D39] flex items-center justify-center text-[#C8E876] shadow-xs">
        <Recycle className="w-5 h-5 stroke-[2.2]" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-bold text-lg tracking-tight font-heading ${
            darkText ? 'text-[#15231B]' : 'text-white'
          }`}
        >
          Scravix
        </span>
        <span
          className={`text-[10px] font-medium tracking-wide uppercase ${
            darkText ? 'text-[#647067]' : 'text-white/70'
          }`}
        >
          Scrap Marketplace
        </span>
      </div>
    </div>
  );
};
