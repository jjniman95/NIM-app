import React, { useEffect, useRef, useState } from 'react';
import { Hand, Radar, Sparkles } from 'lucide-react';
import type { HiRequest } from '../models/hiRequest';
import { pulseService } from '../services/pulseService';
import { HiRequestsScreen } from './HiRequestsScreen';
import { MergesScreen } from './MergesScreen';
import { NearbyScreen } from './NearbyScreen';

interface HomeScreenProps {
  onOpenMyProfile: () => void;
  onOpenAboutNima: () => void;
  onStartMerging: (conversationId: string, otherPulseName: string) => void;
  onOpenConversation: (conversationId: string, pulseName: string) => void;
  showSnack: (msg: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onOpenMyProfile,
  onOpenAboutNima,
  onStartMerging,
  onOpenConversation,
  showSnack,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hiBadge, setHiBadge] = useState(false);
  const [mergesBadge, setMergesBadge] = useState(false);
  const [incomingDialogRequest, setIncomingDialogRequest] =
    useState<HiRequest | null>(null);

  const handledRequestsRef = useRef<Set<string>>(new Set());
  const silencedSendersRef = useRef<Map<string, number>>(new Map());
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  useEffect(() => {
    const profile = pulseService.getLocalProfile();
    const id = pulseService.getOrCreateLocalUserId();
    pulseService.ensureSeeded(id, profile.nickname || 'NIMA User');

    const checkRequests = () => {
      const userId = pulseService.getOrCreateLocalUserId();
      const requests = pulseService.getHiRequests(userId);
      const now = Date.now();

      for (const req of requests) {
        const isIncoming = req.receiverId === userId && req.status === 'pending';
        const isAcceptedByOther =
          req.senderId === userId &&
          req.status === 'accepted' &&
          Boolean(req.conversationId);

        if (isIncoming) {
          if (currentIndexRef.current !== 1) {
            setHiBadge(true);
          }

          const silencedUntil = silencedSendersRef.current.get(req.senderId);
          const isSilenced =
            silencedUntil !== undefined && now < silencedUntil;
          if (silencedUntil !== undefined && now >= silencedUntil) {
            silencedSendersRef.current.delete(req.senderId);
          }

          if (!handledRequestsRef.current.has(req.id) && !isSilenced) {
            handledRequestsRef.current.add(req.id);
            setIncomingDialogRequest(req);
            break;
          }
        }

        if (
          isAcceptedByOther &&
          req.conversationId &&
          !handledRequestsRef.current.has(req.id)
        ) {
          handledRequestsRef.current.add(req.id);
          setMergesBadge(true);
          onStartMerging(req.conversationId, req.receiverNickname);
          break;
        }
      }
    };

    checkRequests();
    return pulseService.subscribe(checkRequests);
  }, [onStartMerging]);

  const handleSilent5Min = (req: HiRequest) => {
    silencedSendersRef.current.set(req.senderId, Date.now() + 5 * 60 * 1000);
    setIncomingDialogRequest(null);
  };

  const handleDecline = (req: HiRequest) => {
    pulseService.declineHi(req.id);
    setIncomingDialogRequest(null);
  };

  const handleGhostAccept = (req: HiRequest) => {
    pulseService.addHiddenPhotoPulseId(req.senderId);
    const conversationId = pulseService.acceptHi(req);
    setIncomingDialogRequest(null);
    onStartMerging(conversationId, req.senderNickname);
  };

  const handleAccept = (req: HiRequest) => {
    const conversationId = pulseService.acceptHi(req);
    setIncomingDialogRequest(null);
    onStartMerging(conversationId, req.senderNickname);
  };

  const changeTab = (idx: number) => {
    setCurrentIndex(idx);
    if (idx === 1) setHiBadge(false);
    if (idx === 2) setMergesBadge(false);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <div className="flex-1 flex flex-col min-h-0">
        {currentIndex === 0 && (
          <NearbyScreen
            onOpenMyProfile={onOpenMyProfile}
            onOpenAboutNima={onOpenAboutNima}
            showSnack={showSnack}
          />
        )}
        {currentIndex === 1 && (
          <HiRequestsScreen
            onAcceptedMerge={onStartMerging}
            showSnack={showSnack}
          />
        )}
        {currentIndex === 2 && (
          <MergesScreen onOpenConversation={onOpenConversation} />
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <nav className="sticky bottom-0 z-30 bg-[#1E293B] border-t border-white/10">
        <div className="max-w-md mx-auto grid grid-cols-3 h-[72px]">
          <NavTab
            active={currentIndex === 0}
            icon={<Radar className="w-6 h-6" />}
            label="Nearby"
            onClick={() => changeTab(0)}
          />
          <NavTab
            active={currentIndex === 1}
            icon={<Hand className="w-6 h-6" />}
            label="Hi"
            showDot={hiBadge}
            onClick={() => changeTab(1)}
          />
          <NavTab
            active={currentIndex === 2}
            icon={<Sparkles className="w-6 h-6" />}
            label="Merges"
            showDot={mergesBadge}
            onClick={() => changeTab(2)}
          />
        </div>
      </nav>

      {/* Incoming Hi Modal Dialog */}
      {incomingDialogRequest && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-5">
          <div className="w-full max-w-sm bg-[#1E293B] rounded-[24px] border border-white/10 p-6 shadow-2xl">
            <h2 className="text-xl font-black text-white">Incoming Hi 👋</h2>
            <p className="mt-2.5 text-sm text-white/80">
              {incomingDialogRequest.senderNickname} says Hi.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => handleSilent5Min(incomingDialogRequest)}
                className="px-3 py-2 rounded-full text-xs font-bold text-[#A855F7] hover:bg-white/5 cursor-pointer"
              >
                Silent 5 min
              </button>
              <button
                type="button"
                onClick={() => handleDecline(incomingDialogRequest)}
                className="px-3 py-2 rounded-full text-xs font-bold text-[#A855F7] hover:bg-white/5 cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleGhostAccept(incomingDialogRequest)}
                className="px-3 py-2 rounded-full text-xs font-bold text-[#A855F7] hover:bg-white/5 cursor-pointer"
              >
                Ghost Accept
              </button>
              <button
                type="button"
                onClick={() => handleAccept(incomingDialogRequest)}
                className="px-4 py-2 rounded-full bg-[#7B4DFF] hover:bg-[#6d3df5] text-white text-xs font-bold cursor-pointer"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const NavTab: React.FC<{
  active: boolean;
  icon: React.ReactNode;
  label: string;
  showDot?: boolean;
  onClick: () => void;
}> = ({ active, icon, label, showDot = false, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex flex-col items-center justify-center gap-1 cursor-pointer focus:outline-none"
  >
    <div
      className={`relative px-5 py-1 rounded-full transition-colors ${
        active ? 'bg-[#7B4DFF]/25 text-white' : 'text-white/60'
      }`}
    >
      {icon}
      {showDot && (
        <span
          className="absolute right-2.5 top-0.5 w-[9px] h-[9px] rounded-full bg-[#7B4DFF]"
          style={{ boxShadow: '0 0 8px rgba(123, 77, 255, 0.55)' }}
        />
      )}
    </div>
    <span
      className={`text-xs font-semibold ${
        active ? 'text-white' : 'text-white/60'
      }`}
    >
      {label}
    </span>
  </button>
);
