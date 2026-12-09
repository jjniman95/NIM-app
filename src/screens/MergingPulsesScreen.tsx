import React, { useEffect, useState } from 'react';
import { Sparkles, User } from 'lucide-react';
import { pulseService } from '../services/pulseService';

interface MergingPulsesScreenProps {
  conversationId: string;
  otherPulseName: string;
  onMerged: (conversationId: string, otherPulseName: string) => void;
}

export const MergingPulsesScreen: React.FC<MergingPulsesScreenProps> = ({
  conversationId,
  otherPulseName,
  onMerged,
}) => {
  const [merged, setMerged] = useState(false);

  useEffect(() => {
    let active = true;
    let navTimer: number | undefined;

    const mergeTimer = window.setTimeout(() => {
      if (!active) return;
      setMerged(true);
      pulseService.activateMerge(conversationId);

      navTimer = window.setTimeout(() => {
        if (!active) return;
        onMerged(conversationId, otherPulseName);
      }, 1000);
    }, 2000);

    return () => {
      active = false;
      window.clearTimeout(mergeTimer);
      if (navTimer !== undefined) window.clearTimeout(navTimer);
    };
  }, [conversationId, otherPulseName, onMerged]);

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex items-center justify-center p-7">
      <div className="flex flex-col items-center text-center max-w-sm">
        {/* Merge animation */}
        <div className="relative w-[230px] h-[160px] flex items-center justify-center">
          <div
            className="rounded-full border-2 border-[#7B4DFF]/35 transition-all duration-700 animate-pulse"
            style={{
              width: merged ? 130 : 180,
              height: merged ? 130 : 180,
            }}
          />

          <div
            className="absolute w-[58px] h-[58px] rounded-full bg-[#A855F7] flex items-center justify-center transition-all duration-700 ease-in-out"
            style={{
              left: merged ? 88 : 34,
              boxShadow: merged
                ? '0 0 12px rgba(168, 85, 247, 0.2)'
                : '0 0 26px rgba(168, 85, 247, 0.55)',
            }}
          >
            <User className="w-6 h-6 text-white" />
          </div>

          <div
            className="absolute w-[58px] h-[58px] rounded-full bg-[#A855F7] flex items-center justify-center transition-all duration-700 ease-in-out"
            style={{
              right: merged ? 88 : 34,
              boxShadow: merged
                ? '0 0 12px rgba(168, 85, 247, 0.2)'
                : '0 0 26px rgba(168, 85, 247, 0.55)',
            }}
          >
            <User className="w-6 h-6 text-white" />
          </div>

          <div
            className="absolute w-[74px] h-[74px] rounded-full bg-[#7B4DFF] flex items-center justify-center transition-opacity duration-500"
            style={{
              opacity: merged ? 1 : 0,
              boxShadow: '0 0 30px rgba(123, 77, 255, 0.65)',
            }}
          >
            <Sparkles className="w-9 h-9 text-white" />
          </div>
        </div>

        <h1 className="mt-8 text-[34px] font-black text-white">
          {merged ? 'Pulses Merged' : 'Merging Pulses...'}
        </h1>

        <p className="mt-2.5 text-base text-white/70 leading-relaxed">
          {merged
            ? `Conversation with ${otherPulseName} is active.`
            : 'Creating a nearby-only temporary merge.'}
        </p>

        <p className="mt-7 text-[13px] text-white/40">
          Merge expires after 10 minutes of inactivity.
        </p>
      </div>
    </div>
  );
};
