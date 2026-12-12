"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Sparkles, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#expect", label: "What to Expect" },
  { href: "#gallery", label: "Gallery" },
  { href: "#details", label: "Details" },
  { href: "#community", label: "WhatsApp" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/12 bg-[#070d1f]/75 px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6"
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-wide text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#d6293a] via-[#f6d98a] to-[#3b82f6] p-[1px]">
            <span className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#070d1f]">
              <Sparkles className="h-4 w-4 text-[#f6d98a]" aria-hidden="true" />
            </span>
          </span>
          <span className="font-display text-base tracking-tight sm:text-lg">
            International Picnic <span className="text-[#f6d98a]">Paris</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition hover:text-[#f6d98a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#register"
            className="rounded-xl bg-gradient-to-r from-[#d6293a] via-[#e2553a] to-[#f6d98a] px-4 py-2 text-sm font-semibold text-[#070d1f] shadow-md transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
          >
            Register now
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav-menu"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div
          id="mobile-nav-menu"
          className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/12 bg-[#0b1430]/95 p-4 shadow-2xl backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-[#f6d98a]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#register"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-xl bg-gradient-to-r from-[#d6293a] to-[#f6d98a] px-4 py-2.5 text-center text-sm font-semibold text-[#070d1f]"
            >
              Register now
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
