import React from 'react';
import { Globe } from 'lucide-react';

interface SocialRequestCardProps {
  requesterName: string;
  onAccept: () => void;
  onDecline: () => void;
}

export const SocialRequestCard: React.FC<SocialRequestCardProps> = ({
  requesterName,
  onAccept,
  onDecline,
}) => {
  return (
    <div className="flex justify-center my-2">
      <div className="w-full max-w-[340px] bg-[#1E293B] rounded-[22px] border border-[#7B4DFF]/25 p-[18px] flex flex-col items-center text-center">
        <div className="w-[52px] h-[52px] rounded-full bg-[#7B4DFF] flex items-center justify-center mb-3.5">
          <Globe className="w-7 h-7 text-white" />
        </div>
        <h3 className="text-[20px] font-black text-white">
          Connect Beyond NIMA
        </h3>
        <p className="mt-2.5 text-sm text-white/70 leading-relaxed">
          {requesterName} wants to connect with you beyond NIMA.
        </p>
        <div className="mt-5 w-full flex gap-3">
          <button
            type="button"
            onClick={onDecline}
            className="flex-1 h-11 rounded-full border border-white/20 text-white font-bold text-sm hover:bg-white/5 transition-colors cursor-pointer"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="flex-1 h-11 rounded-full bg-[#7B4DFF] hover:bg-[#6d3df5] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};
