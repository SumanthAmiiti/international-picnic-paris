"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HeartHandshake, Languages, MapPin } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/constants";
import { TiltGlassCard } from "./TiltGlassCard";

const HIGHLIGHTS = [
  {
    icon: HeartHandshake,
    title: "Food as a bridge",
    body: "You don't need a speech to break the ice—pass around a box of pastries, samosas, empanadas, mochi, cheese, or tea from home and a conversation starts naturally.",
    accent: "text-[#f6d98a]",
  },
  {
    icon: Languages,
    title: "Every story matters",
    body: "New in Paris for a semester, visiting for a weekend, or a local Parisian curious about the world—everyone sits on the same level in an open circle.",
    accent: "text-[#38bdf8]",
  },
  {
    icon: MapPin,
    title: "Beneath the Iron Lady",
    body: "We gather at dusk as the Eiffel Tower lights up and sparkles on the hour—an unforgettable winter evening together in the heart of the city.",
    accent: "text-[#d6293a]",
  },
];

export function AboutSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs font-semibold tracking-[0.22em] text-[#f6d98a] uppercase">
            About the Community
          </p>
          <h2
            id="about-heading"
            className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            One blanket, dozens of countries
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            Paris brings people together from every continent, yet it is easy to
            walk past thousands of neighbors without ever knowing their names.
            <strong className="font-semibold text-white">
              {" "}
              International Picnic Paris
            </strong>{" "}
            exists to slow down for one evening: sit on the grass, taste
            something from another corner of the world, and listen to real
            stories about life, home, and dreams.
          </p>
          <div className="mx-auto mt-6 flex h-1 w-28 overflow-hidden rounded-full">
            <span className="w-1/3 bg-[#3b82f6]" />
            <span className="w-1/3 bg-white" />
            <span className="w-1/3 bg-[#d6293a]" />
          </div>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.1 }}
              >
                <TiltGlassCard className="h-full p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5">
                    <Icon
                      className={`h-6 w-6 ${item.accent}`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display mt-5 text-2xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {item.body}
                  </p>
                </TiltGlassCard>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-10 rounded-2xl border border-[#f6d98a]/25 bg-[#0e1838]/70 px-6 py-5 text-center backdrop-blur-md"
        >
          <p className="text-sm text-slate-200 sm:text-base">
            <span className="font-semibold text-[#f6d98a]">Free entry</span> —
            hosted by{" "}
            <span className="font-semibold text-white">
              {EVENT_CONFIG.organizer}
            </span>
            . Simply bring a dish or snack from your country and your curiosity.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
