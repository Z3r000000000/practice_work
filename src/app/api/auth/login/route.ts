import { NextResponse } from "next/server";
import { verifyAdminPassword } from "@/lib/auth-password";
import {
  ADMIN_SESSION_COOKIE,
  MAX_AGE_SEC,
  getAuthSecretBytes,
  signAdminSession,
} from "@/lib/auth-session";
import { assertNotRateLimited, clearLoginAttempts, recordFailedLoginAttempt } from "@/lib/auth-rate-limit";

function clientKey(request: Request): string {
  const h = request.headers.get("x-forwarded-for");
  if (h) return h.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  const secretBytes = getAuthSecretBytes();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!secretBytes || !adminPassword) {
    return NextResponse.json(
      { error: "Сервер не настроен: задайте ADMIN_PASSWORD и AUTH_SECRET (≥32 символа)." },
      { status: 503 },
    );
  }

  const key = clientKey(request);
  const limited = assertNotRateLimited(key);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Слишком много попыток. Повторите позже.", retryAfterSec: limited.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректное тело запроса" }, { status: 400 });
  }
  const password =
    typeof body === "object" && body !== null && "password" in body && typeof (body as { password: unknown }).password === "string"
      ? (body as { password: string }).password
      : null;
  if (!password || password.length > 512) {
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
  }

  if (!verifyAdminPassword(password, adminPassword)) {
    recordFailedLoginAttempt(key);
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
  }

  clearLoginAttempts(key);
  let token: string;
  try {
    token = await signAdminSession();
  } catch {
    return NextResponse.json({ error: "Ошибка выдачи сессии" }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
  return res;
}
