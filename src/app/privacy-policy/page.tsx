import type { Metadata } from "next";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Justin Idoine Real Estate detailing lead data collection, cookies, Google Analytics / Ads attribution, and IDX disclosures.",
  alternates: { canonical: "/privacy-policy" },
};

export default async function PrivacyPolicyPage() {
  const cms = await storageRepo.getCms();
  const { siteSettings } = cms;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
      <div className="rounded-sm border border-[#111827]/10 bg-white p-8 sm:p-12 space-y-6 text-sm leading-relaxed text-[#242424]/85">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
            Legal &amp; Data Privacy
          </span>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827]">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-[#242424]/60">Last updated: December 13, 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            1. Information We Collect
          </h2>
          <p>
            When you submit an inquiry, property showing request, home valuation request, or property alert form on this website operated for {siteSettings.agentName} (affiliated with {siteSettings.brokerageName}), we collect the contact and property preference details you voluntarily provide—such as your full name, email address, phone number, target location, budget or estimated value, and message.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            2. Analytics, Cookies &amp; Advertising Attribution
          </h2>
          <p>
            To understand how visitors discover our services and measure advertising performance, this site may use Google Tag Manager, Google Analytics 4 (GA4), and Google Ads conversion tracking, including first-party campaign parameters (such as GCLID, GBRAID, WBRAID, and UTM parameters) and privacy-hashed Enhanced Conversions when consented and enabled.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            3. How Your Information Is Used
          </h2>
          <p>
            Your information is used strictly to respond to your real estate inquiry, coordinate requested property showings, send requested listing alerts, and maintain client communication records. We do not sell your personal contact information to third-party lead aggregators.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            4. Your Rights &amp; Contact
          </h2>
          <p>
            You may opt out of property alerts or request access, correction, or deletion of your stored lead information at any time by contacting{" "}
            <a href={`mailto:${siteSettings.emailHref}`} className="underline text-[#111827]">
              {siteSettings.emailDisplay}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
