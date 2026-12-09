import type { PulseConversation } from '../models/conversation';
import type { HiRequest } from '../models/hiRequest';
import type { Pulse } from '../models/pulse';
import { PulseMessageType, type PulseMessage } from '../models/pulseMessage';
import { MERGE_DURATION_MS } from './mergeService';

const STORAGE_KEYS = {
  localUserId: 'localUserId',
  localNickname: 'localNickname',
  localBio: 'localBio',
  localAge: 'localAge',
  localGender: 'localGender',
  localInterests: 'localInterests',
  localProfileThumbBase64: 'localProfileThumbBase64',
  ghostMode: 'ghostMode',
  profileCompleted: 'profileCompleted',
  hidePhotoFromPulseIds: 'hidePhotoFromPulseIds',
  users: 'nima_users_v1',
  hiRequests: 'nima_hi_requests_v1',
  conversations: 'nima_conversations_v1',
  messagesPrefix: 'nima_messages_v1_',
  seeded: 'nima_seeded_v1',
} as const;

const CHANNEL_NAME = 'nima_pulse_sync_v1';

const SEEDED_NEARBY_PULSES: Pulse[] = [
  {
    id: 'pulse_maya_01',
    nickname: 'Maya',
    bio: 'Grabbing an iced latte nearby. Always down for a quick chat about music or travel.',
    age: 24,
    gender: 'Female',
    interests: ['☕ Coffee', '🎵 Music', '✈️ Travel'],
    isVisible: true,
    isOnline: true,
    ghostMode: false,
  },
  {
    id: 'pulse_liam_02',
    nickname: 'Liam',
    bio: 'Exploring local spots and indie films.',
    age: 27,
    gender: 'Male',
    interests: ['🎬 Movies', '📚 Books', '🍕 Food'],
    isVisible: true,
    isOnline: true,
    ghostMode: false,
  },
  {
    id: 'pulse_sora_03',
    nickname: 'Sora',
    bio: 'Design & late afternoon walks.',
    age: 23,
    gender: 'Prefer not to say',
    interests: ['🎮 Gaming', '💪 Fitness', '☕ Coffee'],
    isVisible: true,
    isOnline: true,
    ghostMode: false,
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export interface LocalProfileInput {
  nickname: string;
  bio: string;
  age: number;
  gender: string;
  interests: string[];
  profileThumbBase64: string;
  ghostMode?: boolean;
}

export interface LocalProfileData {
  localUserId: string | null;
  nickname: string;
  bio: string;
  age: number;
  gender: string;
  interests: string[];
  profileThumbBase64: string;
  ghostMode: boolean;
  profileCompleted: boolean;
  socialInvolvement: Record<string, string>;
}

class LocalPulseService {
  private listeners = new Set<() => void>();
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      if ('BroadcastChannel' in window) {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = () => this.notify();
      }
      window.addEventListener('storage', () => this.notify());
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private broadcast(): void {
    this.notify();
    try {
      this.channel?.postMessage({ ts: Date.now() });
    } catch {
      // ignore broadcast errors
    }
  }

  ensureSeeded(currentUserId?: string, currentNickname?: string): void {
    const users = readJson<Pulse[]>(STORAGE_KEYS.users, []);
    const alreadySeeded = localStorage.getItem(STORAGE_KEYS.seeded) === 'true';

    if (!alreadySeeded) {
      const mergedUsers = [...users];
      for (const p of SEEDED_NEARBY_PULSES) {
        if (!mergedUsers.some((u) => u.id === p.id)) {
          mergedUsers.push(p);
        }
      }
      writeJson(STORAGE_KEYS.users, mergedUsers);
      localStorage.setItem(STORAGE_KEYS.seeded, 'true');
    }

    if (currentUserId && currentNickname) {
      const requests = readJson<HiRequest[]>(STORAGE_KEYS.hiRequests, []);
      const hasAnyForUser = requests.some(
        (r) => r.senderId === currentUserId || r.receiverId === currentUserId,
      );
      if (!hasAnyForUser) {
        const sender = SEEDED_NEARBY_PULSES[0];
        const pairIds = [sender.id, currentUserId].sort();
        const pairKey = `${pairIds[0]}_${pairIds[1]}`;
        const initialRequest: HiRequest = {
          id: pairKey,
          pairKey,
          senderId: sender.id,
          senderNickname: sender.nickname,
          receiverId: currentUserId,
          receiverNickname: currentNickname,
          status: 'pending',
          conversationId: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        writeJson(STORAGE_KEYS.hiRequests, [initialRequest, ...requests]);
      }
    }
  }

  getOrCreateLocalUserId(): string {
    let id = localStorage.getItem(STORAGE_KEYS.localUserId);
    if (!id) {
      id = `local_${Date.now()}`;
      localStorage.setItem(STORAGE_KEYS.localUserId, id);
    }
    return id;
  }

  isProfileCompleted(): boolean {
    return localStorage.getItem(STORAGE_KEYS.profileCompleted) === 'true';
  }

  setProfileCompleted(completed: boolean): void {
    localStorage.setItem(STORAGE_KEYS.profileCompleted, String(completed));
    this.broadcast();
  }

  getLocalProfile(): LocalProfileData {
    const localUserId = localStorage.getItem(STORAGE_KEYS.localUserId);
    const users = readJson<Pulse[]>(STORAGE_KEYS.users, []);
    const userDoc = localUserId
      ? users.find((u) => u.id === localUserId)
      : undefined;

    const ageRaw = localStorage.getItem(STORAGE_KEYS.localAge);
    const parsedAge = ageRaw ? parseInt(ageRaw, 10) : NaN;

    return {
      localUserId,
      nickname:
        userDoc?.nickname ??
        localStorage.getItem(STORAGE_KEYS.localNickname) ??
        '',
      bio: userDoc?.bio ?? localStorage.getItem(STORAGE_KEYS.localBio) ?? '',
      age:
        userDoc?.age ?? (!Number.isNaN(parsedAge) ? parsedAge : 20),
      gender:
        userDoc?.gender ??
        localStorage.getItem(STORAGE_KEYS.localGender) ??
        'Prefer not to say',
      interests:
        userDoc?.interests ??
        readJson<string[]>(STORAGE_KEYS.localInterests, []),
      profileThumbBase64:
        userDoc?.profileThumbBase64 ??
        localStorage.getItem(STORAGE_KEYS.localProfileThumbBase64) ??
        '',
      ghostMode:
        userDoc?.ghostMode ??
        localStorage.getItem(STORAGE_KEYS.ghostMode) === 'true',
      profileCompleted: this.isProfileCompleted(),
      socialInvolvement: userDoc?.socialInvolvement ?? {},
    };
  }

  saveProfile(input: LocalProfileInput): string {
    const id = this.getOrCreateLocalUserId();
    const ghostMode = Boolean(input.ghostMode);

    const users = readJson<Pulse[]>(STORAGE_KEYS.users, []);
    const existingIndex = users.findIndex((u) => u.id === id);
    const existingSocials =
      existingIndex >= 0 ? users[existingIndex].socialInvolvement : undefined;

    const updatedUser: Pulse = {
      id,
      nickname: input.nickname.trim(),
      bio: input.bio.trim(),
      age: input.age,
      gender: input.gender,
      interests: input.interests,
      ghostMode,
      isVisible: !ghostMode,
      profileThumbBase64: input.profileThumbBase64,
      isOnline: true,
      socialInvolvement: existingSocials,
    };

    if (existingIndex >= 0) {
      users[existingIndex] = updatedUser;
    } else {
      users.push(updatedUser);
    }

    writeJson(STORAGE_KEYS.users, users);

    localStorage.setItem(STORAGE_KEYS.localNickname, updatedUser.nickname);
    localStorage.setItem(STORAGE_KEYS.localBio, updatedUser.bio);
    localStorage.setItem(STORAGE_KEYS.localAge, String(input.age));
    localStorage.setItem(STORAGE_KEYS.localGender, input.gender);
    writeJson(STORAGE_KEYS.localInterests, input.interests);
    localStorage.setItem(
      STORAGE_KEYS.localProfileThumbBase64,
      input.profileThumbBase64,
    );
    localStorage.setItem(STORAGE_KEYS.ghostMode, String(ghostMode));

    this.ensureSeeded(id, updatedUser.nickname);
    this.broadcast();
    return id;
  }

  saveSocialInvolvement(socials: Record<string, string>): void {
    const id = localStorage.getItem(STORAGE_KEYS.localUserId);
    if (!id) return;

    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(socials)) {
      const trimmed = v.trim();
      if (trimmed) cleaned[k] = trimmed;
    }

    const users = readJson<Pulse[]>(STORAGE_KEYS.users, []);
    const idx = users.findIndex((u) => u.id === id);
    if (idx >= 0) {
      users[idx] = { ...users[idx], socialInvolvement: cleaned };
      writeJson(STORAGE_KEYS.users, users);
    }

    localStorage.setItem(STORAGE_KEYS.profileCompleted, 'true');
    this.broadcast();
  }

  getNearbyPulses(excludeUserId: string | null): Pulse[] {
    this.ensureSeeded();
    const users = readJson<Pulse[]>(STORAGE_KEYS.users, []);
    return users.filter((u) => {
      if (excludeUserId && u.id === excludeUserId) return false;
      if (u.ghostMode) return false;
      if (u.isVisible === false) return false;
      return true;
    });
  }

  addHiddenPhotoPulseId(pulseId: string): void {
    const hidden = readJson<string[]>(STORAGE_KEYS.hidePhotoFromPulseIds, []);
    if (!hidden.includes(pulseId)) {
      hidden.push(pulseId);
      writeJson(STORAGE_KEYS.hidePhotoFromPulseIds, hidden);
    }
  }

  getHiRequests(pulseId: string): HiRequest[] {
    const all = readJson<HiRequest[]>(STORAGE_KEYS.hiRequests, []).sort(
      (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0),
    );

    const seenPairs = new Set<string>();
    const filtered: HiRequest[] = [];

    for (const req of all) {
      if (req.senderId !== pulseId && req.receiverId !== pulseId) continue;
      const ids = [req.senderId, req.receiverId].sort();
      const pairKey = `${ids[0]}_${ids[1]}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);
      filtered.push(req);
    }

    return filtered;
  }

  sendHi(params: {
    senderId: string;
    senderNickname: string;
    receiverId: string;
    receiverNickname: string;
  }): void {
    const { senderId, senderNickname, receiverId, receiverNickname } = params;
    const pairIds = [senderId, receiverId].sort();
    const pairKey = `${pairIds[0]}_${pairIds[1]}`;

    const existing = readJson<HiRequest[]>(STORAGE_KEYS.hiRequests, []);
    const cleaned = existing.filter((req) => {
      const samePair =
        (req.senderId === senderId && req.receiverId === receiverId) ||
        (req.senderId === receiverId && req.receiverId === senderId);
      return !samePair && req.id !== pairKey;
    });

    const newReq: HiRequest = {
      id: pairKey,
      pairKey,
      senderId,
      senderNickname,
      receiverId,
      receiverNickname,
      status: 'pending',
      conversationId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    writeJson(STORAGE_KEYS.hiRequests, [newReq, ...cleaned]);
    this.broadcast();
  }

  acceptHi(request: HiRequest): string {
    const mergeId = Date.now().toString();
    const ids = [request.senderId, request.receiverId].sort();
    const conversationId = `${ids[0]}_${ids[1]}_merge_${mergeId}`;

    const requests = readJson<HiRequest[]>(STORAGE_KEYS.hiRequests, []);
    const reqIdx = requests.findIndex((r) => r.id === request.id);
    if (reqIdx >= 0) {
      requests[reqIdx] = {
        ...requests[reqIdx],
        status: 'accepted',
        conversationId,
        updatedAt: Date.now(),
      };
      writeJson(STORAGE_KEYS.hiRequests, requests);
    }

    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    );
    const newConversation: PulseConversation = {
      id: conversationId,
      participants: [request.senderId, request.receiverId],
      participantNames: {
        [request.senderId]: request.senderNickname,
        [request.receiverId]: request.receiverNickname,
      },
      status: 'merging',
      mergeState: 'merging',
      lastMessage: '',
      lastMessageAt: null,
      mergedAt: null,
      expiresAt: null,
      lastActivityAt: null,
      typingBy: {},
      lastSeenBy: {},
    };
    writeJson(STORAGE_KEYS.conversations, [newConversation, ...conversations]);
    this.broadcast();
    return conversationId;
  }

  activateMerge(conversationId: string): void {
    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    );
    const idx = conversations.findIndex((c) => c.id === conversationId);
    if (idx >= 0) {
      const now = Date.now();
      conversations[idx] = {
        ...conversations[idx],
        mergeState: 'merged',
        status: 'active',
        mergedAt: now,
        lastActivityAt: now,
        expiresAt: now + MERGE_DURATION_MS,
      };
      writeJson(STORAGE_KEYS.conversations, conversations);
      this.broadcast();
    }
  }

  declineHi(requestId: string): void {
    const requests = readJson<HiRequest[]>(STORAGE_KEYS.hiRequests, []);
    const idx = requests.findIndex((r) => r.id === requestId);
    if (idx >= 0) {
      requests[idx] = {
        ...requests[idx],
        status: 'declined',
        updatedAt: Date.now(),
      };
      writeJson(STORAGE_KEYS.hiRequests, requests);
      this.broadcast();
    }
  }

  getActiveMerges(userId: string): PulseConversation[] {
    const now = Date.now();
    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    );

    return conversations
      .filter((c) => {
        if (!c.participants.includes(userId)) return false;
        if (c.status !== 'active') return false;
        if (c.mergeState !== 'merged') return false;
        if (c.expiresAt && c.expiresAt <= now) return false;
        return true;
      })
      .sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));
  }

  getConversation(conversationId: string): PulseConversation | null {
    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    );
    return conversations.find((c) => c.id === conversationId) ?? null;
  }

  getMessages(conversationId: string): PulseMessage[] {
    return readJson<PulseMessage[]>(
      `${STORAGE_KEYS.messagesPrefix}${conversationId}`,
      [],
    );
  }

  private appendTypedMessage(params: {
    conversationId: string;
    senderId: string;
    type: PulseMessageType;
    text: string;
    payload?: Record<string, unknown>;
    lastMessage: string;
  }): void {
    const {
      conversationId,
      senderId,
      type,
      text,
      payload = {},
      lastMessage,
    } = params;
    const now = Date.now();
    const msgKey = `${STORAGE_KEYS.messagesPrefix}${conversationId}`;
    const messages = readJson<PulseMessage[]>(msgKey, []);

    const newMsg: PulseMessage = {
      id: `msg_${now}_${Math.random().toString(36).slice(2, 7)}`,
      senderId,
      type,
      text,
      payload,
      sentAtLabel: 'Now',
      sentAt: now,
      seen: false,
    };

    writeJson(msgKey, [...messages, newMsg]);

    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    );
    const idx = conversations.findIndex((c) => c.id === conversationId);
    if (idx >= 0) {
      conversations[idx] = {
        ...conversations[idx],
        lastMessage,
        lastMessageAt: now,
        lastActivityAt: now,
        expiresAt: now + MERGE_DURATION_MS,
      };
      writeJson(STORAGE_KEYS.conversations, conversations);
    }
    this.broadcast();
  }

  sendMessage(params: {
    conversationId: string;
    senderId: string;
    text: string;
  }): void {
    const trimmed = params.text.trim();
    if (!trimmed) return;
    this.appendTypedMessage({
      conversationId: params.conversationId,
      senderId: params.senderId,
      type: PulseMessageType.text,
      text: trimmed,
      lastMessage: trimmed,
    });
  }

  sendAboutPulseRequest(params: {
    conversationId: string;
    senderId: string;
    senderNickname: string;
  }): void {
    this.appendTypedMessage({
      conversationId: params.conversationId,
      senderId: params.senderId,
      type: PulseMessageType.aboutPulseRequest,
      text: `${params.senderNickname} wants to know more about you.`,
      payload: {
        requesterId: params.senderId,
        requesterNickname: params.senderNickname,
        status: 'pending',
      },
      lastMessage: `${params.senderNickname} requested About Pulse`,
    });
  }

  sendAboutPulseShared(params: {
    conversationId: string;
    senderId: string;
    senderNickname: string;
    sharedDetails: Record<string, unknown>;
  }): void {
    if (Object.keys(params.sharedDetails).length === 0) return;
    this.appendTypedMessage({
      conversationId: params.conversationId,
      senderId: params.senderId,
      type: PulseMessageType.aboutPulseShared,
      text: `${params.senderNickname} shared About Pulse details.`,
      payload: {
        sharerId: params.senderId,
        sharerNickname: params.senderNickname,
        details: params.sharedDetails,
      },
      lastMessage: `${params.senderNickname} shared About Pulse`,
    });
  }

  sendSocialRequest(params: {
    conversationId: string;
    senderId: string;
    senderNickname: string;
  }): void {
    this.appendTypedMessage({
      conversationId: params.conversationId,
      senderId: params.senderId,
      type: PulseMessageType.socialRequest,
      text: `${params.senderNickname} wants to connect beyond NIMA.`,
      payload: {
        requesterId: params.senderId,
        requesterNickname: params.senderNickname,
        status: 'pending',
      },
      lastMessage: `${params.senderNickname} requested Connect Beyond NIMA`,
    });
  }

  sendSocialShared(params: {
    conversationId: string;
    senderId: string;
    senderNickname: string;
    sharedSocials: Record<string, unknown>;
  }): void {
    if (Object.keys(params.sharedSocials).length === 0) return;
    this.appendTypedMessage({
      conversationId: params.conversationId,
      senderId: params.senderId,
      type: PulseMessageType.socialShared,
      text: `${params.senderNickname} shared contact details.`,
      payload: {
        sharerId: params.senderId,
        sharerNickname: params.senderNickname,
        socials: params.sharedSocials,
      },
      lastMessage: `${params.senderNickname} shared contact details`,
    });
  }

  updateRequestMessageStatus(params: {
    conversationId: string;
    messageId: string;
    status: string;
  }): void {
    const msgKey = `${STORAGE_KEYS.messagesPrefix}${params.conversationId}`;
    const messages = readJson<PulseMessage[]>(msgKey, []);
    const idx = messages.findIndex((m) => m.id === params.messageId);
    if (idx >= 0) {
      messages[idx] = {
        ...messages[idx],
        payload: {
          ...messages[idx].payload,
          status: params.status,
        },
      };
      writeJson(msgKey, messages);
      this.broadcast();
    }
  }

  markSeen(params: { conversationId: string; currentPulseId: string }): void {
    const msgKey = `${STORAGE_KEYS.messagesPrefix}${params.conversationId}`;
    const messages = readJson<PulseMessage[]>(msgKey, []);
    let changed = false;

    const updated = messages.map((m) => {
      if (m.senderId !== params.currentPulseId && !m.seen) {
        changed = true;
        return { ...m, seen: true };
      }
      return m;
    });

    if (changed) {
      writeJson(msgKey, updated);
    }

    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    );
    const idx = conversations.findIndex((c) => c.id === params.conversationId);
    if (idx >= 0) {
      const now = Date.now();
      conversations[idx] = {
        ...conversations[idx],
        lastSeenBy: {
          ...(conversations[idx].lastSeenBy ?? {}),
          [params.currentPulseId]: now,
        },
        lastActivityAt: now,
        expiresAt: now + MERGE_DURATION_MS,
      };
      writeJson(STORAGE_KEYS.conversations, conversations);
    }

    if (changed) {
      this.broadcast();
    }
  }

  updateTyping(params: {
    conversationId: string;
    pulseId: string;
    typing: boolean;
  }): void {
    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    );
    const idx = conversations.findIndex((c) => c.id === params.conversationId);
    if (idx >= 0) {
      const now = Date.now();
      conversations[idx] = {
        ...conversations[idx],
        typingBy: {
          ...(conversations[idx].typingBy ?? {}),
          [params.pulseId]: params.typing,
        },
        lastActivityAt: now,
        expiresAt: now + MERGE_DURATION_MS,
      };
      writeJson(STORAGE_KEYS.conversations, conversations);
      this.broadcast();
    }
  }

  expireMerge(conversationId: string): void {
    localStorage.removeItem(`${STORAGE_KEYS.messagesPrefix}${conversationId}`);
    const conversations = readJson<PulseConversation[]>(
      STORAGE_KEYS.conversations,
      [],
    ).filter((c) => c.id !== conversationId);
    writeJson(STORAGE_KEYS.conversations, conversations);
    this.broadcast();
  }
}

export const pulseService = new LocalPulseService();
