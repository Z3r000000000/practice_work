"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { FeedbackRequest, Profile, Work } from "@/lib/types";
import { ProfileEditor } from "@/components/Admin/ProfileEditor";
import { WorksManager } from "@/components/Admin/WorksManager";
import { FeedbackInbox } from "@/components/Admin/FeedbackInbox";

type Tab = "profile" | "works" | "submissions";

function parseTab(raw: string | null): Tab {
  if (raw === "works" || raw === "submissions") return raw;
  return "profile";
}

export function AdminDashboard() {
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));

  const [profile, setProfile] = useState<Profile | null>(null);
  const [works, setWorks] = useState<Work[]>([]);
  const [submissions, setSubmissions] = useState<FeedbackRequest[]>([]);
  const [profileFormKey, setProfileFormKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ text: string; variant: "ok" | "err" } | null>(null);

  const notify = useCallback((text: string, variant: "ok" | "err" = "ok") => {
    setBanner({ text, variant });
    window.setTimeout(() => setBanner(null), 3800);
  }, []);

  const load = useCallback(async () => {
    const [pRes, wRes, fRes] = await Promise.all([
      fetch("/api/profile"),
      fetch("/api/works"),
      fetch("/api/feedback"),
    ]);
    if (!pRes.ok || !wRes.ok) {
      notify("Не удалось загрузить данные", "err");
      return;
    }
    const p = (await pRes.json()) as Profile;
    const w = (await wRes.json()) as Work[];
    setProfile(p);
    setWorks(w);
    if (fRes.ok) {
      setSubmissions((await fRes.json()) as FeedbackRequest[]);
    } else {
      setSubmissions([]);
    }
  }, [notify]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await load();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-4xl flex-col overflow-hidden px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-4 shrink-0 sm:mb-6">
        <h1 className="text-2xl font-black tracking-tight text-zinc-100 sm:text-3xl">Панель управления</h1>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-zinc-500 sm:text-sm">
          Разделы переключаются в шапке. Данные — в{" "}
          <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-orange-400 sm:text-xs">src/data</code>,
          заявки — в{" "}
          <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-orange-400 sm:text-xs">feedback.json</code>
          , ТЗ — в{" "}
          <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-orange-400 sm:text-xs">
            public/uploads/briefs
          </code>
          .
        </p>
      </div>

      {banner ? (
        <div
          className={`mb-4 shrink-0 rounded-xl border px-3 py-2 text-sm sm:mb-6 sm:px-4 sm:py-3 ${
            banner.variant === "ok"
              ? "border-emerald-900/60 bg-emerald-950/40 text-emerald-200"
              : "border-red-900/60 bg-red-950/40 text-red-200"
          }`}
        >
          {banner.text}
        </div>
      ) : null}

      <div className="scrollbar-styled min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1">
        {loading || !profile ? (
          <p className="text-sm text-zinc-500">Загрузка…</p>
        ) : tab === "profile" ? (
          <ProfileEditor
            key={profileFormKey}
            initial={profile}
            onSaved={(next) => {
              setProfile(next);
              setProfileFormKey((k) => k + 1);
            }}
            onMessage={notify}
          />
        ) : tab === "works" ? (
          <WorksManager works={works} onRefresh={load} onMessage={notify} />
        ) : (
          <FeedbackInbox items={submissions} onChanged={load} />
        )}
      </div>
    </div>
  );
}
