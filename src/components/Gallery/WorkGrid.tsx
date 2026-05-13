import type { Work } from "@/lib/types";
import { WorkCard } from "./WorkCard";

type Props = {
  works: Work[];
};

export function WorkGrid({ works }: Props) {
  if (works.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 py-16 text-center text-sm text-zinc-500">
        Работы скоро появятся. Немного терпения, пожалуйста :3
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
      {works.map((work) => (
        <div
          key={work.id}
          className="transition duration-300 hover:-translate-y-1 hover:transform"
        >
          <WorkCard work={work} />
        </div>
      ))}
    </div>
  );
}
