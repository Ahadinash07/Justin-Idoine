import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { leadSubmissionSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";
import {
  hashIp,
  isSpamSubmission,
  sanitizeOptionalText,
  sanitizeText,
  summarizeUserAgent,
} from "@/lib/security/sanitize";
import { storageRepo } from "@/lib/storage/repository";
import { ConversionEventName, LeadCategory } from "@/lib/types/crm";

function resolveConversionEvent(category: LeadCategory): ConversionEventName {
  switch (category) {
    case "seller":
      return "seller_form_submit";
    case "valuation":
      return "valuation_form_submit";
    case "property_inquiry":
      return "property_inquiry_submit";
    case "showing_request":
      return "showing_request_submit";
    case "recruitment":
      return "recruitment_click";
    case "buyer":
    case "buy_sell":
    case "investor":
    case "consultation":
    default:
      return "buyer_form_submit";
  }
}

async function notifyJustinWebhook(leadSummary: Record<string, unknown>) {
  const webhookUrl = process.env.LEAD_NOTIFICATION_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadSummary),
      signal: AbortSignal.timeout(4000),
    });
  } catch (err) {
    console.error("Lead notification webhook failed (non-blocking):", err);
  }
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`leads:${ip}`, 12, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions detected. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = leadSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please check all required fields.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const spam = isSpamSubmission({
    honeypot: parsed.data.honeypot,
    formStartedAt: parsed.data.formStartedAt,
  });
  if (spam.isSpam) {
    // Return generic 201 to avoid tipping off automated bots while discarding spam
    return NextResponse.json(
      { ok: true, leadId: "filtered", conversionEvent: null },
      { status: 201 }
    );
  }

  const now = new Date().toISOString();
  const leadId = `LD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const conversionEvent = resolveConversionEvent(parsed.data.category);

  const attribution = {
    gclid: sanitizeOptionalText(parsed.data.attribution?.gclid, 250),
    gbraid: sanitizeOptionalText(parsed.data.attribution?.gbraid, 250),
    wbraid: sanitizeOptionalText(parsed.data.attribution?.wbraid, 250),
    utm_source: sanitizeOptionalText(parsed.data.attribution?.utm_source, 150),
    utm_medium: sanitizeOptionalText(parsed.data.attribution?.utm_medium, 150),
    utm_campaign: sanitizeOptionalText(parsed.data.attribution?.utm_campaign, 200),
    utm_term: sanitizeOptionalText(parsed.data.attribution?.utm_term, 200),
    utm_content: sanitizeOptionalText(parsed.data.attribution?.utm_content, 200),
    landing_page: sanitizeOptionalText(parsed.data.attribution?.landing_page, 500),
    referrer: sanitizeOptionalText(parsed.data.attribution?.referrer, 500),
  };

  const lead = await storageRepo.createLead({
    id: leadId,
    createdAt: now,
    updatedAt: now,
    category: parsed.data.category,
    status: "new",
    intentLabel: sanitizeText(parsed.data.intentLabel, 120),
    fullName: sanitizeText(parsed.data.fullName, 120),
    email: sanitizeText(parsed.data.email, 180).toLowerCase(),
    phone: sanitizeText(parsed.data.phone, 30),
    preferredLocation: sanitizeOptionalText(parsed.data.preferredLocation, 180),
    budgetOrValue: sanitizeOptionalText(parsed.data.budgetOrValue, 120),
    propertyType: sanitizeOptionalText(parsed.data.propertyType, 80),
    bedrooms: sanitizeOptionalText(parsed.data.bedrooms, 30),
    timeline: sanitizeOptionalText(parsed.data.timeline, 100),
    propertyAddress: sanitizeOptionalText(parsed.data.propertyAddress, 250),
    message: sanitizeOptionalText(parsed.data.message, 2000),
    listingId: sanitizeOptionalText(parsed.data.listingId, 100),
    listingAddress: sanitizeOptionalText(parsed.data.listingAddress, 250),
    listingUrl: sanitizeOptionalText(parsed.data.listingUrl, 500),
    listingPrice: sanitizeOptionalText(parsed.data.listingPrice, 80),
    preferredShowingDate: sanitizeOptionalText(parsed.data.preferredShowingDate, 60),
    consentAccepted: true,
    consentTimestamp: now,
    attribution,
    conversionEvent,
    conversionTracked: true,
    ipHash: hashIp(ip),
    userAgentSummary: summarizeUserAgent(request.headers.get("user-agent")),
    notes: [],
  });

  await storageRepo.logEvent({
    id: `EVT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    createdAt: now,
    eventName: conversionEvent,
    category: lead.category,
    leadId: lead.id,
    listingId: lead.listingId,
    gclid: attribution.gclid,
    utm_source: attribution.utm_source,
    utm_campaign: attribution.utm_campaign,
    pagePath: attribution.landing_page,
  });

  // Fire-and-forget notification webhook if configured
  void notifyJustinWebhook({
    event: "new_real_estate_lead",
    leadId: lead.id,
    category: lead.category,
    intentLabel: lead.intentLabel,
    fullName: lead.fullName,
    email: lead.email,
    phone: lead.phone,
    listingId: lead.listingId,
    listingAddress: lead.listingAddress,
    gclid: attribution.gclid,
    utm_campaign: attribution.utm_campaign,
    createdAt: now,
  });

  return NextResponse.json(
    {
      ok: true,
      leadId: lead.id,
      category: lead.category,
      conversionEvent,
    },
    { status: 201 }
  );
}
