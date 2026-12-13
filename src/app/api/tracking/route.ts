import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { trackingEventSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { sanitizeOptionalText } from "@/lib/security/sanitize";
import { storageRepo } from "@/lib/storage/repository";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`tracking:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = trackingEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid tracking event" }, { status: 400 });
  }

  await storageRepo.logEvent({
    id: `EVT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    eventName: parsed.data.eventName,
    category: sanitizeOptionalText(parsed.data.category, 80) || "engagement",
    leadId: sanitizeOptionalText(parsed.data.leadId, 100),
    listingId: sanitizeOptionalText(parsed.data.listingId, 100),
    targetUrl: sanitizeOptionalText(parsed.data.targetUrl, 500),
    gclid: sanitizeOptionalText(parsed.data.gclid, 250),
    utm_source: sanitizeOptionalText(parsed.data.utm_source, 150),
    utm_campaign: sanitizeOptionalText(parsed.data.utm_campaign, 200),
    pagePath: sanitizeOptionalText(parsed.data.pagePath, 300),
  });

  return NextResponse.json({ ok: true });
}
