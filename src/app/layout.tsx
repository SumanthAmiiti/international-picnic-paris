import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { EVENT_CONFIG } from "@/lib/constants";

const playfair = localFont({
  src: [
    {
      path: "./fonts/playfair-display-latin-wght-normal.woff2",
      style: "normal",
      weight: "400 900",
    },
    {
      path: "./fonts/playfair-display-latin-wght-italic.woff2",
      style: "italic",
      weight: "400 900",
    },
  ],
  variable: "--font-playfair",
  display: "swap",
});

const inter = localFont({
  src: [
    {
      path: "./fonts/inter-latin-wght-normal.woff2",
      style: "normal",
      weight: "100 900",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT_CONFIG.name} · 16 December 2026 · Eiffel Tower`,
  description:
    "Sit together. Share your food. Share your stories. Free international community picnic under the Eiffel Tower in Paris on Wednesday, 16 December 2026 (5:00 PM – 8:00 PM).",
  openGraph: {
    title: EVENT_CONFIG.name,
    description: `${EVENT_CONFIG.tagline} Join people from every country on Wednesday, 16 December 2026 at the Eiffel Tower, Paris.`,
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#070d1f",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#070d1f] text-slate-100 selection:bg-[#f6d98a]/30 selection:text-[#f6d98a]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#f6d98a] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#070d1f] focus:shadow-lg"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
