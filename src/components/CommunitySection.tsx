import React from "react";
import QRCode from "qrcode";
import { ExternalLink, MessageCircle } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/constants";
import { TiltGlassCard } from "./TiltGlassCard";

async function getWhatsappQrDataUrl(): Promise<string> {
  "use cache";
  return QRCode.toDataURL(EVENT_CONFIG.whatsappCommunityUrl, {
    width: 240,
    margin: 2,
    color: {
      dark: "#070d1f",
      light: "#ffffff",
    },
    errorCorrectionLevel: "M",
  });
}

export async function CommunitySection() {
  const qrDataUrl = await getWhatsappQrDataUrl();

  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <TiltGlassCard className="p-8 sm:p-12">
          <div className="grid items-center gap-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-xs font-semibold tracking-[0.22em] text-emerald-300 uppercase">
                Join the Community
              </p>
              <h2
                id="community-heading"
                className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl"
              >
                Stay connected on WhatsApp
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Join the International Picnic Paris WhatsApp community to get
                the exact lawn pin near the Eiffel Tower, weather updates,
                snack ideas, and meet people before Wednesday evening.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href={EVENT_CONFIG.whatsappCommunityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-[#051b11] shadow-[0_12px_30px_rgba(16,185,129,0.3)] transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6d98a]"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Join WhatsApp Community</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center md:col-span-5">
              <div className="rounded-3xl border border-[#f6d98a]/35 bg-white p-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="QR code to join the International Picnic Paris WhatsApp community"
                  width={200}
                  height={200}
                  className="h-48 w-48 rounded-xl sm:h-52 sm:w-52"
                />
              </div>
              <p className="mt-3 text-sm font-semibold tracking-wide text-[#f6d98a]">
                Please scan to join
              </p>
            </div>
          </div>
        </TiltGlassCard>
      </div>
    </section>
  );
}
