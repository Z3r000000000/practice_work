import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { Storage } from "@/lib/storage";
import type { Work } from "@/lib/types";
import { validateWorkPayload } from "@/lib/validation";

function isWorkPayload(value: unknown): value is Omit<Work, "id"> {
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

export async function GET() {
  try {
    const works = await Storage.getWorks();
    return NextResponse.json(works);
  } catch {
    return NextResponse.json({ error: "Не удалось прочитать работы" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!isWorkPayload(body)) {
      return NextResponse.json({ error: "Некорректные данные работы" }, { status: 400 });
    }
    const works = await Storage.getWorks();
    const work: Work = {
      id: randomUUID(),
      title: body.title.trim(),
      description: body.description.trim(),
      image: body.image.trim(),
      category: body.category.trim(),
      createdAt: body.createdAt.trim(),
      link: body.link?.trim() || undefined,
    };
    const err = validateWorkPayload(work);
    if (err) return NextResponse.json({ error: err }, { status: 400 });
    works.unshift(work);
    await Storage.setWorks(works);
    return NextResponse.json(work, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Не удалось создать работу" }, { status: 500 });
  }
}
