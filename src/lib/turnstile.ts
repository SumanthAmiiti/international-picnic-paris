import { isLocalDevFallbackAllowed } from "./dev-store";

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<{ ok: boolean; error?: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();

  if (!secretKey) {
    if (isLocalDevFallbackAllowed()) {
      return { ok: true };
    }
    return {
      ok: false,
      error: "Spam protection (TURNSTILE_SECRET_KEY) is not configured on the server.",
    };
  }

  if (!token) {
    return {
      ok: false,
      error: "Please complete the human verification challenge before submitting.",
    };
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: token,
  });
  if (remoteIp) {
    body.set("remoteip", remoteIp);
  }

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    }
  );

  if (!res.ok) {
    return {
      ok: false,
      error: "Unable to verify anti-spam challenge. Please try again.",
    };
  }

  const data = (await res.json()) as {
    success?: boolean;
    "error-codes"?: string[];
  };

  if (!data.success) {
    return {
      ok: false,
      error: "Human verification failed. Please refresh the check and try again.",
    };
  }

  return { ok: true };
}
