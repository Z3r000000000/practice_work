import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "CindyNight | Artist & Designer",
  description: "Портфолио 2D-художника и разработчика: визитка, галерея и CMS на JSON",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className="h-full overflow-hidden">
      <body
        className={`${inter.className} h-full min-h-0 overflow-x-hidden overflow-y-hidden bg-[#050505] text-zinc-300 antialiased selection:bg-red-900 selection:text-white`}
      >
        <div className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.45)_100%)]" />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
