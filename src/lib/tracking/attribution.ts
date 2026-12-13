"use client";

import { LeadAttribution } from "@/lib/types/crm";

const STORAGE_KEY = "ji_ad_attribution_v1";

export function captureAttributionFromUrl(): LeadAttribution {
  if (typeof window === "undefined") return {};

  const existing = getStoredAttribution();
  const params = new URLSearchParams(window.location.search);

  const gclid = params.get("gclid") || existing.gclid;
  const gbraid = params.get("gbraid") || existing.gbraid;
  const wbraid = params.get("wbraid") || existing.wbraid;
  const utm_source = params.get("utm_source") || existing.utm_source;
  const utm_medium = params.get("utm_medium") || existing.utm_medium;
  const utm_campaign = params.get("utm_campaign") || existing.utm_campaign;
  const utm_term = params.get("utm_term") || existing.utm_term;
  const utm_content = params.get("utm_content") || existing.utm_content;
  const landing_page = existing.landing_page || window.location.href;
  const referrer = existing.referrer || document.referrer || undefined;

  const merged: LeadAttribution = {
    ...(gclid ? { gclid } : {}),
    ...(gbraid ? { gbraid } : {}),
    ...(wbraid ? { wbraid } : {}),
    ...(utm_source ? { utm_source } : {}),
    ...(utm_medium ? { utm_medium } : {}),
    ...(utm_campaign ? { utm_campaign } : {}),
    ...(utm_term ? { utm_term } : {}),
    ...(utm_content ? { utm_content } : {}),
    ...(landing_page ? { landing_page } : {}),
    ...(referrer ? { referrer } : {}),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }

  return merged;
}

export function getStoredAttribution(): LeadAttribution {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as LeadAttribution;
  } catch {
    return {};
  }
}
