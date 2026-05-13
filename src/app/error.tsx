"use client";

import { AppErrorPage } from "@/components/Layout/AppErrorPage";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppErrorPage
      error={error}
      reset={reset}
      primaryHref="/?section=hero"
      primaryLabel="На главную"
    />
  );
}
