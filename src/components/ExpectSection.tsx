"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Globe2,
  MessageCircleHeart,
  RotateCw,
  Sparkles,
  Utensils,
} from "lucide-react";
import { EXPECT_CARDS, type ExpectCardItem } from "@/lib/constants";

const ICON_MAP = {
  utensils: Utensils,
  globe: Globe2,
  message: MessageCircleHeart,
  sparkles: Sparkles,
};

const ACCENT_RING: Record<ExpectCardItem["accent"], string> = {
  gold: "border-[#f6d98a]/35 text-[#f6d98a] bg-[#f6d98a]/10",
  blue: "border-[#38bdf8]/35 text-[#38bdf8] bg-[#38bdf8]/10",
  red: "border-[#d6293a]/40 text-[#ff6b7a] bg-[#d6293a]/15",
  emerald: "border-emerald-400/35 text-emerald-300 bg-emerald-400/10",
};

function FlipCard({
  card,
  index,
  reducedMotion,
}: {
  card: ExpectCardItem;
  index: number;
  reducedMotion: boolean;
}) {
  const [flipped, setFlipped] = useState(false);
  const Icon = ICON_MAP[card.iconName];

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="perspective-1200 h-[330px]"
    >
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        onMouseEnter={() => {
          if (!reducedMotion) setFlipped(true);
        }}
        onMouseLeave={() => {
          if (!reducedMotion) setFlipped(false);
        }}
        aria-pressed={flipped}
        aria-label={`${card.title}: ${card.subtitle}. Click or press Enter to flip card for details.`}
        className="group relative h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6d98a]"
      >
        <div
          className={`preserve-3d relative h-full w-full transition-transform duration-700 ${
            reducedMotion ? "duration-0" : ""
          } ${flipped ? "rotate-y-180" : ""}`}
        >
          {/* Front face */}
          <div className="backface-hidden gradient-border-card absolute inset-0 flex flex-col justify-between p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${ACCENT_RING[card.accent]}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                  <RotateCw className="h-3 w-3" aria-hidden="true" />
                  Flip
                </span>
              </div>

              <p className="mt-6 text-xs font-semibold tracking-widest text-[#f6d98a] uppercase">
                {card.subtitle}
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-white">
                {card.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {card.frontDescription}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
              <span>Hover or tap to read more</span>
              <span aria-hidden="true" className="text-[#f6d98a]">
                →
              </span>
            </div>
          </div>

          {/* Back face */}
          <div className="backface-hidden rotate-y-180 gradient-border-card absolute inset-0 flex flex-col justify-between bg-[#0c1637] p-6 shadow-2xl">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#38bdf8] uppercase">
                {card.title}
              </p>
              <h3 className="font-display mt-1 text-xl font-bold text-white">
                {card.backTitle}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
                {card.backDetails.map((detail) => (
                  <li key={detail} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f6d98a]"
                    />
                    <span className="leading-snug">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
              <span>Tap again to flip back</span>
              <RotateCw className="h-3.5 w-3.5 text-[#f6d98a]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </button>
    </motion.div>
  );
}

export function ExpectSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="expect"
      aria-labelledby="expect-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#38bdf8] uppercase">
            What to Expect
          </p>
          <h2
            id="expect-heading"
            className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            Four pillars of the evening
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Hover or tap any card to flip it and see how the picnic unfolds.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXPECT_CARDS.map((card, index) => (
            <FlipCard
              key={card.id}
              card={card}
              index={index}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
