import React from 'react';
import { Info } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-8 sm:p-10 text-center space-y-3">
      <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#14532D] flex items-center justify-center mx-auto">
        {icon ?? <Info className="w-6 h-6 text-[#16A34A]" />}
      </div>
      <h3 className="font-bold text-[18px] text-[#111827]">{title}</h3>
      <p className="text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
};
