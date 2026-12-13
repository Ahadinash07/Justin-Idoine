import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { storageRepo } from "@/lib/storage/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TrackingScripts } from "@/components/analytics/TrackingScripts";
import {
  StructuredData,
  buildGlobalRealEstateSchema,
} from "@/components/seo/StructuredData";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://justinidoine-realestate.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Justin Idoine | Real Estate Advisor at Real Brokerage",
    template: "%s | Justin Idoine Real Estate",
  },
  description:
    "Personalized real estate guidance for buying, selling, property search, and real estate investments with Justin Idoine, affiliated with Real Brokerage.",
  keywords: [
    "Justin Idoine Realtor",
    "Justin Idoine Real Estate Agent",
    "Real Estate Agent",
    "Homes For Sale",
    "Buy a Home",
    "Sell My House",
    "Property Search",
    "Real Estate Investment Properties",
    "Home Valuation",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Justin Idoine Real Estate",
    title: "Justin Idoine | Personalized Real Estate Guidance",
    description:
      "Your next move in real estate starts here. Search properties, request a home valuation, or connect with Justin Idoine at Real Brokerage.",
    images: [
      {
        url: "/images/hero-luxury-home.webp",
        width: 1600,
        height: 900,
        alt: "Luxury residential residence featured by Justin Idoine Real Estate",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Justin Idoine | Real Estate Advisor at Real Brokerage",
    description:
      "Personalized real estate guidance, property search, and buyer/seller support.",
    images: ["/images/hero-luxury-home.webp"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cms = await storageRepo.getCms();
  const settings = cms.siteSettings;
  const gtmId = settings.gtmId || process.env.NEXT_PUBLIC_GTM_ID || "";
  const ga4Id = settings.ga4Id || process.env.NEXT_PUBLIC_GA4_ID || "";
  const googleAdsId = settings.googleAdsId || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";

  const globalSchema = buildGlobalRealEstateSchema({
    siteUrl,
    agentName: settings.agentName,
    brokerageName: settings.brokerageName,
    brokerageUrl: settings.brokerageUrl,
    agentProfileUrl: settings.agentProfileUrl,
    phone: settings.phoneHref,
    email: settings.emailHref,
    areas: settings.licensedAreas,
  });

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F7F5] text-[#242424]">
        {gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}

        <TrackingScripts gtmId={gtmId} ga4Id={ga4Id} googleAdsId={googleAdsId} />
        <StructuredData data={globalSchema} />

        <SiteHeader
          agentName={settings.agentName}
          brokerageName={settings.brokerageName}
          phoneDisplay={settings.phoneDisplay}
          phoneHref={settings.phoneHref}
        />

        <main className="flex-1">{children}</main>

        <SiteFooter settings={settings} />
      </body>
    </html>
  );
}
