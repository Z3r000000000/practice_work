import { NextResponse } from "next/server";
import { Storage } from "@/lib/storage";
import type { Work } from "@/lib/types";
import { validateWorkPayload } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

function isWorkUpdate(value: unknown): value is Omit<Work, "id"> {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.title === "string" &&
    typeof o.description === "string" &&
    typeof o.image === "string" &&
    typeof o.category === "string" &&
    typeof o.createdAt === "string" &&
    (o.link === undefined || typeof o.link === "string")
  );
}

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const works = await Storage.getWorks();
    const work = works.find((w) => w.id === id);
    if (!work) {
      return NextResponse.json({ error: "Работа не найдена" }, { status: 404 });
    }
    return NextResponse.json(work);
  } catch {
    return NextResponse.json({ error: "Ошибка чтения" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const body: unknown = await request.json();
    if (!isWorkUpdate(body)) {
      return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
    }
    const works = await Storage.getWorks();
    const index = works.findIndex((w) => w.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Работа не найдена" }, { status: 404 });
    }
    const updated: Work = {
      id,
      title: body.title.trim(),
      description: body.description.trim(),
      image: body.image.trim(),
      category: body.category.trim(),
      createdAt: body.createdAt.trim(),
      link: body.link?.trim() || undefined,
    };
    const err = validateWorkPayload(updated);
    if (err) return NextResponse.json({ error: err }, { status: 400 });
    works[index] = updated;
    await Storage.setWorks(works);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Не удалось обновить" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const works = await Storage.getWorks();
    const next = works.filter((w) => w.id !== id);
    if (next.length === works.length) {
      return NextResponse.json({ error: "Работа не найдена" }, { status: 404 });
    }
    await Storage.setWorks(next);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Не удалось удалить" }, { status: 500 });
  }
}
