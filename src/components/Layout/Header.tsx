"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";

const HOME_SECTIONS = [
  { id: "hero", label: "Hero", href: "/?section=hero" },
  { id: "portfolio", label: "Портфолио", href: "/?section=portfolio" },
  { id: "feedback", label: "Заявка", href: "/?section=feedback" },
] as const;

const ADMIN_TABS = [
  { id: "profile", label: "Профиль", href: "/admin?tab=profile" },
  { id: "works", label: "Работы", href: "/admin?tab=works" },
  { id: "submissions", label: "Заявки", href: "/admin?tab=submissions" },
] as const;

function navLinkClass(active: boolean) {
  return [
    "rounded-lg px-3 py-2 text-sm font-medium transition whitespace-nowrap",
    active ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200",
  ].join(" ");
}

export function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isAdminLogin = pathname === "/admin/login";
  const isAdminApp = pathname === "/admin";

  const homeSection = searchParams.get("section") ?? "hero";
  const activeHome =
    homeSection === "portfolio" || homeSection === "feedback" ? homeSection : "hero";

  const adminTab = searchParams.get("tab") ?? "profile";
  const activeAdmin =
    adminTab === "works" || adminTab === "submissions" ? adminTab : "profile";

  const logoHref = isAdminApp ? "/admin?tab=profile" : "/?section=hero";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/admin/login");
  }

  return (
    <header className="shrink-0 border-b border-zinc-900/80 bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 shrink-0 items-center">
          <Link href={logoHref} scroll={false} className="group flex items-baseline gap-2">
            <span className="font-black tracking-tight text-zinc-100 transition group-hover:text-orange-400">
              CindyNight
            </span>
            <span className="hidden text-xs font-medium uppercase tracking-[0.25em] text-zinc-600 sm:inline">
              {isAdminApp ? "admin" : "portfolio"}
            </span>
          </Link>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
          {pathname === "/" ? (
            <nav className="flex flex-wrap items-center justify-end gap-1">
              {HOME_SECTIONS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  scroll={false}
                  className={navLinkClass(activeHome === item.id)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}

          {isAdminApp ? (
            <nav className="flex flex-wrap items-center justify-end gap-1">
              {ADMIN_TABS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  scroll={false}
                  className={navLinkClass(activeAdmin === item.id)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}

          {isAdminLogin ? (
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Вход</span>
          ) : null}

          {isAdminApp ? (
            <>
              <span className="hidden h-6 w-px bg-zinc-800 sm:block" aria-hidden />
              <Link
                href="/?section=hero"
                scroll={false}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-200"
              >
                На сайт
              </Link>
              <Button
                type="button"
                variant="ghost"
                className="shrink-0 text-zinc-500 hover:text-zinc-200"
                onClick={() => void logout()}
              >
                Выйти
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
