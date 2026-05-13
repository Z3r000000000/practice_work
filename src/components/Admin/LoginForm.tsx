"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const safeNext =
    next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/admin/login")
      ? next
      : "/admin?tab=profile";

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; retryAfterSec?: number };
      if (res.status === 429) {
        setError(
          data.retryAfterSec
            ? `Слишком много попыток. Повторите через ${data.retryAfterSec} с.`
            : (data.error ?? "Слишком много попыток."),
        );
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Не удалось войти");
        return;
      }
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Сеть недоступна. Попробуйте снова.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      className="w-full max-w-sm space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-8 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]"
    >
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-100">Вход в панель</h1>
        <p className="mt-2 text-sm text-zinc-500">Только для владельца сайта. Сессия в защищённой cookie.</p>
      </div>
      {error ? (
        <div className="rounded-lg border border-red-900/50 bg-red-950/40 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      <div>
        <Label htmlFor="password">Пароль</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={1}
          className="mt-1"
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Проверка…" : "Войти"}
      </Button>
    </form>
  );
}
