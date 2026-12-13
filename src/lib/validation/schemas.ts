import { z } from "zod";

export const attributionSchema = z
  .object({
    gclid: z.string().max(250).optional(),
    gbraid: z.string().max(250).optional(),
    wbraid: z.string().max(250).optional(),
    utm_source: z.string().max(150).optional(),
    utm_medium: z.string().max(150).optional(),
    utm_campaign: z.string().max(200).optional(),
    utm_term: z.string().max(200).optional(),
    utm_content: z.string().max(200).optional(),
    landing_page: z.string().max(500).optional(),
    referrer: z.string().max(500).optional(),
  })
  .optional()
  .default({});

export const leadCategorySchema = z.enum([
  "buyer",
  "seller",
  "buy_sell",
  "investor",
  "valuation",
  "consultation",
  "property_inquiry",
  "showing_request",
  "recruitment",
]);

export const leadSubmissionSchema = z.object({
  category: leadCategorySchema,
  intentLabel: z.string().min(2).max(120),
  fullName: z.string().min(2, "Please enter your full name.").max(120),
  email: z.string().email("Please enter a valid email address.").max(180),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number.")
    .max(30)
    .regex(/^[+\d\s().-]+$/, "Phone number contains invalid characters."),
  preferredLocation: z.string().max(180).optional(),
  budgetOrValue: z.string().max(120).optional(),
  propertyType: z.string().max(80).optional(),
  bedrooms: z.string().max(30).optional(),
  timeline: z.string().max(100).optional(),
  propertyAddress: z.string().max(250).optional(),
  message: z.string().max(2000).optional(),
  listingId: z.string().max(100).optional(),
  listingAddress: z.string().max(250).optional(),
  listingUrl: z.string().max(500).optional(),
  listingPrice: z.string().max(80).optional(),
  preferredShowingDate: z.string().max(60).optional(),
  consentAccepted: z.literal(true, {
    message: "Please accept the Privacy Policy and contact consent to continue.",
  }),
  attribution: attributionSchema,
  honeypot: z.string().max(100).optional(),
  formStartedAt: z.number().optional(),
});

export const propertyAlertSchema = z.object({
  email: z.string().email("Please enter a valid email address.").max(180),
  fullName: z.string().max(120).optional(),
  location: z.string().max(180).optional(),
  minPrice: z.number().min(0).max(100000000).optional(),
  maxPrice: z.number().min(0).max(100000000).optional(),
  bedrooms: z.number().min(0).max(20).optional(),
  bathrooms: z.number().min(0).max(20).optional(),
  propertyType: z.string().max(80).optional(),
  frequency: z.enum(["instant", "daily", "weekly"]).default("daily"),
  consentAccepted: z.literal(true, {
    message: "Please agree to receive property alert emails.",
  }),
  attribution: attributionSchema,
  honeypot: z.string().max(100).optional(),
  formStartedAt: z.number().optional(),
});

export const trackingEventSchema = z.object({
  eventName: z.enum([
    "buyer_form_submit",
    "seller_form_submit",
    "valuation_form_submit",
    "property_inquiry_submit",
    "showing_request_submit",
    "phone_click",
    "email_click",
    "recruitment_click",
  ]),
  category: z.string().max(80),
  leadId: z.string().max(100).optional(),
  listingId: z.string().max(100).optional(),
  targetUrl: z.string().max(500).optional(),
  gclid: z.string().max(250).optional(),
  utm_source: z.string().max(150).optional(),
  utm_campaign: z.string().max(200).optional(),
  pagePath: z.string().max(300).optional(),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "qualified", "appointment_set", "closed", "archived"]).optional(),
  noteText: z.string().min(1).max(1500).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
