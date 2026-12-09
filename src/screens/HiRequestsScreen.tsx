import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Hand,
  Hourglass,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { HiRequest } from '../models/hiRequest';
import { pulseService } from '../services/pulseService';

interface HiRequestsScreenProps {
  onAcceptedMerge: (conversationId: string, otherPulseName: string) => void;
  showSnack: (msg: string) => void;
}

export const HiRequestsScreen: React.FC<HiRequestsScreenProps> = ({
  onAcceptedMerge,
  showSnack,
}) => {
  const [localUserId, setLocalUserId] = useState<string>(() =>
    pulseService.getOrCreateLocalUserId(),
  );
  const [requests, setRequests] = useState<HiRequest[]>(() =>
    pulseService.getHiRequests(localUserId),
  );

  useEffect(() => {
    const refresh = () => {
      const id = pulseService.getOrCreateLocalUserId();
      setLocalUserId(id);
      setRequests(pulseService.getHiRequests(id));
    };
    refresh();
    return pulseService.subscribe(refresh);
  }, []);

  const otherPulseName = (request: HiRequest) =>
    request.receiverId === localUserId
      ? request.senderNickname
      : request.receiverNickname;

  const isReceived = (request: HiRequest) => request.receiverId === localUserId;

  const statusText = (request: HiRequest, received: boolean) => {
    switch (request.status) {
      case 'accepted':
        return 'Pulses Merged';
      case 'declined':
        return 'Hi Declined';
      case 'expired':
        return 'Merge Expired';
      default:
        return received ? 'Incoming Hi' : 'Outgoing Hi';
    }
  };

  const handleAccept = (request: HiRequest) => {
    try {
      const conversationId = pulseService.acceptHi(request);
      onAcceptedMerge(conversationId, otherPulseName(request));
    } catch {
      showSnack('Could not merge Pulses. Please try again.');
    }
  };

  const handleDecline = (request: HiRequest) => {
    try {
      pulseService.declineHi(request.id);
      showSnack('Hi declined');
    } catch {
      showSnack('Could not decline Hi. Please try again.');
    }
  };

  if (requests.length === 0) {
    return (
      <div className="flex-1 bg-[#0F172A] text-white flex items-center justify-center p-7">
        <div className="flex flex-col items-center text-center max-w-xs">
          <div className="w-[84px] h-[84px] rounded-full bg-[#7B4DFF]/15 flex items-center justify-center animate-pulse">
            <Hand className="w-10 h-10 text-[#7B4DFF]" />
          </div>
          <h2 className="mt-[18px] text-[23px] font-black text-white">
            No Hi requests
          </h2>
          <p className="mt-2 text-sm text-white/70 leading-relaxed">
            Nearby Pulses who say Hi will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#0F172A] text-white overflow-y-auto">
      <div className="w-full max-w-md mx-auto p-[18px] space-y-3.5">
        {requests.map((request) => {
          const received = isReceived(request);
          const otherName = otherPulseName(request);
          const expired = request.status === 'expired';
          const canRespond =
            received && request.status === 'pending' && !expired;

          const badgeBg = expired
            ? '#F97316'
            : request.status === 'accepted'
              ? '#22C55E'
              : request.status === 'declined'
                ? '#EF4444'
                : received
                  ? '#7B4DFF'
                  : '#64748B';

          return (
            <div
              key={request.id}
              className="bg-[#1E293B] rounded-[24px] p-3.5 flex items-center gap-3.5"
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: badgeBg }}
              >
                {expired ? (
                  <Hourglass className="w-6 h-6" />
                ) : request.status === 'accepted' ? (
                  <Sparkles className="w-6 h-6" />
                ) : request.status === 'declined' ? (
                  <XCircle className="w-6 h-6" />
                ) : received ? (
                  <Hand className="w-6 h-6" />
                ) : (
                  <ArrowUpRight className="w-6 h-6" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[17px] font-black text-white truncate">
                  {otherName}
                </div>
                <div className="text-sm text-white/90 mt-0.5">
                  {statusText(request, received)}
                </div>
                <div className="text-xs text-white/70 mt-1">
                  {received
                    ? 'Nearby Pulse wants to merge.'
                    : 'Waiting for nearby Pulse.'}
                </div>
              </div>

              {canRespond && (
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAccept(request)}
                    aria-label="Accept Hi"
                    className="p-2 rounded-full text-[#22C55E] hover:bg-white/5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-7 h-7" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecline(request)}
                    aria-label="Decline Hi"
                    className="p-2 rounded-full text-[#EF4444] hover:bg-white/5 cursor-pointer"
                  >
                    <XCircle className="w-7 h-7" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
