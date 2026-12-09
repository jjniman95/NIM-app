export interface PulseConversation {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  status: 'merging' | 'active' | 'expired' | string;
  mergeState: 'merging' | 'merged' | 'expired' | string;
  lastMessage: string;
  lastMessageAt?: number | null;
  mergedAt?: number | null;
  expiresAt?: number | null;
  lastActivityAt?: number | null;
  typingBy?: Record<string, boolean>;
  lastSeenBy?: Record<string, number>;
}
