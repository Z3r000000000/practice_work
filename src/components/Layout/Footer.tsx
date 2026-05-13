import type { Profile } from "@/lib/types";

type Props = {
  profile: Pick<Profile, "fullName" | "contacts">;
  /** Компактный вид под макет без прокрутки всей страницы */
  compact?: boolean;
};

function IconMail({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16v12H4V6zm0 0 8 6 8-6" />
    </svg>
  );
}

function IconGithub({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2C6.48 2 2 6.58 2 12.02c0 4.42 2.87 8.17 6.84 9.49.5.09.68-.22.68-.48 0-.24-.01-.87-.01-1.7-2.78.62-3.37-1.35-3.37-1.35-.45-1.16-1.11-1.47-1.11-1.47-.91-.63.07-.62.07-.62 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0112 6.8c.85.004 1.71.11 2.51.32 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .27.18.58.69.48A10.01 10.01 0 0022 12.02C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

function IconTelegram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M21.94 4.23a1.44 1.44 0 00-1.48-1.23L2.5 10.89c-1.12.45-1.12 1.08-.2 1.35l4.95 1.55 1.9 5.82c.24.73.12 1.02.86 1.02.56 0 .81-.26 1.12-.57l2.62-2.54 5.45 4c1 .55 1.72.26 1.97-.91l3.57-16.82c.32-1.28-.48-1.97-1.4-1.58zM17.07 7.3l-9.8 6.16c-.93.58-.9 1.1-.16 1.4l2.5.78 5.7-3.58c.27-.16.52-.07.31.11l-4.62 4.18-.18 3.52c-.26.27-.51.12-.3-.17l1.1-3.25 5.45-5.15z" />
    </svg>
  );
}

const iconWrap =
  "inline-flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 text-zinc-400 transition hover:border-orange-500/40 hover:text-orange-400 hover:shadow-[0_0_20px_rgba(234,88,12,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/30";

export function Footer({ profile, compact }: Props) {
  return (
    <footer
      className={`shrink-0 border-t border-zinc-900 bg-zinc-950/90 ${compact ? "py-6" : "py-16"}`}
    >
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
        <h3
          className={`font-bold uppercase tracking-[0.35em] text-zinc-100 ${compact ? "mb-4 text-base" : "mb-8 text-lg"}`}
        >
          На связи
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <a
            href={`mailto:${profile.contacts.email}`}
            className={iconWrap}
            aria-label={`Написать на email: ${profile.contacts.email}`}
            title={profile.contacts.email}
          >
            <IconMail className="h-6 w-6" />
          </a>
          <a
            href={profile.contacts.github}
            target="_blank"
            rel="noreferrer"
            className={iconWrap}
            aria-label="Профиль на GitHub"
            title="GitHub"
          >
            <IconGithub className="h-6 w-6" />
          </a>
          {profile.contacts.telegram ? (
            <a
              href={profile.contacts.telegram}
              target="_blank"
              rel="noreferrer"
              className={iconWrap}
              aria-label="Telegram"
              title="Telegram"
            >
              <IconTelegram className="h-6 w-6" />
            </a>
          ) : null}
        </div>
        <p className={`text-xs uppercase tracking-[0.35em] text-zinc-700 ${compact ? "mt-6" : "mt-14"}`}>
          © {new Date().getFullYear()} {profile.fullName}
        </p>
      </div>
    </footer>
  );
}
