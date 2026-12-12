import { NextRequest, NextResponse } from "next/server";
import { buildEventIcs } from "@/lib/ics";

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("name")?.trim() || undefined;
  const ics = buildEventIcs(name);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="international-picnic-paris.ics"',
      "Cache-Control": "no-store",
    },
  });
}
