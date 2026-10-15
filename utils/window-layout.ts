/** Material compact/medium boundary. Unfolded foldables land on the wide side. */
export const SPLIT_MIN_WIDTH = 600;

/** Reading width for a single column on a wide window. */
export const CONTENT_MAX_WIDTH = 680;

const RESERVED_SEGMENTS = new Set([
  "search",
  "settings",
  "about",
  "create",
  "auth",
  "modal",
  "theme-demo",
  "reviews",
]);

export function normalizePath(pathname: string): string {
  const path = pathname.split("?")[0].split("#")[0];
  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }
  return path || "/";
}

/** Drop expo-router group segments such as `(memos)`. */
export function routeSegments(pathname: string): string[] {
  return normalizePath(pathname)
    .split("/")
    .filter((segment) => segment.length > 0 && !segment.startsWith("("));
}

export function isSplitWidth(width: number): boolean {
  return Number.isFinite(width) && width >= SPLIT_MIN_WIDTH;
}

export function isSingleColumnPath(pathname: string): boolean {
  const leaf = routeSegments(pathname).at(-1);
  return leaf === "settings" || leaf === "about" || leaf === "search" || leaf === "reviews";
}

/** List stays beside the stack, except on pages that are a single centered column. */
export function shouldShowListPane(width: number, pathname: string): boolean {
  return isSplitWidth(width) && !isSingleColumnPath(pathname);
}

/** Left pane width for a window that is already in split mode. */
export function listPaneWidth(windowWidth: number): number {
  const preferred = Math.round(windowWidth * 0.38);
  return Math.min(420, Math.max(280, preferred));
}

export function selectedMemoIdFromPath(pathname: string): string | null {
  const segments = routeSegments(pathname);
  if (segments.length !== 1) return null;
  let id = segments[0];
  try {
    id = decodeURIComponent(id);
  } catch {
    return null;
  }
  if (RESERVED_SEGMENTS.has(id)) return null;
  return id;
}
