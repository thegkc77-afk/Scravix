import React from 'react';
import { Info } from 'lucide-react';

export const DemoNoticeBar: React.FC = () => {
  return (
    <div className="bg-[#14532D] text-white/95 text-xs py-2 px-4 text-center">
      <div className="scravix-container flex items-center justify-center gap-2">
        <Info className="w-3.5 h-3.5 text-[#DCFCE7] shrink-0" />
        <span>
          <strong>Interactive Prototype:</strong> Illustrative sample profiles and reference ranges shown for demonstration. No fabricated reviews, live market quotes, or real payments.
        </span>
      </div>
    </div>
  );
};
