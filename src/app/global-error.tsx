"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import { AppErrorPage } from "@/components/Layout/AppErrorPage";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ru" className="h-full">
      <body
        className={`${inter.className} min-h-dvh overflow-x-hidden bg-[#050505] text-zinc-300 antialiased selection:bg-red-900 selection:text-white`}
      >
        <div className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.45)_100%)]" />
        <div className="relative z-10">
          <AppErrorPage
            error={error}
            reset={reset}
            primaryHref="/?section=hero"
            primaryLabel="На главную"
          />
        </div>
      </body>
    </html>
  );
}
