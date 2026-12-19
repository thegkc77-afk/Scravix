import React from 'react';
import { Info } from 'lucide-react';

export const DemoNoticeBar: React.FC = () => {
  return (
    <div className="bg-[#174D39] text-white/90 text-xs py-1.5 px-4 text-center">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
        <Info className="w-3.5 h-3.5 text-[#C8E876] shrink-0" />
        <span>
          <strong>Demo Marketplace:</strong> Showing illustrative Patna, Bihar scrap rates and sample local buyer profiles. No real payments are processed.
        </span>
      </div>
    </div>
  );
};
