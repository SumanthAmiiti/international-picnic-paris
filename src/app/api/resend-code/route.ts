import { NextRequest, NextResponse } from "next/server";
import { sendVerificationCodeEmail } from "@/lib/email";
import {
  canResendVerificationCode,
  storeVerificationCode,
} from "@/lib/redis";
import { listRegistrations } from "@/lib/sheets";
import { normalizeEmail, resendCodeSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = resendCodeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const cooldown = await canResendVerificationCode(email);
    if (!cooldown.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Please wait ${cooldown.retryAfterSeconds}s before requesting another code.`,
        },
        { status: 429 }
      );
    }

    const { rows } = await listRegistrations();
    const match = rows.find((r) => normalizeEmail(r.email) === email);

    if (!match) {
      return NextResponse.json(
        { ok: false, error: "No registration found for that email address." },
        { status: 404 }
      );
    }

    if (match.emailVerified.toLowerCase() === "yes") {
      return NextResponse.json(
        { ok: false, error: "This email address is already verified." },
        { status: 400 }
      );
    }

    const { code } = await storeVerificationCode(email, match.name);
    const emailResult = await sendVerificationCodeEmail({
      to: email,
      fullName: match.name,
      code,
    });

    return NextResponse.json({
      ok: true,
      message: "A fresh 6-digit verification code has been sent to your email.",
      ...(process.env.NODE_ENV !== "production" && emailResult.usingDevFallback
        ? { devPreviewCode: code }
        : {}),
    });
  } catch (err) {
    console.error("POST /api/resend-code error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Could not resend verification code.",
      },
      { status: 500 }
    );
  }
}
