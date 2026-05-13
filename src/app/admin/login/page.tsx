import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/Admin/LoginForm";
import { Header } from "@/components/Layout/Header";

export const metadata: Metadata = {
  title: "Вход | CindyNight",
  description: "Авторизация в панели управления портфолио",
};

export default function AdminLoginPage() {
  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-[#050505]">
      <Suspense
        fallback={<div className="h-14 shrink-0 border-b border-zinc-900 bg-[#050505]/90 sm:h-[72px]" aria-hidden />}
      >
        <Header />
      </Suspense>
      <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.5)_100%)]" />
        <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-10">
          <Link
            href="/?section=hero"
            scroll={false}
            className="text-sm font-medium text-zinc-500 underline-offset-4 transition hover:text-orange-400 hover:underline"
          >
            ← На сайт
          </Link>
          <Suspense fallback={<p className="text-sm text-zinc-500">Загрузка формы…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
