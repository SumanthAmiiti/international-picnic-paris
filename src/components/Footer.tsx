import React from "react";
import Link from "next/link";
import { EVENT_CONFIG } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050918] py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
        <div>
          <p className="font-display text-xl font-bold text-white">
            {EVENT_CONFIG.name}
          </p>
          <p className="mt-1 text-sm text-[#f6d98a]">
            Paris · Open to every country
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Organized by{" "}
            <span className="font-medium text-slate-200">
              {EVENT_CONFIG.organizer}
            </span>{" "}
            · {EVENT_CONFIG.dateLabel} · {EVENT_CONFIG.timeLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-slate-300">
          <a
            href="#register"
            className="transition hover:text-[#f6d98a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
          >
            Register
          </a>
          <a
            href={EVENT_CONFIG.whatsappCommunityUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-[#f6d98a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
          >
            WhatsApp Community
          </a>
          <Link
            href="/privacy"
            className="transition hover:text-[#f6d98a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
          >
            Privacy & GDPR
          </Link>
          <Link
            href="/admin"
            className="text-slate-400 transition hover:text-[#f6d98a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
