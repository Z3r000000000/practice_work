"use client";

import { FormEvent, useMemo, useState } from "react";
import type { Work } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import { validateWorkPayload } from "@/lib/validation";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

type Props = {
  works: Work[];
  onRefresh: () => Promise<void>;
  onMessage: (text: string, variant?: "ok" | "err") => void;
};

type Draft = {
  id?: string;
  title: string;
  description: string;
  category: string;
  image: string;
  link: string;
  createdAt: string;
};

const emptyDraft = (): Draft => ({
  title: "",
  description: "",
  category: "",
  image: "/globe.svg",
  link: "",
  createdAt: todayISO(),
});

export function WorksManager({ works, onRefresh, onMessage }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...works].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [works],
  );

  function startCreate() {
    setDraft(emptyDraft());
  }

  function startEdit(work: Work) {
    setDraft({
      id: work.id,
      title: work.title,
      description: work.description,
      category: work.category,
      image: work.image,
      link: work.link ?? "",
      createdAt: work.createdAt,
    });
  }

  function cancelDraft() {
    setDraft(null);
  }

  async function onUploadFile(file: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Загрузка не удалась");
      if (data.url) {
        setDraft((d) => (d ? { ...d, image: data.url! } : d));
        onMessage("Изображение загружено", "ok");
      }
    } catch (e) {
      onMessage(e instanceof Error ? e.message : "Ошибка загрузки", "err");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const payload = {
      title: draft.title,
      description: draft.description,
      category: draft.category,
      image: draft.image,
      link: draft.link.trim() || undefined,
      createdAt: draft.createdAt,
    };
    const v = validateWorkPayload(payload);
    if (v) {
      onMessage(v, "err");
      return;
    }
    try {
      if (draft.id) {
        const res = await fetch(`/api/works/${draft.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error ?? "Не удалось обновить");
        }
        onMessage("Работа обновлена", "ok");
      } else {
        const res = await fetch("/api/works", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error ?? "Не удалось создать");
        }
        onMessage("Работа добавлена", "ok");
      }
      setDraft(null);
      await onRefresh();
    } catch (err) {
      onMessage(err instanceof Error ? err.message : "Ошибка", "err");
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Удалить эту работу?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/works/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Не удалось удалить");
      }
      onMessage("Работа удалена", "ok");
      if (draft?.id === id) setDraft(null);
      await onRefresh();
    } catch (e) {
      onMessage(e instanceof Error ? e.message : "Ошибка", "err");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" onClick={startCreate} disabled={draft !== null && !draft.id}>
          Новая работа
        </Button>
        {draft ? (
          <Button type="button" variant="ghost" onClick={cancelDraft}>
            Закрыть форму
          </Button>
        ) : null}
      </div>

      {draft ? (
        <form
          onSubmit={onSubmit}
          className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6 shadow-inner shadow-black/40"
        >
          <p className="text-sm font-semibold text-zinc-300">
            {draft.id ? "Редактирование работы" : "Новая работа"}
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="w-title">Название</Label>
              <Input
                id="w-title"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="w-desc">Описание</Label>
              <Textarea
                id="w-desc"
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                required
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="w-cat">Категория</Label>
              <Input
                id="w-cat"
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="w-date">Дата (YYYY-MM-DD)</Label>
              <Input
                id="w-date"
                value={draft.createdAt}
                onChange={(e) => setDraft({ ...draft, createdAt: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="w-link">Ссылка (необязательно)</Label>
              <Input
                id="w-link"
                type="url"
                value={draft.link}
                onChange={(e) => setDraft({ ...draft, link: e.target.value })}
                placeholder="https://"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="w-image">URL превью</Label>
              <Input
                id="w-image"
                value={draft.image}
                onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="w-file">Загрузить изображение</Label>
              <Input
                id="w-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                disabled={uploading}
                onChange={(e) => void onUploadFile(e.target.files?.[0] ?? null)}
              />
              <p className="mt-1 text-xs text-zinc-600">
                JPEG, PNG, WebP, GIF или SVG до 5 МБ. После загрузки URL подставится автоматически.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={uploading}>
              {draft.id ? "Сохранить изменения" : "Добавить работу"}
            </Button>
            <Button type="button" variant="ghost" onClick={cancelDraft}>
              Отмена
            </Button>
          </div>
        </form>
      ) : null}

      <ul className="space-y-4">
        {sorted.map((work) => (
          <li
            key={work.id}
            className="flex flex-col gap-4 rounded-xl border border-zinc-800/90 bg-zinc-900/30 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-100">{work.title}</p>
              <p className="text-xs uppercase tracking-wider text-orange-500/90">
                {work.category} · {work.createdAt}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{work.description}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button type="button" variant="secondary" onClick={() => startEdit(work)}>
                Изменить
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={busyId === work.id}
                onClick={() => void onDelete(work.id)}
              >
                Удалить
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
