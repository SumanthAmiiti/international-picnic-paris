import { NextRequest, NextResponse } from "next/server";
import { verifyCode } from "@/lib/redis";
import { markEmailVerifiedByEmail } from "@/lib/sheets";
import { normalizeEmail, verifySchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ||
            "Please enter a valid 6-digit verification code.",
        },
        { status: 400 }
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const code = parsed.data.code.trim();

    const result = await verifyCode(email, code);

    if (result.status === "expired") {
      return NextResponse.json(
        {
          ok: false,
          code: "EXPIRED",
          error:
            "Your verification code has expired (codes last 10 minutes). Request a new code below.",
        },
        { status: 400 }
      );
    }

    if (result.status === "max_attempts") {
      return NextResponse.json(
        {
          ok: false,
          code: "MAX_ATTEMPTS",
          error:
            "Maximum verification attempts (5) reached. Please request a fresh verification code.",
        },
        { status: 429 }
      );
    }

    if (result.status === "invalid") {
      return NextResponse.json(
        {
          ok: false,
          code: "INVALID",
          remainingAttempts: result.remainingAttempts,
          error: `Incorrect code. You have ${result.remainingAttempts} attempt${
            result.remainingAttempts === 1 ? "" : "s"
          } remaining.`,
        },
        { status: 400 }
      );
    }

    const sheetUpdate = await markEmailVerifiedByEmail(email);
    if (!sheetUpdate.updated) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "We verified your code, but could not locate your registration row in the sheet.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      email,
      fullName: sheetUpdate.fullName || result.fullName,
      message: "Email verified! Complete your WhatsApp confirmation below.",
    });
  } catch (err) {
    console.error("POST /api/verify error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Verification failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
