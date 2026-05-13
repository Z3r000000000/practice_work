import Image from "next/image";
import type { Work } from "@/lib/types";

function WorkMedia({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  if (src.endsWith(".svg")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={className} />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
      className={className}
    />
  );
}

type Props = {
  work: Work;
};

export function WorkCard({ work }: Props) {
  const inner = (
    <>
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
        <WorkMedia
          src={work.image}
          alt={work.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-500">
            {work.category}
          </span>
          <span className="shrink-0 text-xs text-zinc-500">{work.createdAt}</span>
        </div>
        <h3 className="mb-2 text-xl font-bold text-zinc-100">{work.title}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-zinc-400">{work.description}</p>
      </div>
    </>
  );

  if (work.link) {
    return (
      <a
        href={work.link}
        target="_blank"
        rel="noreferrer"
        className="group block overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 transition hover:border-orange-500/45 hover:shadow-[0_0_0_1px_rgba(249,115,22,0.15)]"
      >
        {inner}
      </a>
    );
  }

  return (
    <article className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40 transition hover:border-orange-500/45">
      {inner}
    </article>
  );
}
