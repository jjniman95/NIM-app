export interface Pulse {
  id: string;
  nickname: string;
  bio: string;
  age?: number;
  gender?: string;
  interests?: string[];
  ghostMode?: boolean;
  imageUrl?: string | null;
  profileThumbBase64?: string | null;
  isVisible: boolean;
  isOnline: boolean;
  socialInvolvement?: Record<string, string>;
}
