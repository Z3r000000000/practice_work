import { NextResponse } from "next/server";
import { Storage } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { validateProfileBusiness } from "@/lib/validation";

function isProfile(value: unknown): value is Profile {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  const c = o.contacts as Record<string, unknown> | null;
  if (
    typeof o.fullName !== "string" ||
    typeof o.role !== "string" ||
    typeof o.bio !== "string" ||
    !Array.isArray(o.skills) ||
    !o.skills.every((s) => typeof s === "string") ||
    typeof c !== "object" ||
    c === null ||
    typeof c.email !== "string" ||
    typeof c.github !== "string"
  ) {
    return false;
  }
  if (c.telegram !== undefined && typeof c.telegram !== "string") return false;
  return true;
}

export async function GET() {
  try {
    const profile = await Storage.getProfile();
    return NextResponse.json(profile);
  } catch {
    return NextResponse.json({ error: "Не удалось прочитать профиль" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!isProfile(body)) {
      return NextResponse.json({ error: "Некорректные данные профиля" }, { status: 400 });
    }
    const businessErr = validateProfileBusiness(body);
    if (businessErr) {
      return NextResponse.json({ error: businessErr }, { status: 400 });
    }
    await Storage.setProfile(body);
    return NextResponse.json(body);
  } catch {
    return NextResponse.json({ error: "Не удалось сохранить профиль" }, { status: 500 });
  }
}
