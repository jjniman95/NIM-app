import React from 'react';

interface SystemMessageCardProps {
  text: string;
}

export const SystemMessageCard: React.FC<SystemMessageCardProps> = ({
  text,
}) => {
  return (
    <div className="flex justify-center my-2">
      <div className="px-3.5 py-2 rounded-[18px] bg-[#7B4DFF]/12 border border-[#7B4DFF]/22 text-center">
        <span className="text-xs font-bold text-white/75">{text}</span>
      </div>
    </div>
  );
};
