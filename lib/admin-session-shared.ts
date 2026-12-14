export const ADMIN_SESSION_COOKIE = "hk_admin_session";
export const ADMIN_SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7;

export type AdminSessionPayload = {
  sub: string;
  email: string;
  role: string;
  exp: number;
};