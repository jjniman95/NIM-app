export enum PulseMessageType {
  text = 'text',
  aboutPulseRequest = 'aboutPulseRequest',
  aboutPulseShared = 'aboutPulseShared',
  socialRequest = 'socialRequest',
  socialShared = 'socialShared',
  system = 'system',
}

export interface PulseMessage {
  id: string;
  senderId: string;
  type: PulseMessageType;
  text: string;
  payload: Record<string, unknown>;
  sentAtLabel: string;
  sentAt?: number;
  seen: boolean;
}
