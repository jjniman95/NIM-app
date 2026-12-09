import React from 'react';
import { Link2 } from 'lucide-react';

interface SocialSharedCardProps {
  sharerName: string;
  socials: Record<string, unknown>;
}

export const SocialSharedCard: React.FC<SocialSharedCardProps> = ({
  sharerName,
  socials,
}) => {
  return (
    <div className="flex justify-center my-2">
      <div className="w-full max-w-[340px] bg-[#1E293B] rounded-[22px] border border-[#7B4DFF]/25 p-[18px] text-white">
        <h3 className="text-[20px] font-black">🌐 Connect Beyond NIMA</h3>
        <p className="mt-2.5 text-sm font-bold text-white/90">
          {sharerName} shared:
        </p>
        <div className="mt-3.5 space-y-2.5">
          {Object.entries(socials).map(([key, value]) => (
            <div key={key} className="flex items-start gap-2.5">
              <Link2 className="w-[18px] h-[18px] text-[#7B4DFF] shrink-0 mt-0.5" />
              <div className="min-w-0 text-sm">
                <div className="font-extrabold capitalize">{key}</div>
                <div className="text-white/80 break-all">{String(value)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
