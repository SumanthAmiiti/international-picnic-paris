import { google, sheets_v4 } from "googleapis";
import { SHEET_HEADERS } from "./constants";
import {
  getDevStore,
  isLocalDevFallbackAllowed,
  type RegistrationRow,
} from "./dev-store";
import { normalizeEmail } from "./validation";

export type { RegistrationRow };

function getSheetsConfig() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = process.env.GOOGLE_PRIVATE_KEY?.trim();
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim();

  if (!email || !rawKey || !sheetId) {
    return null;
  }

  // Handle both escaped "\n" in env vars and multiline keys
  const privateKey = rawKey.replace(/^"|"$/g, "").replace(/\\n/g, "\n");
  return { email, privateKey, sheetId };
}

function isSheetsConfigured(): boolean {
  return getSheetsConfig() !== null;
}

async function getSheetsClient(): Promise<{
  sheets: sheets_v4.Sheets;
  sheetId: string;
  tabName: string;
}> {
  const cfg = getSheetsConfig();
  if (!cfg) {
    throw new Error(
      "Google Sheets is not configured. Please set GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, and GOOGLE_SHEET_ID."
    );
  }

  const auth = new google.auth.JWT({
    email: cfg.email,
    key: cfg.privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });

  // Resolve the first sheet tab title dynamically so users aren't locked to "Sheet1"
  const meta = await sheets.spreadsheets.get({
    spreadsheetId: cfg.sheetId,
    fields: "sheets(properties(title))",
  });
  const tabName = meta.data.sheets?.[0]?.properties?.title || "Sheet1";

  return { sheets, sheetId: cfg.sheetId, tabName };
}

function escapeTabName(tabName: string): string {
  return `'${tabName.replace(/'/g, "''")}'`;
}

async function ensureHeaders(
  sheets: sheets_v4.Sheets,
  sheetId: string,
  tabName: string
): Promise<void> {
  const range = `${escapeTabName(tabName)}!A1:J1`;
  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
  });

  const firstRow = existing.data.values?.[0];
  if (!firstRow || firstRow.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range,
      valueInputOption: "RAW",
      requestBody: {
        values: [[...SHEET_HEADERS]],
      },
    });
  }
}

export async function listRegistrations(): Promise<{
  rows: RegistrationRow[];
  usingDevFallback: boolean;
}> {
  if (!isSheetsConfigured()) {
    if (isLocalDevFallbackAllowed()) {
      const store = getDevStore();
      return { rows: [...store.registrations], usingDevFallback: true };
    }
    throw new Error("Google Sheets environment variables are missing.");
  }

  const { sheets, sheetId, tabName } = await getSheetsClient();
  const range = `${escapeTabName(tabName)}!A1:J`;
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
  });

  const values = response.data.values ?? [];
  if (values.length <= 1) {
    // Check if row 1 is actually data rather than headers
    if (values.length === 1 && values[0]?.[0] !== SHEET_HEADERS[0]) {
      const r = values[0];
      return {
        rows: [
          {
            rowNumber: 1,
            timestamp: r[0] ?? "",
            name: r[1] ?? "",
            email: r[2] ?? "",
            whatsapp: r[3] ?? "",
            country: r[4] ?? "",
            guests: r[5] ?? "1",
            foodSnack: r[6] ?? "",
            dietaryNotes: r[7] ?? "",
            emailVerified: r[8] ?? "No",
            whatsappVerified: r[9] ?? "No",
          },
        ],
        usingDevFallback: false,
      };
    }
    return { rows: [], usingDevFallback: false };
  }

  const startIndex = values[0]?.[0] === SHEET_HEADERS[0] ? 1 : 0;
  const rows: RegistrationRow[] = [];

  for (let i = startIndex; i < values.length; i++) {
    const r = values[i] ?? [];
    if (!r.some((cell) => String(cell || "").trim().length > 0)) continue;
    rows.push({
      rowNumber: i + 1,
      timestamp: String(r[0] ?? ""),
      name: String(r[1] ?? ""),
      email: String(r[2] ?? ""),
      whatsapp: String(r[3] ?? ""),
      country: String(r[4] ?? ""),
      guests: String(r[5] ?? "1"),
      foodSnack: String(r[6] ?? ""),
      dietaryNotes: String(r[7] ?? ""),
      emailVerified: String(r[8] ?? "No"),
      whatsappVerified: String(r[9] ?? "No"),
    });
  }

  return { rows, usingDevFallback: false };
}

