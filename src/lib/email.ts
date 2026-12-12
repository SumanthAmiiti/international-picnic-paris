import { Resend } from "resend";
import { EVENT_CONFIG } from "./constants";
import { isLocalDevFallbackAllowed } from "./dev-store";

interface SendVerificationEmailParams {
  to: string;
  fullName: string;
  code: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendVerificationCodeEmail({
  to,
  fullName,
  code,
}: SendVerificationEmailParams): Promise<{ usingDevFallback: boolean }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    if (isLocalDevFallbackAllowed()) {
      console.info(
        `[DEV EMAIL FALLBACK] International Picnic Paris verification code for ${to} (${fullName}): ${code}`
      );
      return { usingDevFallback: true };
    }
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const resend = new Resend(apiKey);
  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "International Picnic Paris <onboarding@resend.dev>";

  const safeName = escapeHtml(fullName);
  const safeCode = escapeHtml(code);

  const { error } = await resend.emails.send({
    from: fromAddress,
    to: [to],
    subject: `${code} is your International Picnic Paris verification code`,
    html: `
      <div style="background:#070d1f;color:#f8fafc;padding:32px 20px;font-family:Inter,Arial,sans-serif;">
        <div style="max-width:520px;margin:0 auto;background:#0e1733;border:1px solid rgba(246,217,138,0.28);border-radius:16px;padding:32px;">
          <p style="margin:0 0 8px;color:#f6d98a;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;">
            International Picnic Paris
          </p>
          <h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;color:#ffffff;">
            Bonjour ${safeName}, confirm your email
          </h1>
          <p style="margin:0 0 24px;color:#cbd5e1;font-size:15px;line-height:1.6;">
            Enter this 6-digit code on the registration page to verify your email for
            <strong>${EVENT_CONFIG.dateLabel}</strong> (${EVENT_CONFIG.timeLabel}) at the Eiffel Tower.
          </p>
          <div style="background:#070d1f;border:1px solid rgba(246,217,138,0.4);border-radius:12px;padding:20px;text-align:center;margin-bottom:24px;">
            <span style="font-size:36px;font-weight:700;letter-spacing:0.3em;color:#f6d98a;">
              ${safeCode}
            </span>
          </div>
          <p style="margin:0 0 16px;color:#94a3b8;font-size:13px;line-height:1.5;">
            This code expires in <strong>10 minutes</strong> and allows up to 5 attempts.
          </p>
          <hr style="border:none;border-top:1px solid rgba(148,163,184,0.2);margin:24px 0;" />
          <p style="margin:0;color:#94a3b8;font-size:12px;">
            ${EVENT_CONFIG.tagline}<br />
            Organizer: ${EVENT_CONFIG.organizer} · Paris · Open to every country
          </p>
        </div>
      </div>
    `,
    text: `Bonjour ${fullName},\n\nYour verification code for International Picnic Paris (${EVENT_CONFIG.dateLabel}, ${EVENT_CONFIG.timeLabel}) is: ${code}\n\nThis code expires in 10 minutes.\n\n${EVENT_CONFIG.tagline}\nOrganizer: ${EVENT_CONFIG.organizer}`,
  });

  if (error) {
    throw new Error(`Resend email delivery failed: ${error.message}`);
  }

  return { usingDevFallback: false };
}
