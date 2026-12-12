import crypto from "crypto";
import { Redis } from "@upstash/redis";
import { getDevStore, isLocalDevFallbackAllowed } from "./dev-store";
import { normalizeEmail } from "./validation";

const OTP_TTL_SECONDS = 600; // 10 minutes
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 45_000;

interface StoredOtpPayload {
  codeHash: string;
  attempts: number;
  fullName: string;
  lastSentAt: number;
  expiresAt: number;
}

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) {
    return null;
  }
  return new Redis({ url, token });
}

function hashOtp(email: string, code: string): string {
  const normalized = normalizeEmail(email);
  return crypto
    .createHash("sha256")
    .update(`picnic-paris-otp:${normalized}:${code}`)
    .digest("hex");
}

function otpKey(email: string): string {
  return `picnic:otp:${normalizeEmail(email)}`;
}

export function generateSixDigitCode(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export async function storeVerificationCode(
  email: string,
  fullName: string
): Promise<{ code: string; usingDevFallback: boolean }> {
  const code = generateSixDigitCode();
  const now = Date.now();
  const record: StoredOtpPayload = {
    codeHash: hashOtp(email, code),
    attempts: 0,
    fullName,
    lastSentAt: now,
    expiresAt: now + OTP_TTL_SECONDS * 1000,
  };

  const redis = getRedisClient();
  if (!redis) {
    if (isLocalDevFallbackAllowed()) {
      const store = getDevStore();
      store.otps.set(otpKey(email), record);
      return { code, usingDevFallback: true };
    }
    throw new Error(
      "Upstash Redis environment variables (UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN) are missing."
    );
  }

  await redis.set(otpKey(email), JSON.stringify(record), {
    ex: OTP_TTL_SECONDS,
  });

  return { code, usingDevFallback: false };
}

export async function canResendVerificationCode(email: string): Promise<{
  allowed: boolean;
  retryAfterSeconds?: number;
}> {
  const key = otpKey(email);
  const redis = getRedisClient();

  let record: StoredOtpPayload | null = null;
  if (!redis) {
    if (isLocalDevFallbackAllowed()) {
      record = getDevStore().otps.get(key) ?? null;
    } else {
      throw new Error("Upstash Redis environment variables are missing.");
    }
  } else {
    const raw = await redis.get<string | StoredOtpPayload>(key);
    if (raw) {
      record = typeof raw === "string" ? (JSON.parse(raw) as StoredOtpPayload) : raw;
    }
  }

  if (!record) return { allowed: true };

  const elapsed = Date.now() - record.lastSentAt;
  if (elapsed < RESEND_COOLDOWN_MS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000),
    };
  }
  return { allowed: true };
}

export type VerifyOtpResult =
  | { status: "verified"; fullName: string }
  | { status: "expired" }
  | { status: "max_attempts" }
  | { status: "invalid"; remainingAttempts: number };

export async function verifyCode(
  email: string,
  code: string
): Promise<VerifyOtpResult> {
  const key = otpKey(email);
  const redis = getRedisClient();

  if (!redis) {
    if (!isLocalDevFallbackAllowed()) {
      throw new Error("Upstash Redis environment variables are missing.");
    }
    const store = getDevStore();
    const record = store.otps.get(key);
    if (!record || Date.now() > record.expiresAt) {
      store.otps.delete(key);
      return { status: "expired" };
    }
    if (record.attempts >= MAX_ATTEMPTS) {
      return { status: "max_attempts" };
    }
    const candidateHash = hashOtp(email, code);
    const match = crypto.timingSafeEqual(
      Buffer.from(candidateHash),
      Buffer.from(record.codeHash)
    );
    if (!match) {
      record.attempts += 1;
      store.otps.set(key, record);
      if (record.attempts >= MAX_ATTEMPTS) {
        return { status: "max_attempts" };
      }
      return {
        status: "invalid",
        remainingAttempts: MAX_ATTEMPTS - record.attempts,
      };
    }
    store.otps.delete(key);
    return { status: "verified", fullName: record.fullName };
  }

  const raw = await redis.get<string | StoredOtpPayload>(key);
  if (!raw) {
    return { status: "expired" };
  }

  const record: StoredOtpPayload =
    typeof raw === "string" ? (JSON.parse(raw) as StoredOtpPayload) : raw;

  if (Date.now() > record.expiresAt) {
    await redis.del(key);
    return { status: "expired" };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    return { status: "max_attempts" };
  }

  const candidateHash = hashOtp(email, code);
  const match = crypto.timingSafeEqual(
    Buffer.from(candidateHash),
    Buffer.from(record.codeHash)
  );

  if (!match) {
    record.attempts += 1;
    const remainingTtl = Math.max(
      1,
      Math.ceil((record.expiresAt - Date.now()) / 1000)
    );
    await redis.set(key, JSON.stringify(record), { ex: remainingTtl });
    if (record.attempts >= MAX_ATTEMPTS) {
      return { status: "max_attempts" };
    }
    return {
      status: "invalid",
      remainingAttempts: MAX_ATTEMPTS - record.attempts,
    };
  }

  await redis.del(key);
  return { status: "verified", fullName: record.fullName };
}
