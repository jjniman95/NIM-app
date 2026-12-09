export const MERGE_DURATION_MS = 10 * 60 * 1000;

type CountdownListener = (remainingMs: number) => void;

class MergeService {
  private timer: number | null = null;
  private remainingMs: number = MERGE_DURATION_MS;
  private listeners = new Set<CountdownListener>();
  private onExpiredCallback: (() => void) | null = null;

  get remaining(): number {
    return this.remainingMs;
  }

  subscribe(listener: CountdownListener): () => void {
    this.listeners.add(listener);
    listener(this.remainingMs);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.remainingMs);
    }
  }

  start(onExpired: () => void, initialRemainingMs = MERGE_DURATION_MS): void {
    this.stop();
    this.onExpiredCallback = onExpired;
    this.remainingMs = Math.max(0, initialRemainingMs);
    this.emit();

    this.timer = window.setInterval(() => {
      this.remainingMs = Math.max(0, this.remainingMs - 1000);
      this.emit();

      if (this.remainingMs <= 0) {
        this.stop();
        this.onExpiredCallback?.();
      }
    }, 1000);
  }

  reset(): void {
    this.remainingMs = MERGE_DURATION_MS;
    this.emit();
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const mergeService = new MergeService();

export function formatTimerText(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
