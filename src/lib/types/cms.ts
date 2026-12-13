export type CmsStatus = "published" | "draft";

export interface GoogleAdsConversionLabels {
  buyer_form_submit: string;
  seller_form_submit: string;
  valuation_form_submit: string;
  property_inquiry_submit: string;
  showing_request_submit: string;
  phone_click: string;
  email_click: string;
  recruitment_click: string;
}

export interface IdxEmbedConfig {
  mode: "api" | "embed";
  preferredProvider: "demo" | "idx_broker" | "showcase_idx" | "ihomefinder" | "reso_web_api";
  embedSearchUrl: string;
  embedFeaturedUrl: string;
}

export interface SiteSettings {
  agentName: string;
  agentTitle: string;
  brokerageName: string;
  brokerageUrl: string;
  agentProfileUrl: string;
  agentReferralUrl: string;
  agentRegistrationUrl: string;
  agentPhotoUrl: string;
  phoneDisplay: string;
  phoneHref: string;
  emailDisplay: string;
  emailHref: string;
  officeAddress: string;
  licensedAreas: string[];
  primaryLocationKeywords: string[];
  mlsDisclosures: string;
  fairHousingStatement: string;
  gtmId: string;
  ga4Id: string;
  googleAdsId: string;
  enhancedConversionsEnabled: boolean;
  googleAdsLabels: GoogleAdsConversionLabels;
  idxConfig?: IdxEmbedConfig;
  updatedAt: string;
}

export interface HomeContent {
  heroHeadline: string;
  heroSubheading: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  featuredHeading: string;
  featuredSubheading: string;
  buyHeading: string;
  buyContent: string;
  buyHighlights: string[];
  buyCta: string;
  sellHeading: string;
  sellContent: string;
  sellCta: string;
  aboutHeading: string;
  aboutContent: string;
  aboutHighlights: string[];
  whyRealHeading: string;
  whyRealContent: string;
  joinRealHeadline: string;
  joinRealContent: string;
  joinRealBenefits: { title: string; description: string }[];
  joinRealCta: string;
  updatedAt: string;
}

export interface NeighborhoodGuide {
  id: string;
  slug: string;
  title: string;
  city: string;
  state: string;
  zipCodes: string[];
  headline: string;
  summary: string;
  highlights: string[];
  metaTitle: string;
  metaDescription: string;
  status: CmsStatus;
  updatedAt: string;
}

export interface FaqItem {
  id: string;
  page: "buy" | "sell" | "join" | "general";
  question: string;
  answer: string;
  order: number;
  status: CmsStatus;
  updatedAt: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  transactionType: string;
  quote: string;
  status: CmsStatus;
  updatedAt: string;
}

export interface CmsStore {
  siteSettings: SiteSettings;
  homeContent: HomeContent;
  neighborhoodGuides: NeighborhoodGuide[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
}
