"use client";

import { useMemo, useState } from "react";
import type { FeedbackRequest } from "@/lib/types";
import { Button } from "@/components/ui/Button";

type Props = {
  items: FeedbackRequest[];
  onChanged: () => Promise<void>;
};

type Filter = "all" | "active" | "done";

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function FeedbackInbox({ items, onChanged }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "active") return items.filter((x) => !x.completed);
    if (filter === "done") return items.filter((x) => x.completed);
    return items;
  }, [items, filter]);

  async function toggleCompleted(item: FeedbackRequest) {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/feedback/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !item.completed }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Не удалось обновить");
      }
      await onChanged();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Ошибка");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: FeedbackRequest) {
    if (!confirm("Удалить заявку и файлы ТЗ с диска?")) return;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/feedback/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Не удалось удалить");
      }
      await onChanged();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Ошибка");
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/40 py-12 text-center text-sm text-zinc-500">
        Заявок пока нет — они появятся после отправки формы на главной странице.
      </p>
    );
  }

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "Все" },
    { id: "active", label: "Активные" },
    { id: "done", label: "Выполненные" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t.id}
            type="button"
            variant={filter === t.id ? "primary" : "secondary"}
            className={filter === t.id ? "" : "border-zinc-800 bg-transparent text-zinc-500 hover:text-zinc-200"}
            onClick={() => setFilter(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-zinc-500">В этой категории заявок нет.</p>
      ) : (
        <ul className="space-y-6">
          {filtered.map((item) => (
            <li
              key={item.id}
              className={`rounded-2xl border p-6 shadow-inner shadow-black/20 ${
                item.completed
                  ? "border-zinc-800/60 bg-zinc-950/40 opacity-90"
                  : "border-zinc-800 bg-zinc-900/25"
              }`}
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800/80 pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-zinc-100">{item.name}</p>
                    {item.completed ? (
                      <span className="rounded-full border border-emerald-900/50 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                        Выполнено
                      </span>
                    ) : (
                      <span className="rounded-full border border-orange-900/40 bg-orange-950/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-orange-400">
                        Новая
                      </span>
                    )}
                  </div>
                  <a href={`mailto:${item.email}`} className="text-sm text-orange-500 hover:underline">
                    {item.email}
                  </a>
                  {item.messenger ? (
                    <p className="mt-1 font-mono text-xs text-zinc-500">{item.messenger}</p>
                  ) : null}
                </div>
                <time className="shrink-0 text-xs uppercase tracking-wider text-zinc-600">
                  {formatDate(item.createdAt)}
                </time>
              </div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Бюджет</p>
              <p className="mb-4 text-sm text-zinc-200">{item.budget}</p>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Задача</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-400">{item.proposal}</p>
              {item.attachments.length > 0 ? (
                <div className="mt-4 border-t border-zinc-800/80 pt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Вложения</p>
                  <ul className="flex flex-wrap gap-2">
                    {item.attachments.map((a) => (
                      <li key={a.url}>
                        <a
                          href={a.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-orange-500/40 hover:text-orange-300"
                        >
                          {a.originalName}
                          <span className="ml-2 text-zinc-600">{(a.size / 1024).toFixed(0)} КБ</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-800/60 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={busyId === item.id}
                  onClick={() => void toggleCompleted(item)}
                >
                  {item.completed ? "Вернуть в активные" : "В выполненные"}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={busyId === item.id}
                  onClick={() => void remove(item)}
                >
                  Удалить
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
