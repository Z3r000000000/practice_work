import type { ReactNode } from "react";

type Props = {
  code: string;
  title: string;
  description: string;
  details?: ReactNode;
  actions: ReactNode;
};

export function ErrorStatePanel({ code, title, description, details, actions }: Props) {
  return (
    <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.5)_100%)]" />
      <div className="relative z-10 mx-auto w-full max-w-lg text-center">
        <p className="mb-6 inline-block rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-1 font-mono text-xs uppercase tracking-[0.2em] text-orange-400/90">
          {code}
        </p>
        <h1 className="mb-4 text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">{title}</h1>
        <p className="mb-8 text-sm leading-relaxed text-zinc-500 sm:text-base">{description}</p>
        {details ? <div className="mb-8 rounded-xl border border-zinc-800/80 bg-zinc-950/50 p-4 text-left">{details}</div> : null}
        <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:justify-center">
          {actions}
        </div>
      </div>
    </main>
  );
}
