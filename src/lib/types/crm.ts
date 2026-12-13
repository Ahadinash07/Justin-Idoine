export type LeadCategory =
  | "buyer"
  | "seller"
  | "buy_sell"
  | "investor"
  | "valuation"
  | "consultation"
  | "property_inquiry"
  | "showing_request"
  | "recruitment";

export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "appointment_set"
  | "closed"
  | "archived";

export type ConversionEventName =
  | "buyer_form_submit"
  | "seller_form_submit"
  | "valuation_form_submit"
  | "property_inquiry_submit"
  | "showing_request_submit"
  | "phone_click"
  | "email_click"
  | "recruitment_click";

export interface LeadAttribution {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landing_page?: string;
  referrer?: string;
}

export interface LeadNote {
  id: string;
  createdAt: string;
  author: string;
  text: string;
}

export interface LeadRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  category: LeadCategory;
  status: LeadStatus;
  intentLabel: string;
  fullName: string;
  email: string;
  phone: string;
  preferredLocation?: string;
  budgetOrValue?: string;
  propertyType?: string;
  bedrooms?: string;
  timeline?: string;
  propertyAddress?: string;
  message?: string;
  listingId?: string;
  listingAddress?: string;
  listingUrl?: string;
  listingPrice?: string;
  preferredShowingDate?: string;
  consentAccepted: boolean;
  consentTimestamp: string;
  attribution: LeadAttribution;
  conversionEvent: ConversionEventName;
  conversionTracked: boolean;
  ipHash: string;
  userAgentSummary: string;
  notes: LeadNote[];
}

export interface TrackingEventRecord {
  id: string;
  createdAt: string;
  eventName: ConversionEventName;
  category: string;
  leadId?: string;
  listingId?: string;
  targetUrl?: string;
  gclid?: string;
  utm_source?: string;
  utm_campaign?: string;
  pagePath?: string;
}

export interface PropertyAlertRecord {
  id: string;
  createdAt: string;
  email: string;
  fullName?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  propertyType?: string;
  frequency: "instant" | "daily" | "weekly";
  consentAccepted: boolean;
  attribution: LeadAttribution;
}

export interface SavedPropertyRecord {
  id: string;
  sessionId: string;
  listingId: string;
  address: string;
  priceFormatted: string;
  imageUrl: string;
  savedAt: string;
}