export async function findDuplicateRegistration(
  email: string,
  whatsappE164: string
): Promise<{ duplicateEmail: boolean; duplicateWhatsapp: boolean }> {
  const targetEmail = normalizeEmail(email);
  const targetPhone = whatsappE164.replace(/\s+/g, "");
  const { rows } = await listRegistrations();

  let duplicateEmail = false;
  let duplicateWhatsapp = false;

  for (const row of rows) {
    if (normalizeEmail(row.email) === targetEmail) {
      duplicateEmail = true;
    }
    if (row.whatsapp.replace(/\s+/g, "") === targetPhone) {
      duplicateWhatsapp = true;
    }
  }

  return { duplicateEmail, duplicateWhatsapp };
}

export interface NewRegistrationPayload {
  timestamp: string;
  name: string;
  email: string;
  whatsapp: string;
  country: string;
  guests: number;
  foodSnack: string;
  dietaryNotes: string;
}

export async function appendRegistration(
  payload: NewRegistrationPayload
): Promise<{ usingDevFallback: boolean }> {
  if (!isSheetsConfigured()) {
    if (isLocalDevFallbackAllowed()) {
      const store = getDevStore();
      store.registrations.push({
        rowNumber: store.registrations.length + 2,
        timestamp: payload.timestamp,
        name: payload.name,
        email: payload.email,
        whatsapp: payload.whatsapp,
        country: payload.country,
        guests: String(payload.guests),
        foodSnack: payload.foodSnack,
        dietaryNotes: payload.dietaryNotes,
        emailVerified: "No",
        whatsappVerified: "No",
      });
      return { usingDevFallback: true };
    }
    throw new Error("Google Sheets environment variables are missing.");
  }

  const { sheets, sheetId, tabName } = await getSheetsClient();
  await ensureHeaders(sheets, sheetId, tabName);

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${escapeTabName(tabName)}!A:J`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [
        [
          payload.timestamp,
          payload.name,
          payload.email,
          payload.whatsapp,
          payload.country,
          String(payload.guests),
          payload.foodSnack,
          payload.dietaryNotes,
          "No",
          "No",
        ],
      ],
    },
  });

  return { usingDevFallback: false };
}

export async function markEmailVerifiedByEmail(email: string): Promise<{
  updated: boolean;
  fullName: string;
  whatsapp: string;
}> {
  const targetEmail = normalizeEmail(email);

  if (!isSheetsConfigured()) {
    if (isLocalDevFallbackAllowed()) {
      const store = getDevStore();
      const match = store.registrations.find(
        (r) => normalizeEmail(r.email) === targetEmail
      );
      if (!match) {
        return { updated: false, fullName: "", whatsapp: "" };
      }
      match.emailVerified = "Yes";
      return {
        updated: true,
        fullName: match.name,
        whatsapp: match.whatsapp,
      };
    }
    throw new Error("Google Sheets environment variables are missing.");
  }

  const { sheets, sheetId, tabName } = await getSheetsClient();
  const { rows } = await listRegistrations();
  const match = rows.find((r) => normalizeEmail(r.email) === targetEmail);

  if (!match) {
    return { updated: false, fullName: "", whatsapp: "" };
  }

  // Column I is the 9th column ("Email Verified")
  const cellRange = `${escapeTabName(tabName)}!I${match.rowNumber}`;
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: cellRange,
    valueInputOption: "RAW",
    requestBody: {
      values: [["Yes"]],
    },
  });

  return {
    updated: true,
    fullName: match.name,
    whatsapp: match.whatsapp,
  };
}
