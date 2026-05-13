import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { Storage } from "@/lib/storage";
import type { FeedbackAttachment, FeedbackRequest } from "@/lib/types";
import { clientKeyFromRequest } from "@/lib/client-key";
import { assertFeedbackRateLimit, recordFeedbackSubmission } from "@/lib/feedback-rate-limit";
import { isValidEmail, validateBudgetText, validateMessengerOrPhone } from "@/lib/validation";

const BRIEF_DIR = path.join(process.cwd(), "public", "uploads", "briefs");
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_FILES = 3;

const MIME_EXT = new Map<string, string>([
  ["application/pdf", ".pdf"],
  ["application/msword", ".doc"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"],
  ["text/plain", ".txt"],
  ["text/markdown", ".md"],
  ["image/png", ".png"],
  ["image/jpeg", ".jpg"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);

function sanitizeOriginalName(name: string): string {
  const base = path.basename(name).replace(/[^\w.\-()\s\u0400-\u04FF]/g, "_").slice(0, 120);
  return base.length > 0 ? base : "file";
}

function isNonEmptyString(v: unknown, min: number, max: number): v is string {
  return typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
}

export async function GET() {
  try {
    const list = await Storage.getFeedbackRequests();
    return NextResponse.json(list);
  } catch {
    return NextResponse.json({ error: "Не удалось прочитать заявки" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const ip = clientKeyFromRequest(request);
  const limited = assertFeedbackRateLimit(ip);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Слишком много заявок с этого адреса. Попробуйте позже.", retryAfterSec: limited.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Некорректные данные формы" }, { status: 400 });
  }

  const honeypot = formData.get("company");
  if (honeypot !== null && honeypot !== "") {
    return NextResponse.json({ ok: true });
  }

  recordFeedbackSubmission(ip);

  const name = formData.get("name");
  const email = formData.get("email");
  const messenger = formData.get("messenger");
  const proposal = formData.get("proposal");
  const budget = formData.get("budget");

  if (!isNonEmptyString(name, 1, 120)) {
    return NextResponse.json({ error: "Укажите имя (до 120 символов)" }, { status: 400 });
  }
  if (!isNonEmptyString(email, 3, 120) || !isValidEmail(email.trim())) {
    return NextResponse.json({ error: "Укажите корректный email" }, { status: 400 });
  }
  if (messenger !== null && messenger !== "" && typeof messenger === "string") {
    const me = validateMessengerOrPhone(messenger);
    if (me) return NextResponse.json({ error: me }, { status: 400 });
  }
  if (!isNonEmptyString(proposal, 10, 8000)) {
    return NextResponse.json({ error: "Опишите задачу (от 10 до 8000 символов)" }, { status: 400 });
  }
  if (!isNonEmptyString(budget, 1, 200)) {
    return NextResponse.json({ error: "Укажите бюджет или формат оплаты (до 200 символов)" }, { status: 400 });
  }
  const budgetErr = validateBudgetText(String(budget));
  if (budgetErr) return NextResponse.json({ error: budgetErr }, { status: 400 });

  const rawFiles = formData.getAll("tz");
  const files: File[] = [];
  for (const item of rawFiles) {
    if (item instanceof File && item.size > 0) files.push(item);
    if (files.length >= MAX_FILES) break;
  }

  for (const f of files) {
    if (f.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: `Каждый файл — не более ${MAX_FILE_BYTES / (1024 * 1024)} МБ` }, { status: 400 });
    }
    if (!MIME_EXT.has(f.type)) {
      return NextResponse.json(
        { error: "Допустимы PDF, DOC/DOCX, TXT, MD и изображения PNG/JPEG/WebP/GIF" },
        { status: 400 },
      );
    }
  }

  const attachments: FeedbackAttachment[] = [];
  await fs.mkdir(BRIEF_DIR, { recursive: true });

  try {
    for (const file of files) {
      const ext = MIME_EXT.get(file.type)!;
      const stored = `${randomUUID()}${ext}`;
      const diskPath = path.join(BRIEF_DIR, stored);
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(diskPath, buffer);
      attachments.push({
        url: `/uploads/briefs/${stored}`,
        storedName: stored,
        originalName: sanitizeOriginalName(file.name),
        mime: file.type,
        size: file.size,
      });
    }

    const entry: FeedbackRequest = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      name: name.trim(),
      email: email.trim(),
      messenger: typeof messenger === "string" && messenger.trim() ? messenger.trim() : undefined,
      proposal: proposal.trim(),
      budget: budget.trim(),
      attachments,
      completed: false,
    };

    await Storage.appendFeedbackRequest(entry);
    return NextResponse.json({ ok: true, id: entry.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Не удалось сохранить заявку" }, { status: 500 });
  }
}
