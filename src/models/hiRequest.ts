export type HiRequestStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export interface HiRequest {
  id: string;
  pairKey?: string;
  senderId: string;
  receiverId: string;
  senderNickname: string;
  receiverNickname: string;
  status: HiRequestStatus | string;
  conversationId?: string | null;
  createdAt?: number;
  updatedAt?: number;
}

export function isHiPending(request: HiRequest): boolean {
  return request.status === 'pending';
}

export function isHiAccepted(request: HiRequest): boolean {
  return request.status === 'accepted';
}

export function isHiDeclined(request: HiRequest): boolean {
  return request.status === 'declined';
}

export function isHiExpired(request: HiRequest): boolean {
  return request.status === 'expired';
}
