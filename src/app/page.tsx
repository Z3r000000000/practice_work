import { Suspense } from "react";
import { Storage } from "@/lib/storage";
import { Header } from "@/components/Layout/Header";
import { Footer } from "@/components/Layout/Footer";
import { HomeShell } from "@/components/Layout/HomeShell";

export default async function HomePage() {
  const profile = await Storage.getProfile();
  const works = await Storage.getWorks();

  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden">
      <Suspense
        fallback={<div className="h-14 shrink-0 border-b border-zinc-900 bg-[#050505]/90 sm:h-[72px]" aria-hidden />}
      >
        <Header />
      </Suspense>
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">Загрузка…</div>
          }
        >
          <HomeShell profile={profile} works={works} />
        </Suspense>
      </main>
      <Footer profile={profile} compact />
    </div>
  );
}
