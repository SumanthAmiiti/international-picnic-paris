import { NextRequest, NextResponse } from "next/server";
import { sendVerificationCodeEmail } from "@/lib/email";
import { storeVerificationCode } from "@/lib/redis";
import {
  appendRegistration,
  findDuplicateRegistration,
} from "@/lib/sheets";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  normalizeEmail,
  normalizeWhatsApp,
  registerSchema,
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ||
            "Please check the highlighted registration fields.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const remoteIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("cf-connecting-ip") ||
      undefined;

    const turnstile = await verifyTurnstileToken(data.turnstileToken, remoteIp);
    if (!turnstile.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: turnstile.error || "Spam protection verification failed.",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = normalizeEmail(data.email);
    const normalizedWhatsapp = normalizeWhatsApp(
      data.countryCode,
      data.whatsappNumber
    );

    const duplicates = await findDuplicateRegistration(
      normalizedEmail,
      normalizedWhatsapp
    );

    if (duplicates.duplicateEmail && duplicates.duplicateWhatsapp) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This email address and WhatsApp number are already registered for the picnic.",
        },
        { status: 409 }
      );
    }
    if (duplicates.duplicateEmail) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This email address is already registered. Check your inbox or message the organizer on WhatsApp if you need help.",
          fieldErrors: { email: "This email is already registered." },
        },
        { status: 409 }
      );
    }
    if (duplicates.duplicateWhatsapp) {
      return NextResponse.json(
        {
          ok: false,
          error: "This WhatsApp number is already registered for the picnic.",
          fieldErrors: {
            whatsappNumber: "This WhatsApp number is already registered.",
          },
        },
        { status: 409 }
      );
    }

    const parisTimestamp = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Paris",
      dateStyle: "short",
      timeStyle: "medium",
    }).format(new Date());

    await appendRegistration({
      timestamp: `${parisTimestamp} CET`,
      name: data.fullName,
      email: normalizedEmail,
      whatsapp: normalizedWhatsapp,
      country: data.country,
      guests: data.guests,
      foodSnack: data.foodSnack || "",
      dietaryNotes: data.dietaryNotes || "",
    });

    const { code } = await storeVerificationCode(normalizedEmail, data.fullName);
    const emailResult = await sendVerificationCodeEmail({
      to: normalizedEmail,
      fullName: data.fullName,
      code,
    });

    return NextResponse.json({
      ok: true,
      email: normalizedEmail,
      fullName: data.fullName,
      message:
        "Registration saved! We emailed a 6-digit verification code (valid for 10 minutes).",
      ...(process.env.NODE_ENV !== "production" && emailResult.usingDevFallback
        ? { devPreviewCode: code }
        : {}),
    });
  } catch (err) {
    console.error("POST /api/register error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Something went wrong while registering. Please try again.",
      },
      { status: 500 }
    );
  }
}
