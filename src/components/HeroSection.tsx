"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Clock, MapPin, ArrowDown, Sparkles } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/constants";

const EiffelTower3D = dynamic(
  () => import("./EiffelTower3D").then((m) => m.EiffelTower3D),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center"
      >
        <div className="h-64 w-64 animate-pulse rounded-full bg-[radial-gradient(circle,rgba(246,217,138,0.22),transparent_70%)]" />
      </div>
    ),
  }
);

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: "upcoming" | "live" | "ended";
}

function computeCountdown(): CountdownState {
  const now = Date.now();
  const start = new Date(EVENT_CONFIG.startIso).getTime();
  const end = new Date(EVENT_CONFIG.endIso).getTime();

  if (now >= start && now <= end) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: "live" };
  }
  if (now > end) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: "ended" };
  }

  const diff = Math.max(0, start - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, status: "upcoming" };
}

export function HeroSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setCountdown(computeCountdown());
    }, 0);
    const id = window.setInterval(() => {
      setCountdown(computeCountdown());
    }, 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(id);
    };
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      {/* Layered Parisian night atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -left-24 top-16 h-96 w-96 rounded-full bg-[#3b82f6]/15 blur-[130px]" />
        <div className="absolute right-0 top-24 h-[28rem] w-[28rem] rounded-full bg-[#f6d98a]/12 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[#d6293a]/12 blur-[130px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.08),transparent_60%)]" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
        {/* Left copy + countdown */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="lg:col-span-7"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f6d98a]/30 bg-[#f6d98a]/10 px-3.5 py-1.5 text-xs font-medium tracking-wider text-[#f6d98a] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Free Community Gathering · Open to Every Country</span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            International Picnic{" "}
            <span className="bg-gradient-to-r from-[#f6d98a] via-[#fff1c2] to-[#38bdf8] bg-clip-text text-transparent">
              Paris
            </span>
          </h1>

          <p className="mt-4 font-display text-xl italic text-[#f6d98a] sm:text-2xl">
            “{EVENT_CONFIG.tagline}”
          </p>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {EVENT_CONFIG.description}
          </p>

          {/* Event quick pills */}
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 text-sm text-slate-200 backdrop-blur-md">
              <Calendar className="h-4 w-4 text-[#f6d98a]" aria-hidden="true" />
              <span>{EVENT_CONFIG.dateLabel}</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 text-sm text-slate-200 backdrop-blur-md">
              <Clock className="h-4 w-4 text-[#38bdf8]" aria-hidden="true" />
              <span>{EVENT_CONFIG.timeLabel}</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 text-sm text-slate-200 backdrop-blur-md">
              <MapPin className="h-4 w-4 text-[#d6293a]" aria-hidden="true" />
              <span>{EVENT_CONFIG.venueName}</span>
            </div>
          </div>

          {/* Live Countdown to 16 Dec 2026 5:00 PM Europe/Paris */}
          <div className="mt-7" aria-live="polite">
            <p className="mb-2.5 text-xs font-semibold tracking-widest text-slate-400 uppercase">
              Countdown to 16 Dec 2026 · 5:00 PM Paris Time
            </p>

            {countdown?.status === "live" ? (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200">
                The picnic is happening right now at the Eiffel Tower!
              </div>
            ) : countdown?.status === "ended" ? (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#f6d98a]/30 bg-white/5 px-5 py-3 text-sm font-medium text-slate-200">
                Thank you for sharing food and stories with us in Paris.
              </div>
            ) : (
              <div className="grid max-w-md grid-cols-4 gap-2.5 sm:gap-3">
                {[
                  { label: "Days", value: countdown ? pad(countdown.days) : "--" },
                  { label: "Hours", value: countdown ? pad(countdown.hours) : "--" },
                  { label: "Mins", value: countdown ? pad(countdown.minutes) : "--" },
                  { label: "Secs", value: countdown ? pad(countdown.seconds) : "--" },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl border border-white/12 bg-[#0d1736]/80 px-2 py-3 text-center shadow-inner backdrop-blur-md sm:px-3"
                  >
                    <div className="font-mono text-2xl font-bold tabular-nums text-[#f6d98a] sm:text-3xl">
                      {unit.value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#register"
              className="cta-glow inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#d6293a] via-[#e2613b] to-[#f6d98a] px-7 py-3.5 text-base font-semibold text-[#070d1f] transition hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
            >
              <span>Register now</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#details"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-[#f6d98a]/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
            >
              <span>Location & directions</span>
            </a>
          </div>
        </motion.div>

        {/* Right 3D Eiffel Tower */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.12 }}
          className="relative h-[380px] w-full sm:h-[460px] lg:col-span-5 lg:h-[560px]"
        >
          <EiffelTower3D reducedMotion={prefersReducedMotion} />
          <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs text-slate-400">
            Interactive 3D · Move cursor or tilt device
          </p>
        </motion.div>
      </div>
    </section>
  );
}
