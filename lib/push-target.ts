export type PushTarget = { kind: 'home' } | { kind: 'review' } | { kind: 'memo'; id: string };

const MEMO_PATH = /^memo\/([A-Za-z0-9_-]+)$/;

/**
 * Path carried by a push tap.
 * Huawei sends intent://memo/<id>#Intent;scheme=aimoapp;… which Android opens as aimoapp://memo/<id>.
 * A bare memo/<id> is the same target after Expo extracts the URL.
 */
function pushPath(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return stripPath(trimmed);
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const scheme = parsed.protocol.replace(/:$/, '');
  if (scheme === 'intent') {
    const intentScheme = /(?:^|[;#])scheme=([^;#]+)/.exec(parsed.hash)?.[1];
    if (intentScheme && intentScheme !== 'aimoapp') return null;
  } else if (scheme !== 'aimoapp') {
    return null;
  }

  const host = parsed.hostname;
  const rest = stripPath(parsed.pathname);
  return [host, rest].filter(Boolean).join('/');
}

function stripPath(value: string): string {
  const path = value.split(/[?#]/)[0] ?? '';
  const bare = path.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!bare) return '';
  try {
    return decodeURIComponent(bare);
  } catch {
    return bare;
  }
}

/** Parse aimoapp://home, aimoapp://review, and aimoapp://memo/<id>. */
export function parsePushUrl(url: string | null): PushTarget | null {
  if (!url) return null;
  const path = pushPath(url);
  if (path == null) return null;
  if (path === '' || path === 'home') return { kind: 'home' };
  if (path === 'review') return { kind: 'review' };
  const memo = path.match(MEMO_PATH);
  if (memo?.[1]) return { kind: 'memo', id: memo[1] };
  return null;
}

export function routeForPushTarget(target: PushTarget): `/(memos)/${string}` | '/(memos)' {
  if (target.kind === 'memo') return `/(memos)/${target.id}`;
  if (target.kind === 'review') return '/(memos)/reviews';
  return '/(memos)';
}

/**
 * Expo Router treats aimoapp://memo/<id> as the path /memo/<id>.
 * The detail screen is /(memos)/[id], whose URL is /<id>, so the push opens Unmatched Route.
 * Rewrite the system URL before that match. /<id> is the real detail route.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    const target = parsePushUrl(path);
    if (!target) return path;
    if (target.kind === 'memo') return `/${target.id}`;
    if (target.kind === 'review') return '/reviews';
    return '/';
  } catch {
    return path;
  }
}
