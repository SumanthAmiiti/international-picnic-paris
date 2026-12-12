"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  ShoppingBasket,
} from "lucide-react";
import { EVENT_CONFIG } from "@/lib/constants";
import { TiltGlassCard } from "./TiltGlassCard";

const WHAT_TO_BRING = [
  "A food item, pastry, fruit, or snack from your country to share (homemade or store-bought)",
  "A warm coat, scarf, or small picnic blanket for a cozy December evening",
  "Napkins or reusable cups/utensils if your dish needs serving",
  "A quick allergy note if your snack contains nuts, dairy, gluten, or meat",
  "An open heart and a story from home",
];

export function EventDetailsSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="details"
      aria-labelledby="details-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#d6293a] uppercase">
            Event Details
          </p>
          <h2
            id="details-heading"
            className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            When, where & what to bring
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Exact pin drops inside the WhatsApp community 30 minutes before we
            gather so you can walk straight to our blankets.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left details column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col gap-6 lg:col-span-5"
          >
            <TiltGlassCard className="p-6 sm:p-7">
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f6d98a]/30 bg-[#f6d98a]/10 text-[#f6d98a]">
                    <Calendar className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Date
                    </p>
                    <p className="mt-0.5 text-lg font-semibold text-white">
                      {EVENT_CONFIG.dateLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#38bdf8]/30 bg-[#38bdf8]/10 text-[#38bdf8]">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Time
                    </p>
                    <p className="mt-0.5 text-lg font-semibold text-white">
                      {EVENT_CONFIG.timeLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d6293a]/40 bg-[#d6293a]/15 text-[#ff7080]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Venue
                    </p>
                    <p className="mt-0.5 text-lg font-semibold text-white">
                      {EVENT_CONFIG.venueName}
                    </p>
                    <p className="text-sm text-slate-300">
                      {EVENT_CONFIG.venueSublabel}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <a
                  href={EVENT_CONFIG.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>Get directions</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                </a>
              </div>
            </TiltGlassCard>

            <TiltGlassCard className="p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <ShoppingBasket
                  className="h-5 w-5 text-[#f6d98a]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-xl font-bold text-white">
                  What to bring
                </h3>
              </div>
              <ul className="mt-4 space-y-3">
                {WHAT_TO_BRING.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#f6d98a]"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </TiltGlassCard>
          </motion.div>

          {/* Right Google Maps embed */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <div className="gradient-border-card flex h-full min-h-[380px] flex-col overflow-hidden p-2 sm:min-h-[480px]">
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#0b132b]">
                <iframe
                  title="Google Maps location for Eiffel Tower, Paris"
                  src={EVENT_CONFIG.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full min-h-[360px] w-full border-0 sm:min-h-[460px]"
                  allowFullScreen
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-xs text-slate-300">
                <span>
                  Metro: Bir-Hakeim (Line 6) · Trocadéro (Lines 6 & 9) · École
                  Militaire (Line 8)
                </span>
                <span className="font-medium text-[#f6d98a]">
                  Free entry · All welcome
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
