import React from 'react';

interface NimaMessageBubbleProps {
  text: string;
  mine: boolean;
  time: string;
  seen?: boolean;
}

export const NimaMessageBubble: React.FC<NimaMessageBubbleProps> = ({
  text,
  mine,
  time,
  seen = false,
}) => {
  return (
    <div className={`flex mb-3 ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[280px] px-3.5 pt-2.5 pb-2 shadow-lg ${
          mine
            ? 'bg-[#7B4DFF] text-white rounded-[20px] rounded-br-[6px]'
            : 'bg-[#1E293B] text-white rounded-[20px] rounded-bl-[6px]'
        }`}
      >
        <p className="text-[15.5px] leading-[1.35] whitespace-pre-wrap break-words">
          {text}
        </p>
        <div
          className={`mt-1 flex items-center gap-1.5 text-[11px] ${
            mine ? 'justify-end text-white/70' : 'justify-start text-white/55'
          }`}
        >
          <span>{time}</span>
          {mine && seen && <span className="font-bold">Seen</span>}
        </div>
      </div>
    </div>
  );
};
