import { z } from "zod";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeWhatsApp(countryCode: string, number: string): string {
  const cleanCode = countryCode.trim().startsWith("+")
    ? "+" + countryCode.replace(/[^\d]/g, "")
    : "+" + countryCode.replace(/[^\d]/g, "");
  let cleanNumber = number.replace(/[^\d]/g, "");
  // Strip a single leading trunk zero (e.g. 06 12 34 56 78 in France -> 612345678)
  if (cleanNumber.startsWith("0") && cleanNumber.length > 6) {
    cleanNumber = cleanNumber.slice(1);
  }
  return `${cleanCode}${cleanNumber}`;
}

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160, "Email address is too long."),
  countryCode: z
    .string()
    .trim()
    .regex(/^\+\d{1,4}$/, "Please choose a valid country dialing code."),
  whatsappNumber: z
    .string()
    .trim()
    .min(6, "Please enter a valid WhatsApp phone number.")
    .max(20, "Phone number is too long.")
    .refine(
      (val) => /^[\d\s().-]+$/.test(val) && val.replace(/[^\d]/g, "").length >= 6,
      "Please enter digits only (spaces or dashes are okay)."
    ),
  country: z
    .string()
    .trim()
    .min(2, "Please enter your country.")
    .max(80, "Country name is too long."),
  guests: z.coerce
    .number()
    .int("Guests must be a whole number.")
    .min(1, "Minimum is 1 guest (yourself).")
    .max(10, "Maximum is 10 guests per registration."),
  foodSnack: z
    .string()
    .trim()
    .max(140, "Food or snack description must be 140 characters or fewer.")
    .optional()
    .default(""),
  dietaryNotes: z
    .string()
    .trim()
    .max(240, "Dietary notes must be 240 characters or fewer.")
    .optional()
    .default(""),
  consent: z.literal(true, {
    error: "Please accept the privacy notice so we can register your seat.",
  }),
  turnstileToken: z.string().trim().optional().default(""),
});

export type RegisterInput = z.input<typeof registerSchema>;
export type RegisterParsed = z.output<typeof registerSchema>;

export const verifySchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit numeric verification code."),
});

export type VerifyInput = z.infer<typeof verifySchema>;

export const resendCodeSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
});

export type ResendCodeInput = z.infer<typeof resendCodeSchema>;
