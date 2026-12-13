import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, ShieldCheck, ArrowRight } from "lucide-react";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { LeadGenerationForm } from "@/components/forms/LeadGenerationForm";
import { StructuredData, buildBreadcrumbSchema } from "@/components/seo/StructuredData";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://justinidoine-realestate.vercel.app";

export const metadata: Metadata = {
  title: "About Justin Idoine | Real Estate Partner at Real Brokerage",
  description:
    "Meet Justin Idoine, affiliated with Real Brokerage. Personalized guidance for home buyers, sellers, and real estate investors.",
  alternates: { canonical: "/about-justin" },
};

export default async function AboutJustinPage() {
  const cms = await storageRepo.getCms();
  const { homeContent, siteSettings } = cms;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <StructuredData
        data={buildBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "About Justin", path: "/about-justin" },
        ])}
      />
      <Breadcrumbs items={[{ label: "About Justin" }]} />

      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="relative aspect-[10/11] w-full overflow-hidden rounded-sm border border-[#111827]/15 shadow-lg">
            <Image
              src={siteSettings.agentPhotoUrl || "/images/about-studio.webp"}
              alt="Justin Idoine Real Estate advisory studio"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
            {siteSettings.agentName} · {siteSettings.brokerageName}
          </span>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827] sm:text-5xl">
            {homeContent.aboutHeading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#242424]/80">
            {homeContent.aboutContent}
          </p>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {homeContent.aboutHighlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-sm border border-[#111827]/10 bg-white p-3.5 text-sm text-[#242424]/85"
              >
                <ShieldCheck className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Button asChild variant="gold" size="lg">
              <Link href="/contact">
                <span>Connect With Justin</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a
                href={siteSettings.agentProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>View Official Real Profile</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Why Real Brokerage */}
      <section className="mt-20 rounded-sm border border-[#111827]/10 bg-[#111827] p-8 text-white sm:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Brokerage Partnership
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold sm:text-4xl">
              {homeContent.whyRealHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
              {homeContent.whyRealContent}
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Button asChild variant="gold" size="lg">
              <a
                href={siteSettings.brokerageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Learn About Real</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-16 max-w-4xl">
        <LeadGenerationForm
          defaultIntent="consultation"
          heading="Schedule a Personal Consultation"
          googleAdsId={siteSettings.googleAdsId}
          googleAdsLabels={siteSettings.googleAdsLabels}
          enhancedConversionsEnabled={siteSettings.enhancedConversionsEnabled}
        />
      </div>
    </div>
  );
}
