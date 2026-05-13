"use client";

import { AppErrorPage } from "@/components/Layout/AppErrorPage";

export default function AdminError({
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
      primaryHref="/admin?tab=profile"
      primaryLabel="В панель"
      secondaryHref="/?section=hero"
      secondaryLabel="На сайт"
    />
  );
}
