import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listRegistrations, type RegistrationRow } from "@/lib/sheets";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin · International Picnic Paris",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminContent() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  const passwordConfigured = Boolean(
    process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0
  );

  let rows: RegistrationRow[] = [];
  let usingDevFallback = false;
  let fetchError: string | null = null;

  if (authenticated) {
    try {
      const result = await listRegistrations();
      rows = result.rows;
      usingDevFallback = result.usingDevFallback;
    } catch (err) {
      fetchError =
        err instanceof Error ? err.message : "Failed to load registrations.";
    }
  }

  return (
    <AdminDashboard
      authenticated={authenticated}
      passwordConfigured={passwordConfigured}
      rows={rows}
      usingDevFallback={usingDevFallback}
      fetchError={fetchError}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#070d1f] text-sm text-slate-400">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
