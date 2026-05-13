import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { Storage } from "@/lib/storage";

type Params = { params: Promise<{ id: string }> };

function diskPathFromPublicUrl(url: string): string | null {
  if (!url.startsWith("/")) return null;
  const rel = url.replace(/^\//, "");
  if (rel.includes("..")) return null;
  if (!rel.startsWith("uploads/briefs/")) return null;
  return path.join(process.cwd(), "public", rel);
}

async function removeAttachmentFiles(urls: string[]): Promise<void> {
  for (const url of urls) {
    const p = diskPathFromPublicUrl(url);
    if (!p) continue;
    try {
      await fs.unlink(p);
    } catch {
      /* файл уже отсутствует */
    }
  }
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
    }
    if (!body || typeof body !== "object" || !("completed" in body)) {
      return NextResponse.json({ error: "Ожидается поле completed (boolean)" }, { status: 400 });
    }
    const completed = (body as { completed: unknown }).completed;
    if (typeof completed !== "boolean") {
      return NextResponse.json({ error: "completed должен быть boolean" }, { status: 400 });
    }

    const list = await Storage.getFeedbackRequests();
    const index = list.findIndex((x) => x.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }
    list[index] = { ...list[index], completed };
    await Storage.setFeedbackRequests(list);
    return NextResponse.json(list[index]);
  } catch {
    return NextResponse.json({ error: "Не удалось обновить заявку" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const list = await Storage.getFeedbackRequests();
    const item = list.find((x) => x.id === id);
    if (!item) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }
    const next = list.filter((x) => x.id !== id);
    await Storage.setFeedbackRequests(next);
    await removeAttachmentFiles(item.attachments.map((a) => a.url));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Не удалось удалить заявку" }, { status: 500 });
  }
}
