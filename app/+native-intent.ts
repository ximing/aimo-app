import { redirectSystemPath as rewritePushPath } from '@/lib/push-target';

/** Expo Router calls this before matching aimoapp:// and intent:// links. */
export function redirectSystemPath(event: { path: string; initial: boolean }): string {
  return rewritePushPath(event);
}
