import React from 'react';
import { Image as ImageIcon, Mic } from 'lucide-react';

interface PulsePlusSheetProps {
  open: boolean;
  feature: string;
  iconType: 'mic' | 'image';
  onClose: () => void;
}

export const PulsePlusSheet: React.FC<PulsePlusSheetProps> = ({
  open,
  feature,
  iconType,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#0F172A] rounded-t-[28px] p-6 pb-8 border-t border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-11 h-1.5 rounded-full bg-white/25 mx-auto mb-6" />

        <div className="flex flex-col items-center text-center">
          <div className="w-[68px] h-[68px] rounded-full bg-[#7B4DFF]/15 flex items-center justify-center mb-4">
            {iconType === 'mic' ? (
              <Mic className="w-8 h-8 text-[#7B4DFF]" />
            ) : (
              <ImageIcon className="w-8 h-8 text-[#7B4DFF]" />
            )}
          </div>

          <h2 className="text-2xl font-black text-white">Pulse Plus</h2>
          <p className="mt-2.5 text-base text-white/60">
            {feature} is coming soon.
          </p>
          <p className="mt-2.5 text-sm text-white/80">
            Unlock premium ways to communicate with nearby Pulses.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full h-12 rounded-[18px] bg-[#7B4DFF] hover:bg-[#6d3df5] text-white font-bold transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
