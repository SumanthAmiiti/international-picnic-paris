"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import type { RegistrationRow } from "@/lib/dev-store";
import { SHEET_HEADERS } from "@/lib/constants";

interface AdminDashboardProps {
  authenticated: boolean;
  passwordConfigured: boolean;
  rows: RegistrationRow[];
  usingDevFallback: boolean;
  fetchError: string | null;
}

export function AdminDashboard({
  authenticated,
  passwordConfigured,
  rows,
  usingDevFallback,
  fetchError,
}: AdminDashboardProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setLoginError(json.error || "Invalid password.");
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  }

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.email, r.whatsapp, r.country, r.foodSnack, r.dietaryNotes]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [rows, query]);

  const stats = useMemo(() => {
    const totalGuests = rows.reduce(
      (sum, r) => sum + (Number.parseInt(r.guests, 10) || 1),
      0
    );
    const emailVerified = rows.filter(
      (r) => r.emailVerified.toLowerCase() === "yes"
    ).length;
    const whatsappVerified = rows.filter(
      (r) => r.whatsappVerified.toLowerCase() === "yes"
    ).length;
    const countries = new Set(
      rows.map((r) => r.country.trim().toLowerCase()).filter(Boolean)
    ).size;

    return {
      totalRegistrations: rows.length,
      totalGuests,
      emailVerified,
      whatsappVerified,
      countries,
    };
  }, [rows]);

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070d1f] px-4 py-16">
        <div className="gradient-border-card w-full max-w-md p-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#f6d98a] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to site</span>
          </Link>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#f6d98a]/30 bg-[#f6d98a]/10 text-[#f6d98a]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                Organizer Admin
              </h1>
              <p className="text-xs text-slate-400">
                Read-only registration dashboard
              </p>
            </div>
          </div>

          {!passwordConfigured && (
            <div className="mt-5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <code>ADMIN_PASSWORD</code> is not set in your environment. Add it
              to <code>.env.local</code> or Vercel environment variables to
              unlock admin sign-in.
            </div>
          )}

          {loginError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-[#d6293a]/50 bg-[#d6293a]/15 p-3 text-xs text-red-100"
            >
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Admin password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_PASSWORD"
                className="w-full rounded-xl border border-white/15 bg-[#070d1f] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none focus:ring-2 focus:ring-[#f6d98a]/30"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !passwordConfigured}
              className="w-full rounded-xl bg-gradient-to-r from-[#d6293a] via-[#e2613b] to-[#f6d98a] px-5 py-3 text-sm font-semibold text-[#070d1f] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070d1f] px-4 py-10 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#f6d98a] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to International Picnic Paris</span>
            </Link>
            <h1 className="font-display mt-2 text-3xl font-bold text-white">
              Registrations Overview
            </h1>
            <p className="text-sm text-slate-400">
              Read-only view synced from Google Sheets
              {usingDevFallback ? " (local dev fallback active)" : ""}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d6293a]/40 bg-[#d6293a]/15 px-4 py-2 text-xs font-semibold text-red-100 transition hover:bg-[#d6293a]/25"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {/* Summary KPI cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/12 bg-[#0d1736]/80 p-5">
            <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <span>Registrations</span>
              <Users className="h-4 w-4 text-[#f6d98a]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#f6d98a]">
              {stats.totalRegistrations}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {stats.totalGuests} total guest{stats.totalGuests === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#0d1736]/80 p-5">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Email Verified
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-emerald-300">
              {stats.emailVerified}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              of {stats.totalRegistrations} sign-ups
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#0d1736]/80 p-5">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              WhatsApp Verified
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-[#38bdf8]">
              {stats.whatsappVerified}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Updated manually in Google Sheets
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#0d1736]/80 p-5">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Countries Represented
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-white">
              {stats.countries}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Paris · Open to every country
            </p>
          </div>
        </div>

        {fetchError && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-[#d6293a]/50 bg-[#d6293a]/15 p-4 text-sm text-red-100"
          >
            Failed to load Google Sheet rows: {fetchError}
          </div>
        )}

        {/* Search + Table */}
        <div className="mt-8 rounded-2xl border border-white/12 bg-[#0c1530]/90 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4">
            <div className="relative w-full max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name, email, country, food..."
                aria-label="Filter registrations"
                className="w-full rounded-xl border border-white/15 bg-[#070d1f] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#f6d98a] focus:outline-none"
              />
            </div>
            <span className="text-xs text-slate-400">
              Showing {filteredRows.length} of {rows.length} entries (read-only)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#070d1f]/60 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  {SHEET_HEADERS.map((header) => (
                    <th key={header} className="px-4 py-3.5">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={SHEET_HEADERS.length}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No registrations found yet.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, idx) => (
                    <tr
                      key={`${row.email}-${idx}`}
                      className="transition hover:bg-white/[0.03]"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                        {row.timestamp}
                      </td>
                      <td className="px-4 py-3 font-medium text-white">
                        {row.name}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{row.email}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-300">
                        {row.whatsapp}
                      </td>
                      <td className="px-4 py-3 text-slate-200">
                        {row.country}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-slate-200">
                        {row.guests}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {row.foodSnack || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {row.dietaryNotes || "—"}
                      </td>
                      <td className="px-4 py-3">
                        {row.emailVerified.toLowerCase() === "yes" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/20 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                            <XCircle className="h-3.5 w-3.5" />
                            No
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {row.whatsappVerified.toLowerCase() === "yes" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#38bdf8]/15 px-2.5 py-0.5 text-xs font-semibold text-[#38bdf8]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/20 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                            <XCircle className="h-3.5 w-3.5" />
                            No
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
