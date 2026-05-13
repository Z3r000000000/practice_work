import Link from "next/link";

/** Упрощённая шапка для страниц ошибок и 404 (без зависимости от маршрута). */
export function MinimalSiteHeader() {
  return (
    <header className="shrink-0 border-b border-zinc-900/80 bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/?section=hero" scroll={false} className="group flex items-baseline gap-2">
          <span className="font-black tracking-tight text-zinc-100 transition group-hover:text-orange-400">
            CindyNight
          </span>
          <span className="hidden text-xs font-medium uppercase tracking-[0.25em] text-zinc-600 sm:inline">
            portfolio
          </span>
        </Link>
      </div>
    </header>
  );
}
