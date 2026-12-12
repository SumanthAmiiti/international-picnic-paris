export interface RegistrationRow {
  rowNumber: number;
  timestamp: string;
  name: string;
  email: string;
  whatsapp: string;
  country: string;
  guests: string;
  foodSnack: string;
  dietaryNotes: string;
  emailVerified: "Yes" | "No" | string;
  whatsappVerified: "Yes" | "No" | string;
}

export interface DevOtpRecord {
  codeHash: string;
  attempts: number;
  expiresAt: number;
  fullName: string;
  lastSentAt: number;
}

interface DevStoreState {
  registrations: RegistrationRow[];
  otps: Map<string, DevOtpRecord>;
}

const globalForDevStore = globalThis as unknown as {
  __picnicDevStore?: DevStoreState;
};

export function getDevStore(): DevStoreState {
  if (!globalForDevStore.__picnicDevStore) {
    globalForDevStore.__picnicDevStore = {
      registrations: [],
      otps: new Map(),
    };
  }
  return globalForDevStore.__picnicDevStore;
}

export function isLocalDevFallbackAllowed(): boolean {
  return process.env.NODE_ENV !== "production";
}
