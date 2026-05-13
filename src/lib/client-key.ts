/** Ключ клиента для лимитов (IP из прокси). */
export function clientKeyFromRequest(request: Request): string {
  const h = request.headers.get("x-forwarded-for");
  if (h) return h.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}
