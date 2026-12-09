import React, { useRef, useState } from 'react';
import {
  ChevronRight,
  Globe,
  Image as ImageIcon,
  Mic,
  Plus,
  Send,
  Smile,
  UserSearch,
} from 'lucide-react';
import { PulsePlusSheet } from './PulsePlusSheet';

interface MessageInputProps {
  enabled: boolean;
  onSend: (text: string) => void;
  onTyping?: () => void;
  onAboutPulse?: () => void;
  onSocialInvolvement?: () => void;
  showSnack: (msg: string) => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  enabled,
  onSend,
  onTyping,
  onAboutPulse,
  onSocialInvolvement,
  showSnack,
}) => {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [plusSheet, setPlusSheet] = useState<{
    open: boolean;
    feature: string;
    iconType: 'mic' | 'image';
  }>({ open: false, feature: '', iconType: 'mic' });

  const lastTypingRef = useRef(0);

  const canSend = text.trim().length > 0 && enabled;

  const handleChange = (val: string) => {
    setText(val);
    if (!enabled || val.trim().length === 0) return;
    const now = Date.now();
    if (now - lastTypingRef.current >= 2000) {
      lastTypingRef.current = now;
      onTyping?.();
    }
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || sending || !enabled) return;
    setSending(true);
    onSend(trimmed);
    setText('');
    setSending(false);
  };

  return (
    <>
      <div className="sticky bottom-0 z-20 bg-[#1E293B] border-t border-white/10 px-2.5 pt-2 pb-2.5">
        <div className="max-w-md mx-auto flex items-center gap-2">
          <button
            type="button"
            disabled={!enabled}
            onClick={() => enabled && setActionsOpen(true)}
            aria-label="More actions"
            className={`w-[42px] h-[42px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
              enabled
                ? 'bg-[#7B4DFF]/15 text-[#7B4DFF] hover:bg-[#7B4DFF]/25 cursor-pointer'
                : 'bg-white/10 text-white/40 cursor-not-allowed'
            }`}
          >
            <Plus className="w-[23px] h-[23px]" />
          </button>

          <button
            type="button"
            disabled={!enabled}
            onClick={() => showSnack('Emoji picker will be added later.')}
            aria-label="Emoji picker"
            className={`w-[42px] h-[42px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
              enabled
                ? 'bg-[#7B4DFF]/15 text-[#7B4DFF] hover:bg-[#7B4DFF]/25 cursor-pointer'
                : 'bg-white/10 text-white/40 cursor-not-allowed'
            }`}
          >
            <Smile className="w-[22px] h-[22px]" />
          </button>

          <input
            type="text"
            value={text}
            disabled={!enabled}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={enabled ? 'Message...' : 'Merge expired'}
            className="flex-1 min-w-0 h-[44px] px-4 rounded-[28px] bg-white/5 text-white placeholder-white/45 outline-none text-[15px]"
          />

          <button
            type="button"
            disabled={!canSend || sending}
            onClick={handleSend}
            aria-label="Send message"
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 transition-colors ${
              canSend
                ? 'bg-[#7B4DFF] hover:bg-[#6d3df5] cursor-pointer'
                : 'bg-white/25 text-white/50 cursor-not-allowed'
            }`}
          >
            <Send className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* More Actions Bottom Sheet */}
      {actionsOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 flex items-end justify-center"
          onClick={() => setActionsOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#1E293B] rounded-t-[26px] px-[18px] pt-3 pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-1.5 rounded-full bg-white/30 mx-auto mb-3.5" />

            <ActionSheetTile
              icon={<Mic className="w-[22px] h-[22px] text-[#7B4DFF]" />}
              title="Voice Message"
              subtitle="Coming later with Pulse Plus"
              onClick={() => {
                setActionsOpen(false);
                setPlusSheet({
                  open: true,
                  feature: 'Voice Messages',
                  iconType: 'mic',
                });
              }}
            />

            <ActionSheetTile
              icon={<ImageIcon className="w-[22px] h-[22px] text-[#7B4DFF]" />}
              title="Send Image"
              subtitle="Coming later with Pulse Plus"
              onClick={() => {
                setActionsOpen(false);
                setPlusSheet({
                  open: true,
                  feature: 'Send Image',
                  iconType: 'image',
                });
              }}
            />

            <ActionSheetTile
              icon={<UserSearch className="w-[22px] h-[22px] text-[#7B4DFF]" />}
              title="About Pulse"
              subtitle="Request selected profile details"
              onClick={() => {
                setActionsOpen(false);
                onAboutPulse?.();
              }}
            />

            <ActionSheetTile
              icon={<Globe className="w-[22px] h-[22px] text-[#7B4DFF]" />}
              title="Social Involvement"
              subtitle="Request connection beyond NIMA"
              onClick={() => {
                setActionsOpen(false);
                onSocialInvolvement?.();
              }}
            />
          </div>
        </div>
      )}

      <PulsePlusSheet
        open={plusSheet.open}
        feature={plusSheet.feature}
        iconType={plusSheet.iconType}
        onClose={() => setPlusSheet((p) => ({ ...p, open: false }))}
      />
    </>
  );
};

const ActionSheetTile: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}> = ({ icon, title, subtitle, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center gap-3.5 px-1.5 py-2.5 rounded-[18px] hover:bg-white/5 text-left cursor-pointer"
  >
    <div className="w-11 h-11 rounded-full bg-[#7B4DFF]/15 flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <div className="font-black text-white text-[15px]">{title}</div>
      <div className="text-xs text-white/70">{subtitle}</div>
    </div>
    <ChevronRight className="w-5 h-5 text-white/70 shrink-0" />
  </button>
);
