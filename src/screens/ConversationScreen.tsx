import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NimaAppBar } from '../components/NimaAppBar';
import { MessageInput } from '../components/MessageInput';
import { MessageList } from '../components/MessageList';
import { AppColors } from '../constants/appColors';
import type { PulseMessage } from '../models/pulseMessage';
import {
  formatTimerText,
  MERGE_DURATION_MS,
  mergeService,
} from '../services/mergeService';
import { pulseService } from '../services/pulseService';
import { AboutPulseScreen } from './AboutPulseScreen';
import { SocialInvolvementScreen } from './SocialInvolvementScreen';

interface ConversationScreenProps {
  pulseName: string;
  conversationId: string;
  onBackToHome: () => void;
  showSnack: (msg: string) => void;
}

export const ConversationScreen: React.FC<ConversationScreenProps> = ({
  pulseName,
  conversationId,
  onBackToHome,
  showSnack,
}) => {
  const [profile] = useState(() => pulseService.getLocalProfile());
  const localUserId = profile.localUserId ?? pulseService.getOrCreateLocalUserId();
  const localNickname = profile.nickname || 'NIMA User';

  const [messages, setMessages] = useState<PulseMessage[]>(() =>
    pulseService.getMessages(conversationId),
  );
  const [remainingMs, setRemainingMs] = useState<number>(MERGE_DURATION_MS);
  const [disconnectConfirmOpen, setDisconnectConfirmOpen] = useState(false);
  const [subScreen, setSubScreen] = useState<
    | { type: 'none' }
    | { type: 'aboutPulse'; message: PulseMessage }
    | { type: 'socialShare'; message: PulseMessage }
  >({ type: 'none' });

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleMergeExpired = useCallback(() => {
    pulseService.expireMerge(conversationId);
    showSnack('Merge Expired');
    onBackToHome();
  }, [conversationId, onBackToHome, showSnack]);

  useEffect(() => {
    const conv = pulseService.getConversation(conversationId);
    const initialRemaining = conv?.expiresAt
      ? Math.max(0, conv.expiresAt - Date.now())
      : MERGE_DURATION_MS;

    mergeService.start(handleMergeExpired, initialRemaining);
    const unsubTimer = mergeService.subscribe(setRemainingMs);

    pulseService.markSeen({ conversationId, currentPulseId: localUserId });

    const refresh = () => {
      const currentConv = pulseService.getConversation(conversationId);
      if (!currentConv) {
        mergeService.stop();
        onBackToHome();
        return;
      }
      const nextMsgs = pulseService.getMessages(conversationId);
      setMessages(nextMsgs);
      if (nextMsgs.length > 0) {
        pulseService.markSeen({ conversationId, currentPulseId: localUserId });
      }
    };

    const unsubStore = pulseService.subscribe(refresh);

    return () => {
      unsubTimer();
      unsubStore();
      mergeService.stop();
    };
  }, [conversationId, handleMergeExpired, localUserId, onBackToHome]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSendMessage = (text: string) => {
    pulseService.sendMessage({
      conversationId,
      senderId: localUserId,
      text,
    });
    mergeService.reset();
  };

  const handleTyping = () => {
    mergeService.reset();
    pulseService.updateTyping({
      conversationId,
      pulseId: localUserId,
      typing: true,
    });
  };

  const handleRequestAboutPulse = () => {
    pulseService.sendAboutPulseRequest({
      conversationId,
      senderId: localUserId,
      senderNickname: localNickname,
    });
    mergeService.reset();
  };

  const handleRequestSocial = () => {
    pulseService.sendSocialRequest({
      conversationId,
      senderId: localUserId,
      senderNickname: localNickname,
    });
    mergeService.reset();
  };

  const handleConfirmDisconnect = () => {
    setDisconnectConfirmOpen(false);
    pulseService.expireMerge(conversationId);
    mergeService.stop();
    onBackToHome();
  };

  if (subScreen.type === 'aboutPulse') {
    return (
      <AboutPulseScreen
        onBack={() => setSubScreen({ type: 'none' })}
        showSnack={showSnack}
        onShareSelected={(details) => {
          pulseService.sendAboutPulseShared({
            conversationId,
            senderId: localUserId,
            senderNickname: localNickname,
            sharedDetails: details,
          });
          pulseService.updateRequestMessageStatus({
            conversationId,
            messageId: subScreen.message.id,
            status: 'accepted',
          });
          mergeService.reset();
          setSubScreen({ type: 'none' });
        }}
      />
    );
  }

  if (subScreen.type === 'socialShare') {
    return (
      <SocialInvolvementScreen
        sharingMode
        onBack={() => setSubScreen({ type: 'none' })}
        showSnack={showSnack}
        onShareSelected={(socials) => {
          pulseService.sendSocialShared({
            conversationId,
            senderId: localUserId,
            senderNickname: localNickname,
            sharedSocials: socials,
          });
          pulseService.updateRequestMessageStatus({
            conversationId,
            messageId: subScreen.message.id,
            status: 'accepted',
          });
          mergeService.reset();
          setSubScreen({ type: 'none' });
        }}
      />
    );
  }

  const warning = remainingMs <= 120 * 1000;
  const pillColor = warning ? '#F97316' : AppColors.royalPurple;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <NimaAppBar
        title={pulseName}
        subtitle="Pulses Merged"
        showBack
        onBack={onBackToHome}
        actions={
          <div className="pr-3.5 flex flex-col items-center">
            <div
              className="px-3 py-1.5 rounded-full text-[13px] font-black border"
              style={{
                color: pillColor,
                backgroundColor: warning
                  ? 'rgba(249, 115, 22, 0.14)'
                  : 'rgba(123, 77, 255, 0.14)',
                borderColor: warning
                  ? 'rgba(249, 115, 22, 0.35)'
                  : 'rgba(123, 77, 255, 0.35)',
              }}
            >
              {formatTimerText(remainingMs)}
            </div>
            <button
              type="button"
              onClick={() => setDisconnectConfirmOpen(true)}
              className="mt-1 text-[10px] font-black text-red-400 hover:text-red-300 cursor-pointer"
            >
              Disconnect
            </button>
          </div>
        }
      />

      <div className="flex-1 w-full max-w-md mx-auto flex flex-col overflow-y-auto">
        <MessageList
          messages={messages}
          currentPulseId={localUserId}
          onAcceptAboutPulse={(message) =>
            setSubScreen({ type: 'aboutPulse', message })
          }
          onDeclineAboutPulse={(message) =>
            pulseService.updateRequestMessageStatus({
              conversationId,
              messageId: message.id,
              status: 'declined',
            })
          }
          onAcceptSocial={(message) =>
            setSubScreen({ type: 'socialShare', message })
          }
          onDeclineSocial={(message) =>
            pulseService.updateRequestMessageStatus({
              conversationId,
              messageId: message.id,
              status: 'declined',
            })
          }
        />
        <div ref={messagesEndRef} />
      </div>

      <MessageInput
        enabled={remainingMs > 0}
        onSend={handleSendMessage}
        onTyping={handleTyping}
        onAboutPulse={handleRequestAboutPulse}
        onSocialInvolvement={handleRequestSocial}
        showSnack={showSnack}
      />

      {/* Disconnect Confirmation Dialog */}
      {disconnectConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-5">
          <div className="w-full max-w-sm bg-[#1E293B] rounded-[24px] border border-white/10 p-6 shadow-2xl">
            <h2 className="text-xl font-black text-white">Disconnect Merge</h2>
            <p className="mt-3 text-sm text-white/80 leading-relaxed whitespace-pre-line">
              {'Are you sure you want to disconnect this merge?\n\nAll messages will be permanently deleted.'}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisconnectConfirmOpen(false)}
                className="px-4 py-2 rounded-full text-sm font-bold text-[#A855F7] hover:bg-white/5 cursor-pointer"
              >
                No
              </button>
              <button
                type="button"
                onClick={handleConfirmDisconnect}
                className="px-5 py-2 rounded-full bg-[#7B4DFF] hover:bg-[#6d3df5] text-white text-sm font-bold cursor-pointer"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
