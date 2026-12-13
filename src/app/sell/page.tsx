import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { SellerValuationForm } from "@/components/forms/SellerValuationForm";
import { StructuredData, buildBreadcrumbSchema } from "@/components/seo/StructuredData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sell Your Home | Request a Personalized Home Valuation",
  description:
    "Prepare your property for market with personalized pricing positioning and listing strategy from Justin Idoine at Real Brokerage.",
  alternates: { canonical: "/sell" },
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://justinidoine-realestate.vercel.app";

export default async function SellPage() {
  const cms = await storageRepo.getCms();
  const { homeContent, siteSettings, faqs } = cms;
  const sellFaqs = faqs
    .filter((f) => f.status === "published" && f.page === "sell")
    .sort((a, b) => a.order - b.order);

  const schemas: Array<Record<string, unknown>> = [
    buildBreadcrumbSchema(siteUrl, [
      { name: "Home", path: "/" },
      { name: "Sell Your Home", path: "/sell" },
    ]),
  ];

  if (sellFaqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: sellFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <StructuredData data={schemas} />
      <Breadcrumbs items={[{ label: "Sell Your Home" }]} />

      <div className="grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Seller Representation
            </span>
            <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827] sm:text-5xl">
              {homeContent.sellHeading}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#242424]/80">
              {homeContent.sellContent}
            </p>
          </div>

          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-sm shadow-lg">
            <Image
              src="/images/sell-luxury-exterior.webp"
              alt="Residential exterior ready for listing presentation"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>

          <div className="rounded-sm border border-[#111827]/10 bg-white p-6 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
              Clear Guidance From Consultation to Closing
            </h2>
            <ul className="space-y-2.5 text-sm text-[#242424]/80">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                <span>Comparable property review tailored to your home’s features and condition</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                <span>Practical pre-listing preparation recommendations</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                <span>Modern digital presentation and responsive buyer follow-up</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <SellerValuationForm
            ctaLabel={homeContent.sellCta}
            googleAdsId={siteSettings.googleAdsId}
            googleAdsLabels={siteSettings.googleAdsLabels}
            enhancedConversionsEnabled={siteSettings.enhancedConversionsEnabled}
          />
        </div>
      </div>

      {sellFaqs.length > 0 ? (
        <section className="mt-16 rounded-sm border border-[#111827]/10 bg-white p-8">
          <h2 className="font-editorial text-3xl font-semibold text-[#111827]">
            Home Selling Frequently Asked Questions
          </h2>
          <div className="mt-6 space-y-6">
            {sellFaqs.map((faq) => (
              <div key={faq.id} className="border-b border-[#111827]/10 pb-5 last:border-none last:pb-0">
                <h3 className="text-base font-semibold text-[#111827]">{faq.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#242424]/75">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
