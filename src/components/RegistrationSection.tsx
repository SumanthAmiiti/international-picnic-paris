"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MailCheck,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { COUNTRY_CODES, EVENT_CONFIG } from "@/lib/constants";
import { registerSchema, verifySchema } from "@/lib/validation";
import { TiltGlassCard } from "./TiltGlassCard";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "dark" | "light" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

type Step = "form" | "verify_email" | "verify_whatsapp" | "confirmed";

interface RegistrationSectionProps {
  turnstileSiteKey: string;
}

const SUGGESTED_COUNTRIES = [
  "France",
  "India",
  "United States",
  "United Kingdom",
  "Germany",
  "Spain",
  "Italy",
  "Brazil",
  "Japan",
  "South Korea",
  "Canada",
  "Morocco",
  "Portugal",
  "Mexico",
  "Colombia",
  "Australia",
  "Nigeria",
  "Turkey",
  "Lebanon",
  "Vietnam",
];

export function RegistrationSection({
  turnstileSiteKey,
}: RegistrationSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<Step>("form");

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+33");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [country, setCountry] = useState("");
  const [guests, setGuests] = useState("1");
  const [foodSnack, setFoodSnack] = useState("");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [consent, setConsent] = useState(false);

  // Turnstile
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  // Verification state
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [registeredName, setRegisteredName] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [whatsappOpened, setWhatsappOpened] = useState(false);

  // Feedback
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  // Load Cloudflare Turnstile when site key is configured
  useEffect(() => {
    if (!turnstileSiteKey || step !== "form") return;

    let cancelled = false;

    const renderWidget = () => {
      if (
        cancelled ||
        !window.turnstile ||
        !turnstileContainerRef.current ||
        turnstileWidgetIdRef.current
      ) {
        return;
      }
      turnstileWidgetIdRef.current = window.turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: turnstileSiteKey,
          theme: "dark",
          callback: (token: string) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(""),
          "error-callback": () => setTurnstileToken(""),
        }
      );
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]'
      );
      if (!existingScript) {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = renderWidget;
        document.head.appendChild(script);
      } else {
        existingScript.addEventListener("load", renderWidget);
      }
    }

    return () => {
      cancelled = true;
      if (window.turnstile && turnstileWidgetIdRef.current) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // ignore cleanup race
        }
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [turnstileSiteKey, step]);

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setFieldErrors({});

    const payload = {
      fullName,
      email,
      countryCode,
      whatsappNumber,
      country,
      guests: Number(guests),
      foodSnack,
      dietaryNotes,
      consent,
      turnstileToken,
    };

    const clientCheck = registerSchema.safeParse(payload);
    if (!clientCheck.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of clientCheck.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setErrorMsg(
        clientCheck.error.issues[0]?.message ||
          "Please review the form fields."
      );
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setErrorMsg("Please complete the Cloudflare Turnstile check first.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok: boolean;
        email?: string;
        fullName?: string;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
        devPreviewCode?: string;
      };

      if (!res.ok || !json.ok) {
        if (json.fieldErrors) setFieldErrors(json.fieldErrors);
        setErrorMsg(json.error || "Registration failed. Please try again.");
        if (window.turnstile && turnstileWidgetIdRef.current) {
          window.turnstile.reset(turnstileWidgetIdRef.current);
          setTurnstileToken("");
        }
        return;
      }

      setRegisteredEmail(json.email || email.trim().toLowerCase());
      setRegisteredName(json.fullName || fullName.trim());
      setDevPreviewCode(json.devPreviewCode ?? null);
      setInfoMsg(
        json.message ||
          "We sent a 6-digit verification code to your email. It expires in 10 minutes."
      );
      setStep("verify_email");
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const check = verifySchema.safeParse({
      email: registeredEmail,
      code: otpCode,
    });
    if (!check.success) {
      setErrorMsg(
        check.error.issues[0]?.message || "Enter a 6-digit numeric code."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: registeredEmail,
          code: otpCode.trim(),
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        fullName?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Invalid verification code.");
        return;
      }

      if (json.fullName) setRegisteredName(json.fullName);
      setInfoMsg(json.message || "Email verified!");
      setStep("verify_whatsapp");
    } catch {
      setErrorMsg("Network error while verifying code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    setErrorMsg(null);
    setInfoMsg(null);
    setResending(true);

    try {
      const res = await fetch("/api/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: registeredEmail }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
        devPreviewCode?: string;
      };

      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Unable to resend verification code.");
        return;
      }

      if (json.devPreviewCode) setDevPreviewCode(json.devPreviewCode);
      setInfoMsg(
        json.message || "A new 6-digit verification code has been sent."
      );
    } catch {
      setErrorMsg("Network error while requesting a new code.");
    } finally {
      setResending(false);
    }
  }

  const whatsappConfirmMessage = `Hi, I'm ${registeredName || fullName.trim()}, confirming my registration for the International Picnic on 16 Dec`;
  const whatsappConfirmHref = `https://wa.me/?text=${encodeURIComponent(
    whatsappConfirmMessage
  )}`;

  const calendarDownloadHref = `/api/calendar?name=${encodeURIComponent(
    registeredName || fullName.trim()
  )}`;

  const stepsMeta = [
    { id: "form", label: "1. Details" },
    { id: "verify_email", label: "2. Email Code" },
    { id: "verify_whatsapp", label: "3. WhatsApp & Pass" },
  ];

  const activeStepIndex =
    step === "form" ? 0 : step === "verify_email" ? 1 : 2;

  return (
    <section
      id="register"
      aria-labelledby="register-heading"
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="text-center"
        >
          <p className="text-xs font-semibold tracking-[0.22em] text-[#f6d98a] uppercase">
            Reserve Your Seat
          </p>
          <h2
            id="register-heading"
            className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
          >
            Register for the picnic
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
            Free entry. Register in under a minute so we can save your spot on
            the blankets and send your verification code.
          </p>
        </motion.div>

        <TiltGlassCard className="mt-10 p-6 sm:p-10" maxTilt={2.5}>
          {/* Progress indicator */}
          <div
            aria-label="Registration steps"
            className="mb-8 grid grid-cols-3 gap-2 sm:gap-4"
          >
            {stepsMeta.map((item, idx) => {
              const isDone =
                idx < activeStepIndex || step === "confirmed";
              const isCurrent =
                idx === activeStepIndex && step !== "confirmed";
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border px-3 py-2.5 text-center text-xs font-semibold transition sm:text-sm ${
                    isDone
                      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                      : isCurrent
                      ? "border-[#f6d98a]/50 bg-[#f6d98a]/15 text-[#f6d98a]"
                      : "border-white/10 bg-white/5 text-slate-400"
                  }`}
                >
                  {item.label}
                </div>
              );
            })}
          </div>

          {/* Alerts */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-[#d6293a]/50 bg-[#d6293a]/15 p-4 text-sm text-red-100"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7b89]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 p-4 text-sm text-emerald-100"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* STEP 1: Registration Form */}
          {step === "form" && (
            <form onSubmit={handleRegisterSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    Full name <span className="text-[#ff6b7a]">*</span>
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Camille Laurent"
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    className="w-full rounded-xl border border-white/15 bg-[#070d1f]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                  />
                  {fieldErrors.fullName && (
                    <p className="mt-1 text-xs text-[#ff7b89]">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    Email address <span className="text-[#ff6b7a]">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="w-full rounded-xl border border-white/15 bg-[#070d1f]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs text-[#ff7b89]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-whatsapp"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    WhatsApp number <span className="text-[#ff6b7a]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="WhatsApp country dialing code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-[140px] shrink-0 rounded-xl border border-white/15 bg-[#070d1f]/90 px-2.5 py-3 text-sm text-white focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={`${c.code}-${c.label}`} value={c.code}>
                          {c.flag} {c.code}
                        </option>
                      ))}
                    </select>
                    <input
                      id="reg-whatsapp"
                      type="tel"
                      required
                      autoComplete="tel-national"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="6 12 34 56 78"
                      aria-invalid={Boolean(fieldErrors.whatsappNumber)}
                      className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#070d1f]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                    />
                  </div>
                  {fieldErrors.whatsappNumber && (
                    <p className="mt-1 text-xs text-[#ff7b89]">
                      {fieldErrors.whatsappNumber}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label
                      htmlFor="reg-country"
                      className="mb-1.5 block text-sm font-medium text-slate-200"
                    >
                      Country <span className="text-[#ff6b7a]">*</span>
                    </label>
                    <input
                      id="reg-country"
                      type="text"
                      required
                      list="country-suggestions"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. Brazil, India, France"
                      aria-invalid={Boolean(fieldErrors.country)}
                      className="w-full rounded-xl border border-white/15 bg-[#070d1f]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                    />
                    <datalist id="country-suggestions">
                      {SUGGESTED_COUNTRIES.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                    {fieldErrors.country && (
                      <p className="mt-1 text-xs text-[#ff7b89]">
                        {fieldErrors.country}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-guests"
                      className="mb-1.5 block text-sm font-medium text-slate-200"
                    >
                      Guests <span className="text-[#ff6b7a]">*</span>
                    </label>
                    <select
                      id="reg-guests"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#070d1f]/90 px-3 py-3 text-sm text-white focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={String(n)}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-food"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    Food / snack you plan to bring{" "}
                    <span className="text-xs text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="reg-food"
                    type="text"
                    value={foodSnack}
                    onChange={(e) => setFoodSnack(e.target.value)}
                    placeholder="e.g. Empanadas, baklava, matcha cookies"
                    className="w-full rounded-xl border border-white/15 bg-[#070d1f]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-dietary"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    Dietary notes{" "}
                    <span className="text-xs text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="reg-dietary"
                    type="text"
                    value={dietaryNotes}
                    onChange={(e) => setDietaryNotes(e.target.value)}
                    placeholder="e.g. Vegetarian, halal, nut allergy"
                    className="w-full rounded-xl border border-white/15 bg-[#070d1f]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                  />
                </div>
              </div>

              {/* Consent checkbox */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-white/30 bg-[#070d1f] text-[#f6d98a] focus:ring-[#f6d98a]"
                  />
                  <span>
                    I consent to my registration details being stored solely to
                    coordinate International Picnic Paris (16 Dec 2026) in
                    accordance with the{" "}
                    <Link
                      href="/privacy"
                      className="font-medium text-[#f6d98a] underline underline-offset-2 hover:text-white"
                    >
                      Privacy Notice & GDPR policy
                    </Link>
                    . Data is deleted upon request.{" "}
                    <span className="text-[#ff6b7a]">*</span>
                  </span>
                </label>
                {fieldErrors.consent && (
                  <p className="mt-1.5 text-xs text-[#ff7b89]">
                    {fieldErrors.consent}
                  </p>
                )}
              </div>

              {/* Cloudflare Turnstile */}
              <div className="flex flex-col items-start justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                {turnstileSiteKey ? (
                  <div
                    ref={turnstileContainerRef}
                    className="min-h-[65px]"
                    aria-label="Cloudflare Turnstile human verification"
                  />
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-300">
                    <ShieldCheck
                      className="h-4 w-4 text-[#38bdf8]"
                      aria-hidden="true"
                    />
                    <span>
                      Turnstile active when <code>TURNSTILE_SITE_KEY</code> is
                      set
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="cta-glow inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#d6293a] via-[#e2613b] to-[#f6d98a] px-7 py-3.5 text-sm font-semibold text-[#070d1f] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending verification code...</span>
                    </>
                  ) : (
                    <span>Continue & Verify Email</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Email 6-digit Code Verification */}
          {step === "verify_email" && (
            <form onSubmit={handleVerifySubmit} className="space-y-6">
              <div className="flex items-start gap-4 rounded-2xl border border-[#38bdf8]/30 bg-[#38bdf8]/10 p-5">
                <MailCheck
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#38bdf8]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    Check your inbox
                  </h3>
                  <p className="mt-1 text-sm text-slate-200">
                    We sent a 6-digit verification code to{" "}
                    <strong className="text-[#f6d98a]">
                      {registeredEmail}
                    </strong>
                    . It expires in 10 minutes (up to 5 attempts).
                  </p>
                </div>
              </div>

              {devPreviewCode && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  <strong>Local Dev Preview:</strong> <code>RESEND_API_KEY</code>{" "}
                  is not set, so your test code is{" "}
                  <code className="rounded bg-black/40 px-2 py-0.5 font-bold text-[#f6d98a]">
                    {devPreviewCode}
                  </code>
                  .
                </div>
              )}

              <div>
                <label
                  htmlFor="otp-input"
                  className="mb-2 block text-sm font-medium text-slate-200"
                >
                  Enter 6-digit verification code
                </label>
                <input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  className="w-full max-w-xs rounded-2xl border border-white/20 bg-[#070d1f] px-5 py-4 text-center font-mono text-2xl font-bold tracking-[0.45em] text-[#f6d98a] placeholder:text-slate-600 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={submitting || otpCode.length !== 6}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#d6293a] via-[#e2613b] to-[#f6d98a] px-7 py-3.5 text-sm font-semibold text-[#070d1f] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify Email Code</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resending}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${resending ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>Resend code</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: WhatsApp Confirmation */}
          {step === "verify_whatsapp" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-5">
                <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                  Final Step · WhatsApp Confirmation
                </p>
                <h3 className="font-display mt-1 text-2xl font-bold text-white">
                  Confirm your WhatsApp number with {EVENT_CONFIG.organizer}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  Tap the button below to open WhatsApp with your pre-filled
                  confirmation message so the organizer can verify your number
                  and mark your seat as WhatsApp Verified.
                </p>
                <div className="mt-4 rounded-xl border border-white/10 bg-[#070d1f]/80 p-3.5 text-xs text-slate-300">
                  <span className="font-semibold text-[#f6d98a]">
                    Pre-filled message:
                  </span>{" "}
                  “{whatsappConfirmMessage}”
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={whatsappConfirmHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setWhatsappOpened(true)}
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-[#051b11] shadow-[0_12px_30px_rgba(16,185,129,0.3)] transition hover:bg-emerald-400"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Confirm on WhatsApp</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => setStep("confirmed")}
                  className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition ${
                    whatsappOpened
                      ? "bg-gradient-to-r from-[#d6293a] to-[#f6d98a] text-[#070d1f] hover:brightness-110"
                      : "border border-white/20 bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {whatsappOpened
                      ? "View my confirmation pass"
                      : "I've sent my WhatsApp message"}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* CONFIRMED: You're in! + .ics calendar button */}
          {step === "confirmed" && (
            <div className="space-y-6 text-center sm:py-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#f6d98a]/50 bg-[#f6d98a]/15 text-[#f6d98a]">
                <Sparkles className="h-8 w-8" aria-hidden="true" />
              </div>

              <div>
                <p className="text-xs font-semibold tracking-[0.22em] text-emerald-300 uppercase">
                  Email Verified · Registration Complete
                </p>
                <h3 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
                  You&apos;re in, {registeredName || "friend"}!
                </h3>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                  We can&apos;t wait to sit together, share food, and hear your
                  stories under the Eiffel Tower on{" "}
                  <strong className="text-white">
                    {EVENT_CONFIG.dateLabel}
                  </strong>{" "}
                  ({EVENT_CONFIG.timeLabel}).
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <a
                  href={calendarDownloadHref}
                  download="international-picnic-paris.ics"
                  className="cta-glow inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#d6293a] via-[#e2613b] to-[#f6d98a] px-7 py-3.5 text-sm font-semibold text-[#070d1f] transition hover:brightness-110"
                >
                  <CalendarPlus className="h-5 w-5" aria-hidden="true" />
                  <span>Add to calendar (.ics)</span>
                </a>

                <a
                  href={EVENT_CONFIG.whatsappCommunityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-6 py-3.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Join WhatsApp Group</span>
                </a>
              </div>
            </div>
          )}
        </TiltGlassCard>
      </div>
    </section>
  );
}
