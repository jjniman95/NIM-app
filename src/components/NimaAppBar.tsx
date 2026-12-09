import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface NimaAppBarProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  actions?: React.ReactNode;
}

export const NimaAppBar: React.FC<NimaAppBarProps> = ({
  title,
  subtitle,
  showBack = true,
  onBack,
  actions,
}) => {
  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between px-3 bg-[#0F172A] text-white border-b border-white/5"
      style={{ minHeight: subtitle ? 72 : 60 }}
    >
      <div className="flex items-center gap-2 min-w-0">
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="p-2 rounded-full hover:bg-white/10 active:bg-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        <div className={`min-w-0 ${showBack ? '' : 'pl-2'}`}>
          <h1 className="text-[22px] font-extrabold leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13px] text-white/70 leading-tight mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center shrink-0">{actions}</div>}
    </header>
  );
};
