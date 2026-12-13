import type { Metadata } from "next";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { LeadGenerationForm } from "@/components/forms/LeadGenerationForm";
import { TrackedLink } from "@/components/common/TrackedLink";
import { StructuredData, buildBreadcrumbSchema } from "@/components/seo/StructuredData";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://justinidoine-realestate.vercel.app";

export const metadata: Metadata = {
  title: "Contact Justin Idoine | Real Estate Inquiries & Consultations",
  description:
    "Connect with Justin Idoine at Real Brokerage for buying, selling, investment inquiries, or property valuations.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const cms = await storageRepo.getCms();
  const { siteSettings } = cms;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <StructuredData
        data={buildBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <Breadcrumbs items={[{ label: "Contact" }]} />

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Direct Connection
            </span>
            <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827] sm:text-5xl">
              Connect With Justin Idoine
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#242424]/75">
              Whether you are exploring homes, planning to list, or researching real estate opportunities, reach out directly for thoughtful, responsive guidance.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-sm border border-[#111827]/10 bg-white p-5">
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#D6B77A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#242424]/60">
                    Phone
                  </p>
                  <TrackedLink
                    eventName="phone_click"
                    category="contact_page_phone"
                    href={`tel:${siteSettings.phoneHref}`}
                    className="mt-1 block text-base font-semibold text-[#111827] hover:text-[#D6B77A]"
                  >
                    {siteSettings.phoneDisplay}
                  </TrackedLink>
                </div>
              </div>
            </div>

            <div className="rounded-sm border border-[#111827]/10 bg-white p-5">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#D6B77A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#242424]/60">
                    Email
                  </p>
                  <TrackedLink
                    eventName="email_click"
                    category="contact_page_email"
                    href={`mailto:${siteSettings.emailHref}`}
                    className="mt-1 block text-base font-semibold text-[#111827] hover:text-[#D6B77A] break-all"
                  >
                    {siteSettings.emailDisplay}
                  </TrackedLink>
                </div>
              </div>
            </div>

            <div className="rounded-sm border border-[#111827]/10 bg-white p-5">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#D6B77A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#242424]/60">
                    Brokerage &amp; Service Areas
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#111827]">
                    {siteSettings.brokerageName}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#242424]/75">
                    {siteSettings.licensedAreas.map((area) => (
                      <li key={area}>{area}</li>
                    ))}
                  </ul>
                  <a
                    href={siteSettings.agentProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#111827] underline decoration-[#D6B77A]"
                  >
                    Official Real Profile <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadGenerationForm
            googleAdsId={siteSettings.googleAdsId}
            googleAdsLabels={siteSettings.googleAdsLabels}
            enhancedConversionsEnabled={siteSettings.enhancedConversionsEnabled}
          />
        </div>
      </div>
    </div>
  );
}
