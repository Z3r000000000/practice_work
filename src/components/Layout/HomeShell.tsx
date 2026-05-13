"use client";

import { useSearchParams } from "next/navigation";
import type { Profile, Work } from "@/lib/types";
import { HeroSection } from "@/components/Layout/HeroSection";
import { PortfolioSection } from "@/components/Gallery/PortfolioSection";
import { FeedbackSection } from "@/components/Feedback/FeedbackSection";

type Section = "hero" | "portfolio" | "feedback";

function parseSection(raw: string | null): Section {
  if (raw === "portfolio" || raw === "feedback") return raw;
  return "hero";
}

type Props = {
  profile: Profile;
  works: Work[];
};

export function HomeShell({ profile, works }: Props) {
  const searchParams = useSearchParams();
  const section = parseSection(searchParams.get("section"));

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="scrollbar-styled min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1">
        {section === "hero" ? <HeroSection profile={profile} /> : null}
        {section === "portfolio" ? <PortfolioSection works={works} /> : null}
        {section === "feedback" ? <FeedbackSection /> : null}
      </div>
    </div>
  );
}
