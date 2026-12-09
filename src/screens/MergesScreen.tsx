import React, { useEffect, useState } from 'react';
import { ChevronRight, Sparkles, Timer } from 'lucide-react';
import type { PulseConversation } from '../models/conversation';
import { formatTimerText, MERGE_DURATION_MS } from '../services/mergeService';
import { pulseService } from '../services/pulseService';

interface MergesScreenProps {
  onOpenConversation: (conversationId: string, pulseName: string) => void;
}

export const MergesScreen: React.FC<MergesScreenProps> = ({
  onOpenConversation,
}) => {
  const [userId, setUserId] = useState(() =>
    pulseService.getOrCreateLocalUserId(),
  );
  const [merges, setMerges] = useState<PulseConversation[]>(() =>
    pulseService.getActiveMerges(userId),
  );
  const [, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => {
      const id = pulseService.getOrCreateLocalUserId();
      setUserId(id);
      setMerges(pulseService.getActiveMerges(id));
    };

    refresh();
    const unsub = pulseService.subscribe(refresh);
    const interval = window.setInterval(() => {
      setTick((t) => t + 1);
      refresh();
    }, 1000);

    return () => {
      unsub();
      window.clearInterval(interval);
    };
  }, []);

  const otherPulseName = (conv: PulseConversation) => {
    for (const [k, v] of Object.entries(conv.participantNames)) {
      if (k !== userId) return v;
    }
    return 'Pulse';
  };

  const remainingMs = (conv: PulseConversation) => {
    if (!conv.expiresAt) return MERGE_DURATION_MS;
    return Math.max(0, conv.expiresAt - Date.now());
  };

  if (merges.length === 0) {
    return (
      <div className="flex-1 bg-[#0F172A] text-white flex items-center justify-center p-7">
        <div className="flex flex-col items-center text-center max-w-xs">
          <div className="w-[76px] h-[76px] rounded-full bg-[#7B4DFF]/15 flex items-center justify-center">
            <Sparkles className="w-9 h-9 text-[#7B4DFF]" />
          </div>
          <h2 className="mt-[18px] text-[23px] font-black text-white">
            No active merges
          </h2>
          <p className="mt-2 text-sm text-white/70 leading-relaxed">
            Accepted Hi requests will appear here until the merge expires.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#0F172A] text-white overflow-y-auto">
      <div className="w-full max-w-md mx-auto p-4 space-y-3.5">
        {merges.map((conv) => {
          const otherName = otherPulseName(conv);
          const rem = remainingMs(conv);
          const warning = rem <= 120 * 1000;
          const timerColor = warning ? '#F97316' : '#7B4DFF';
          const initial =
            otherName.trim().length > 0 ? otherName.trim()[0].toUpperCase() : 'P';

          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => onOpenConversation(conv.id, otherName)}
              className="w-full bg-[#1E293B] rounded-[24px] border border-white/5 p-4 flex items-center gap-3.5 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <div className="w-14 h-14 rounded-full bg-[#7B4DFF] flex items-center justify-center text-white text-xl font-black shrink-0">
                {initial}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[17px] font-black text-white truncate">
                  {otherName}
                </div>
                <div className="mt-1 text-sm text-white/70 truncate">
                  {conv.lastMessage || 'Merge is active.'}
                </div>
                <div
                  className="mt-2 flex items-center gap-1.5 text-xs font-extrabold"
                  style={{ color: timerColor }}
                >
                  <Timer className="w-4 h-4" />
                  <span>{formatTimerText(rem)} remaining</span>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-white/70 shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
