import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield, Trash2 } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Privacy & GDPR · ${EVENT_CONFIG.name}`,
  description:
    "How International Picnic Paris handles your registration data, GDPR data minimization, and data deletion on request.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#070d1f] px-4 py-12 text-slate-200 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#f6d98a] transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to International Picnic Paris</span>
        </Link>

        <div className="gradient-border-card mt-6 p-7 sm:p-10">
          <div className="flex items-center gap-3 text-[#f6d98a]">
            <Shield className="h-6 w-6" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[0.2em] uppercase">
              GDPR & Privacy Notice
            </span>
          </div>

          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            Your privacy at International Picnic Paris
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            We follow strict data minimization: we only ask for the details
            needed to organize a welcoming, safe picnic on{" "}
            <strong className="text-white">{EVENT_CONFIG.dateLabel}</strong> at
            the Eiffel Tower. We never sell, rent, or use your information for
            advertising.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-300 sm:text-base">
            <section>
              <h2 className="font-display text-xl font-bold text-white">
                1. Data Controller
              </h2>
              <p className="mt-2">
                Community organizer:{" "}
                <strong className="text-white">{EVENT_CONFIG.organizer}</strong>{" "}
                (International Picnic Paris).
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-white">
                2. What We Collect & Why
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>
                  <strong className="text-white">Full name & country:</strong>{" "}
                  to welcome you and understand the mix of nationalities joining
                  the picnic.
                </li>
                <li>
                  <strong className="text-white">Email address:</strong> to send
                  your one-time 6-digit verification code and prevent duplicate
                  or automated spam sign-ups.
                </li>
                <li>
                  <strong className="text-white">WhatsApp number:</strong> to
                  confirm your registration with the organizer and share exact
                  meeting-point updates on the day of the event.
                </li>
                <li>
                  <strong className="text-white">
                    Number of guests, food/snack & dietary notes (optional):
                  </strong>{" "}
                  to plan blanket space and help guests stay mindful of food
                  allergies.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-white">
                3. Sub-processors Used
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>
                  <strong className="text-white">Google Sheets:</strong> stores
                  confirmed registration rows for event coordination.
                </li>
                <li>
                  <strong className="text-white">Upstash Redis:</strong>{" "}
                  temporarily stores hashed 6-digit verification codes with an
                  automatic 10-minute expiration.
                </li>
                <li>
                  <strong className="text-white">Resend:</strong> delivers your
                  email verification code.
                </li>
                <li>
                  <strong className="text-white">Cloudflare Turnstile:</strong>{" "}
                  protects the registration form against automated bots.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-white">
                4. Retention & Data Deletion on Request
              </h2>
              <p className="mt-2">
                Registration records are retained only for coordinating the 16
                December 2026 event and are purged within 30 days after the
                picnic concludes.
              </p>
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#f6d98a]/30 bg-[#f6d98a]/10 p-4">
                <Trash2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#f6d98a]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-white">
                    Request access, correction, or immediate deletion
                  </p>
                  <p className="mt-1 text-sm text-slate-200">
                    Under GDPR, you can request a copy or permanent deletion of
                    your registration row at any time by messaging{" "}
                    <strong>{EVENT_CONFIG.organizer}</strong> via WhatsApp with
                    your registered email address or phone number.
                  </p>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      "Hi Sumanth, I would like to request deletion of my registration data for International Picnic Paris."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#f6d98a] px-4 py-2 text-xs font-semibold text-[#070d1f] transition hover:brightness-110"
                  >
                    Request Data Deletion via WhatsApp
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
