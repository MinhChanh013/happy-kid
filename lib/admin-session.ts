import { createHmac, timingSafeEqual } from "crypto";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SEC,
  type AdminSessionPayload
} from "@/lib/admin-session-shared";

export { ADMIN_SESSION_COOKIE, ADMIN_SESSION_MAX_AGE_SEC, type AdminSessionPayload };

function b64urlEncode(data: string) {
  return Buffer.from(data, "utf8").toString("base64url");
}

function b64urlDecode(data: string) {
  return Buffer.from(data, "base64url").toString("utf8");
}

export function signAdminSession(payload: AdminSessionPayload, secret: string): string {
  const body = b64urlEncode(JSON.stringify(payload));
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function parseAdminSession(token: string, secret: string): AdminSessionPayload | null {
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(b64urlDecode(body)) as AdminSessionPayload;
    if (!payload.sub || !payload.exp || typeof payload.exp !== "number") return null;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge = ADMIN_SESSION_MAX_AGE_SEC) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge
  };
}