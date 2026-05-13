import type { Work } from "@/lib/types";
import { WorkGrid } from "./WorkGrid";

type Props = {
  works: Work[];
};

export function PortfolioSection({ works }: Props) {
  return (
    <section className="mx-auto h-full min-h-0 max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex items-center gap-4 sm:mb-10">
        <h2 className="text-2xl font-bold uppercase tracking-[0.35em] text-zinc-100">Галерея</h2>
        <div className="h-px flex-1 bg-gradient-to-r from-red-900/90 to-transparent" />
      </div>
      <WorkGrid works={works} />
    </section>
  );
}
