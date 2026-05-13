import { SignJWT, jwtVerify } from "jose";

export const ADMIN_SESSION_COOKIE = "admin_session";

const MAX_AGE_SEC = 60 * 60 * 12; // 12 ч

function getSecretKey(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) {
    throw new Error("AUTH_SECRET must be set and at least 32 characters (use a long random string).");
  }
  return new TextEncoder().encode(s);
}

/** Для Edge middleware: не бросает, если секрет не настроен. */
export function getAuthSecretBytes(): Uint8Array | null {
  try {
    return getSecretKey();
  } catch {
    return null;
  }
}

export async function signAdminSession(): Promise<string> {
  const secret = getSecretKey();
  return new SignJWT({ sub: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SEC}s`)
    .sign(secret);
}

export async function verifyAdminSessionToken(token: string, secret: Uint8Array): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return payload.sub === "admin";
  } catch {
    return false;
  }
}

export { MAX_AGE_SEC };
