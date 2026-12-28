/** Name of the cookie that unlocks the protected pages. */
export const ACCESS_COOKIE = "access";

/** Pages that need the access code. */
export const PROTECTED_PATHS = ["/game", "/pm"];

/**
 * Cookie value proving the code was typed: a hash of ACCESS_CODE, so the code itself never sits in the
 * browser. Returns null when ACCESS_CODE is not set, which keeps the pages locked.
 */
export async function accessToken(): Promise<string | null> {
  const code = process.env.ACCESS_CODE;
  if (!code) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`cars-access:${code}`));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** A same-site path to go back to after unlocking, or /game. /classement is public, but saving ratings needs the code. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && (next === "/classement" || PROTECTED_PATHS.some((p) => next === p || next.startsWith(`${p}/`)))
    ? next
    : PROTECTED_PATHS[0];
}
