import { createHash, timingSafeEqual } from "crypto";

/** Сравнение пароля с секретом из env без утечек по времени (через SHA-256 дайджесты фиксированной длины). */
export function verifyAdminPassword(input: string, expectedFromEnv: string): boolean {
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expectedFromEnv, "utf8").digest();
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
