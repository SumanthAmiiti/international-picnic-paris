import { EVENT_CONFIG } from "./constants";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function buildEventIcs(attendeeName?: string): string {
  const nowUtc = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const descriptionLines = [
    EVENT_CONFIG.tagline,
    EVENT_CONFIG.entryNote,
    `Organizer: ${EVENT_CONFIG.organizer}`,
    attendeeName ? `Registered guest: ${attendeeName}` : "",
    `WhatsApp community: ${EVENT_CONFIG.whatsappCommunityUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  // 16 Dec 2026 17:00-20:00 Europe/Paris (CET = UTC+1) -> 16:00-19:00 UTC
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//International Picnic Paris//Event Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:international-picnic-paris-2026-12-16@paris-picnic`,
    `DTSTAMP:${nowUtc}`,
    "DTSTART:20261216T160000Z",
    "DTEND:20261216T190000Z",
    `SUMMARY:${escapeIcsText(EVENT_CONFIG.name)}`,
    `LOCATION:${escapeIcsText("Eiffel Tower (Champ de Mars), Paris, France")}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines)}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}
