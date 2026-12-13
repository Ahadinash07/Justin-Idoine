"use client";

import { ConversionEventName } from "@/lib/types/crm";
import { getStoredAttribution } from "@/lib/tracking/attribution";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

async function sha256Normalized(value: string): Promise<string | undefined> {
  if (typeof window === "undefined" || !window.crypto?.subtle || !value) return undefined;
  const encoded = new TextEncoder().encode(value.trim().toLowerCase());
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normalizePhoneE164(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.length === 10) return `+1${digits}`;
  return `+${digits}`;
}

export async function trackConfirmedConversion(params: {
  eventName: ConversionEventName;
  leadId?: string;
  category: string;
  email?: string;
  phone?: string;
  listingId?: string;
  googleAdsId?: string;
  googleAdsLabel?: string;
  enhancedConversionsEnabled?: boolean;
}) {
  if (typeof window === "undefined") return;
  const attribution = getStoredAttribution();

  let userData: Record<string, string> | undefined;
  if (params.enhancedConversionsEnabled && (params.email || params.phone)) {
    const hashedEmail = params.email ? await sha256Normalized(params.email) : undefined;
    const hashedPhone = params.phone
      ? await sha256Normalized(normalizePhoneE164(params.phone))
      : undefined;
    userData = {
      ...(hashedEmail ? { sha256_email_address: hashedEmail } : {}),
      ...(hashedPhone ? { sha256_phone_number: hashedPhone } : {}),
    };
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: params.eventName,
    lead_id: params.leadId,
    lead_category: params.category,
    listing_id: params.listingId,
    gclid: attribution.gclid,
    utm_source: attribution.utm_source,
    utm_campaign: attribution.utm_campaign,
    ...(userData ? { user_data: userData } : {}),
  });

  if (typeof window.gtag === "function") {
    window.gtag("event", params.eventName, {
      lead_id: params.leadId,
      lead_category: params.category,
      listing_id: params.listingId,
    });

    if (params.googleAdsId && params.googleAdsLabel) {
      window.gtag("event", "conversion", {
        send_to: `${params.googleAdsId}/${params.googleAdsLabel}`,
        transaction_id: params.leadId,
      });
    }
  }
}

export function trackEngagementClick(params: {
  eventName: "phone_click" | "email_click" | "recruitment_click";
  category: string;
  targetUrl: string;
}) {
  if (typeof window === "undefined") return;
  const attribution = getStoredAttribution();

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: params.eventName,
    category: params.category,
    target_url: params.targetUrl,
    gclid: attribution.gclid,
    utm_source: attribution.utm_source,
    utm_campaign: attribution.utm_campaign,
  });

  if (typeof window.gtag === "function") {
    window.gtag("event", params.eventName, {
      event_category: params.category,
      target_url: params.targetUrl,
    });
  }

  // Record in CRM analytics (non-blocking)
  void fetch("/api/tracking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      eventName: params.eventName,
      category: params.category,
      targetUrl: params.targetUrl,
      gclid: attribution.gclid,
      utm_source: attribution.utm_source,
      utm_campaign: attribution.utm_campaign,
      pagePath: window.location.pathname,
    }),
  }).catch(() => undefined);
}
