"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MinimalSiteHeader } from "@/components/Layout/MinimalSiteHeader";
import { ErrorStatePanel } from "@/components/Layout/ErrorStatePanel";
import { SimpleBrandFooter } from "@/components/Layout/SimpleBrandFooter";
import { Button } from "@/components/ui/Button";

const linkSecondaryClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-center text-sm font-semibold text-zinc-100 transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/30 focus-visible:ring-offset-0";

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
  /** Куда ведёт основная ссылка «назад» (главная или панель). */
  primaryHref: string;
  primaryLabel: string;
  /** Дополнительная ссылка справа от основной (например «На сайт» из админки). */
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function AppErrorPage({
  error,
  reset,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const isDev = process.env.NODE_ENV === "development";
  const codeLabel = error.digest ? `Сбой · ${error.digest}` : "Сбой";

  return (
    <div className="flex min-h-dvh flex-col bg-[#050505] text-zinc-300">
      <MinimalSiteHeader />
      <ErrorStatePanel
        code={codeLabel}
        title="Что-то пошло не так"
        description="Не удалось отобразить страницу. Попробуйте ещё раз или вернитесь на главную. Если ошибка повторяется, опишите ситуацию через форму заявки на сайте."
        details={
          isDev ? (
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-red-300/90">
              {error.message}
            </pre>
          ) : null
        }
        actions={
          <>
            <Button type="button" onClick={() => reset()}>
              Повторить
            </Button>
            <Link href={primaryHref} scroll={false} className={linkSecondaryClass}>
              {primaryLabel}
            </Link>
            {secondaryHref && secondaryLabel ? (
              <Link href={secondaryHref} scroll={false} className={linkSecondaryClass}>
                {secondaryLabel}
              </Link>
            ) : null}
          </>
        }
      />
      <SimpleBrandFooter />
    </div>
  );
}
