import type { Metadata } from "next";
import Link from "next/link";
import { Storage } from "@/lib/storage";
import { MinimalSiteHeader } from "@/components/Layout/MinimalSiteHeader";
import { ErrorStatePanel } from "@/components/Layout/ErrorStatePanel";
import { Footer } from "@/components/Layout/Footer";

export const metadata: Metadata = {
  title: "Страница не найдена | CindyNight",
  description: "Запрошенный адрес не существует на этом сайте.",
};

const linkPrimaryClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(234,88,12,0.25)] transition hover:bg-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 focus-visible:ring-offset-0";

const linkSecondaryClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/30 focus-visible:ring-offset-0";

export default async function NotFound() {
  const profile = await Storage.getProfile();

  return (
    <div className="flex min-h-dvh flex-col overflow-hidden bg-[#050505] text-zinc-300">
      <MinimalSiteHeader />
      <ErrorStatePanel
        code="404"
        title="Страница не найдена"
        description="Такого адреса нет или ссылка устарела. Проверьте URL или вернитесь на главную."
        actions={
          <>
            <Link href="/?section=hero" scroll={false} className={linkPrimaryClass}>
              На главную
            </Link>
            <Link href="/?section=feedback" scroll={false} className={linkSecondaryClass}>
              Оставить заявку
            </Link>
          </>
        }
      />
      <Footer profile={profile} compact />
    </div>
  );
}
