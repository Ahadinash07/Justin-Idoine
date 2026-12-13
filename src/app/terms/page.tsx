import type { Metadata } from "next";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions | MLS & Fair Housing Disclosures",
  description:
    "Terms of Use, Fair Housing commitment, brokerage affiliation, and MLS/IDX listing disclaimers for Justin Idoine Real Estate.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const cms = await storageRepo.getCms();
  const { siteSettings } = cms;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Terms & Conditions" }]} />
      <div className="rounded-sm border border-[#111827]/10 bg-white p-8 sm:p-12 space-y-6 text-sm leading-relaxed text-[#242424]/85">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
            Terms &amp; Compliance
          </span>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-1 text-xs text-[#242424]/60">Last updated: December 13, 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            1. Brokerage Affiliation
          </h2>
          <p>
            {siteSettings.agentName} is affiliated with {siteSettings.brokerageName} ({siteSettings.brokerageUrl}). Information provided on this website is for general informational and personal consumer real estate inquiry purposes only and does not constitute legal, tax, or financial advice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            2. IDX &amp; MLS Data Disclaimer
          </h2>
          <p>{siteSettings.mlsDisclosures}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            3. Valuation Disclaimer
          </h2>
          <p>
            Property valuation requests submitted through this website initiate a personal review by {siteSettings.agentName}. They do not constitute a formal licensed real estate appraisal.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
            4. Fair Housing &amp; Equal Opportunity
          </h2>
          <p>{siteSettings.fairHousingStatement}</p>
        </section>
      </div>
    </div>
  );
}
