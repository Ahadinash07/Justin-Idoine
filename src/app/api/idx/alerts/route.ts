import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { propertyAlertSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { isSpamSubmission, sanitizeOptionalText, sanitizeText } from "@/lib/security/sanitize";
import { storageRepo } from "@/lib/storage/repository";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`alerts:${ip}`, 10, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many alert requests. Please try again later." },
      { status: 429 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = propertyAlertSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid alert submission." },
      { status: 400 }
    );
  }

  const spam = isSpamSubmission({
    honeypot: parsed.data.honeypot,
    formStartedAt: parsed.data.formStartedAt,
  });
  if (spam.isSpam) {
    return NextResponse.json({ ok: true, id: "filtered" }, { status: 201 });
  }

  const alert = await storageRepo.createAlert({
    id: `ALT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    email: sanitizeText(parsed.data.email, 180).toLowerCase(),
    fullName: sanitizeOptionalText(parsed.data.fullName, 120),
    location: sanitizeOptionalText(parsed.data.location, 180),
    minPrice: parsed.data.minPrice,
    maxPrice: parsed.data.maxPrice,
    bedrooms: parsed.data.bedrooms,
    bathrooms: parsed.data.bathrooms,
    propertyType: sanitizeOptionalText(parsed.data.propertyType, 80),
    frequency: parsed.data.frequency,
    consentAccepted: true,
    attribution: parsed.data.attribution || {},
  });

  return NextResponse.json({ ok: true, id: alert.id }, { status: 201 });
}
