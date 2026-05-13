import type { Profile } from "@/lib/types";

/** Простая проверка email. */
export function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

/** http(s) URL с хостом. */
export function isValidHttpUrl(s: string): boolean {
  try {
    const u = new URL(s.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Доп. контакт в заявке: пусто, @username, t.me / telegram.me, телефон (10–15 цифр).
 */
export function validateMessengerOrPhone(raw: string): string | null {
  const s = raw.trim();
  if (s.length === 0) return null;
  if (s.length > 120) return "Контакт: не длиннее 120 символов.";

  if (s.startsWith("@")) {
    const h = s.slice(1);
    if (/^[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(h)) return null;
    return "Telegram: после @ — латиница, цифры и _, длина 5–32 символа.";
  }

  if (/^https?:\/\/(t\.me|telegram\.me)\/[^\s]+$/i.test(s)) return null;

  const digits = s.replace(/\D/g, "");
  if (digits.length >= 10 && digits.length <= 15 && /^[\d\s+().-]+$/.test(s)) return null;

  return "Контакт: @username, ссылка https://t.me/… или телефон (10–15 цифр).";
}

/** Telegram в профиле: пусто, @username или https?://t.me/… */
export function validateProfileTelegram(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.startsWith("@")) return validateMessengerOrPhone(s);
  if (!isValidHttpUrl(s)) return "Некорректный URL.";
  if (!/^https?:\/\/(t\.me|telegram\.me)\//i.test(s)) {
    return "Укажите ссылку на t.me или @username.";
  }
  return null;
}

/**
 * Бюджет: 1–200 символов; должны быть цифры или явное описание без суммы.
 */
export function validateBudgetText(s: string): string | null {
  const t = s.trim();
  if (t.length < 1 || t.length > 200) return "Бюджет: от 1 до 200 символов.";
  if (/\d/.test(t)) return null;
  if (
    /бартер|договор|обсужд|по\s*запросу|почасов|фикс|пакет|ставк|тариф|оплат|rate|hourly|fixed|negotiable|budget|quote/i.test(
      t,
    )
  ) {
    return null;
  }
  return "Укажите сумму (цифры) или формат: бартер, договорная ставка, почасовая оплата и т.п.";
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(s: string): boolean {
  if (!ISO_DATE.test(s.trim())) return false;
  const d = new Date(`${s.trim()}T12:00:00`);
  return !Number.isNaN(d.getTime());
}

/** Локальный путь превью: /uploads/... */
export function isValidPublicImagePath(s: string): boolean {
  const t = s.trim();
  return /^\/[\w./-]+$/.test(t) && !t.includes("..");
}

export function validateOptionalWorkLink(link: string | undefined): string | null {
  if (link === undefined || link.trim() === "") return null;
  if (!isValidHttpUrl(link)) return "Ссылка на работу: полный URL с http(s).";
  return null;
}

export type WorkPayload = {
  title: string;
  description: string;
  category: string;
  image: string;
  createdAt: string;
  link?: string;
};

export function validateWorkPayload(p: WorkPayload): string | null {
  if (!p.title.trim() || p.title.length > 200) return "Название: 1–200 символов.";
  if (!p.description.trim() || p.description.length > 8000) return "Описание: 1–8000 символов.";
  if (!p.category.trim() || p.category.length > 120) return "Категория: 1–120 символов.";
  if (!isValidPublicImagePath(p.image)) return "URL превью: путь с / (например /uploads/…).";
  if (!isValidIsoDate(p.createdAt)) return "Дата: формат YYYY-MM-DD.";
  const le = validateOptionalWorkLink(p.link);
  if (le) return le;
  return null;
}

export function validateProfileBusiness(p: Profile): string | null {
  if (!p.fullName.trim() || p.fullName.length > 120) return "Имя: 1–120 символов.";
  if (!p.role.trim() || p.role.length > 120) return "Роль: 1–120 символов.";
  if (!p.bio.trim() || p.bio.length > 4000) return "Био: 1–4000 символов.";
  if (!Array.isArray(p.skills) || p.skills.length > 40) return "Слишком много навыков.";
  for (const sk of p.skills) {
    if (typeof sk !== "string" || sk.length > 60) return "Каждый навык — строка до 60 символов.";
  }
  if (!isValidEmail(p.contacts.email)) return "Некорректный email.";
  if (!isValidHttpUrl(p.contacts.github)) return "GitHub: полный URL с http(s).";
  const te = validateProfileTelegram(p.contacts.telegram ?? "");
  if (te) return te;
  return null;
}
