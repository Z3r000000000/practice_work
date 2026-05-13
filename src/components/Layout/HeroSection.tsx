import type { Profile } from "@/lib/types";

type Props = {
  profile: Profile;
};

export function HeroSection({ profile }: Props) {
  return (
    <section className="relative flex min-h-full flex-col justify-center overflow-hidden border-b border-zinc-900/60 px-4 py-10 sm:px-6 sm:py-14">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: "url(https://www.transparenttextures.com/patterns/dark-matter.png)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-4xl px-2 py-6 text-center sm:px-6 sm:py-10">
        <h1 className="mb-4 text-5xl font-black uppercase tracking-tighter text-zinc-100 drop-shadow-[0_0_18px_rgba(255,255,255,0.08)] sm:text-7xl md:text-8xl">
          {profile.fullName.toUpperCase()}
        </h1>
        <p className="mb-6 font-mono text-sm uppercase tracking-[0.35em] text-red-700 sm:text-base md:text-lg">
          {profile.role}
        </p>
        <p className="mx-auto max-w-2xl text-base italic leading-relaxed text-zinc-500 sm:text-lg">
          &ldquo;{profile.bio}&rdquo;
        </p>
        <div className="mx-auto mt-12 flex max-w-2xl flex-wrap justify-center gap-2">
          {profile.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-zinc-800 bg-zinc-900/40 px-3 py-1 text-xs font-medium uppercase tracking-wider text-zinc-400"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
