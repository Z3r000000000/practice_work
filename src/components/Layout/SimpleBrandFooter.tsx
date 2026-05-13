import Link from "next/link";

/** Футер без загрузки профиля — для клиентских error/global-error. */
export function SimpleBrandFooter() {
  return (
    <footer className="shrink-0 border-t border-zinc-900 bg-zinc-950/90 py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-3 px-4 text-center sm:flex-row sm:gap-10 sm:px-6">
        <p className="text-xs uppercase tracking-[0.35em] text-zinc-600">© {new Date().getFullYear()} CindyNight</p>
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-zinc-500">
          <Link href="/?section=hero" scroll={false} className="transition hover:text-orange-400">
            На главную
          </Link>
          <Link href="/?section=feedback" scroll={false} className="transition hover:text-orange-400">
            Заявка
          </Link>
        </div>
      </div>
    </footer>
  );
}
