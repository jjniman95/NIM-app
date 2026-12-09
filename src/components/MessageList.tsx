import React from 'react';
import { AboutPulseRequestCard } from '../components/AboutPulseRequestCard';
import { AboutPulseSharedCard } from '../components/AboutPulseSharedCard';
import { NimaMessageBubble } from '../components/NimaMessageBubble';
import { SocialRequestCard } from '../components/SocialRequestCard';
import { SocialSharedCard } from '../components/SocialSharedCard';
import { SystemMessageCard } from '../components/SystemMessageCard';
import { PulseMessageType, type PulseMessage } from '../models/pulseMessage';

interface MessageListProps {
  messages: PulseMessage[];
  currentPulseId: string;
  onAcceptAboutPulse: (message: PulseMessage) => void;
  onDeclineAboutPulse: (message: PulseMessage) => void;
  onAcceptSocial: (message: PulseMessage) => void;
  onDeclineSocial: (message: PulseMessage) => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  currentPulseId,
  onAcceptAboutPulse,
  onDeclineAboutPulse,
  onAcceptSocial,
  onDeclineSocial,
}) => {
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center text-white/70 text-sm">
        Say something before the merge expires.
      </div>
    );
  }

  return (
    <div className="px-4 pt-3.5 pb-4">
      {messages.map((message) => {
        const mine = message.senderId === currentPulseId;
        const time = message.sentAtLabel || 'Now';

        switch (message.type) {
          case PulseMessageType.text:
            return (
              <NimaMessageBubble
                key={message.id}
                text={message.text}
                mine={mine}
                time={time}
                seen={message.seen}
              />
            );

          case PulseMessageType.aboutPulseRequest: {
            const status = String(message.payload.status ?? 'pending');
            if (status === 'accepted') return null;
            if (status === 'declined') {
              return (
                <SystemMessageCard
                  key={message.id}
                  text="About Pulse request declined."
                />
              );
            }
            if (mine) {
              return (
                <NimaMessageBubble
                  key={message.id}
                  text="About Pulse request sent"
                  mine
                  time={time}
                  seen={message.seen}
                />
              );
            }
            return (
              <AboutPulseRequestCard
                key={message.id}
                requesterName={String(
                  message.payload.requesterNickname ?? 'This Pulse',
                )}
                onAccept={() => onAcceptAboutPulse(message)}
                onDecline={() => onDeclineAboutPulse(message)}
              />
            );
          }

          case PulseMessageType.aboutPulseShared:
            return (
              <AboutPulseSharedCard
                key={message.id}
                sharerName={String(
                  message.payload.sharerNickname ?? 'This Pulse',
                )}
                details={
                  (message.payload.details as Record<string, unknown>) ?? {}
                }
              />
            );

          case PulseMessageType.socialRequest: {
            const status = String(message.payload.status ?? 'pending');
            if (status === 'accepted') return null;
            if (status === 'declined') {
              return (
                <SystemMessageCard
                  key={message.id}
                  text="Connect Beyond NIMA request declined."
                />
              );
            }
            if (mine) {
              return (
                <NimaMessageBubble
                  key={message.id}
                  text="Connect Beyond NIMA request sent"
                  mine
                  time={time}
                  seen={message.seen}
                />
              );
            }
            return (
              <SocialRequestCard
                key={message.id}
                requesterName={String(
                  message.payload.requesterNickname ?? 'This Pulse',
                )}
                onAccept={() => onAcceptSocial(message)}
                onDecline={() => onDeclineSocial(message)}
              />
            );
          }

          case PulseMessageType.socialShared:
            return (
              <SocialSharedCard
                key={message.id}
                sharerName={String(
                  message.payload.sharerNickname ?? 'This Pulse',
                )}
                socials={
                  (message.payload.socials as Record<string, unknown>) ?? {}
                }
              />
            );

          case PulseMessageType.system:
            return <SystemMessageCard key={message.id} text={message.text} />;
        }
      })}
    </div>
  );
};
