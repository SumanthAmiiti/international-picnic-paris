"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { GALLERY_PHOTOS } from "@/lib/constants";

export function GallerySection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
    );
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length
    );
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activePhoto =
    activeIndex !== null ? GALLERY_PHOTOS[activeIndex] : null;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-[#f6d98a] uppercase">
              Atmosphere & Moments
            </p>
            <h2
              id="gallery-heading"
              className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
            >
              Paris nights, shared plates
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-300 sm:text-right">
            Select any photograph to open it in the fullscreen lightbox and
            explore the setting around the Eiffel Tower.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_PHOTOS.map((photo, index) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              aria-label={`Open photo lightbox: ${photo.title}`}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#0d1736] text-left shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070d1f]/95 via-[#070d1f]/25 to-transparent opacity-90 transition group-hover:opacity-100" />

              <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#070d1f]/65 text-white opacity-85 backdrop-blur-md transition group-hover:scale-110 group-hover:border-[#f6d98a]/60 group-hover:text-[#f6d98a]">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4">
                <span className="inline-block rounded-full border border-[#f6d98a]/30 bg-[#070d1f]/75 px-2.5 py-0.5 text-[11px] font-medium text-[#f6d98a] backdrop-blur-sm">
                  {photo.category}
                </span>
                <h3 className="font-display mt-1.5 text-lg font-semibold text-white">
                  {photo.title}
                </h3>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo lightbox: ${activePhoto.title}`}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/92 p-4 backdrop-blur-xl sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0b132b] shadow-2xl"
            >
              <div className="relative aspect-[16/10] w-full bg-black">
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-contain"
                  priority
                />

                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close photo lightbox"
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#070d1f]/80 text-white backdrop-blur-md transition hover:border-[#f6d98a] hover:text-[#f6d98a]"
                >
                  <X className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#070d1f]/75 text-white backdrop-blur-md transition hover:border-[#f6d98a] hover:text-[#f6d98a]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#070d1f]/75 text-white backdrop-blur-md transition hover:border-[#f6d98a] hover:text-[#f6d98a]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                  <span className="text-xs font-semibold tracking-wider text-[#f6d98a] uppercase">
                    {activePhoto.category} · {(activeIndex ?? 0) + 1} /{" "}
                    {GALLERY_PHOTOS.length}
                  </span>
                  <h3 className="font-display mt-1 text-xl font-bold text-white">
                    {activePhoto.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    {activePhoto.caption}
                  </p>
                </div>
                <p className="shrink-0 text-xs text-slate-400">
                  Photo: {activePhoto.credit}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
