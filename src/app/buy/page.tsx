import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { LeadGenerationForm } from "@/components/forms/LeadGenerationForm";
import { PropertyAlerts } from "@/components/idx/PropertyAlerts";
import { StructuredData, buildBreadcrumbSchema } from "@/components/seo/StructuredData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buy a Home | Personalized Buyer Representation",
  description:
    "Browse homes for sale, set custom property alerts, and schedule private showings with Justin Idoine at Real Brokerage.",
  alternates: { canonical: "/buy" },
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://justinidoine-realestate.vercel.app";

export default async function BuyPage() {
  const cms = await storageRepo.getCms();
  const { homeContent, siteSettings, faqs } = cms;
  const buyFaqs = faqs
    .filter((f) => f.status === "published" && f.page === "buy")
    .sort((a, b) => a.order - b.order);

  const schemas: Array<Record<string, unknown>> = [
    buildBreadcrumbSchema(siteUrl, [
      { name: "Home", path: "/" },
      { name: "Buy a Home", path: "/buy" },
    ]),
  ];

  if (buyFaqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: buyFaqs.map((faq) => ({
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
      <Breadcrumbs items={[{ label: "Buy a Home" }]} />

      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
            Buyer Advisory
          </span>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827] sm:text-5xl">
            {homeContent.buyHeading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#242424]/80">
            {homeContent.buyContent}
          </p>

          <ul className="mt-6 space-y-3">
            {homeContent.buyHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[#242424]/85">
                <CheckCircle2 className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="/property-search">
                <span>{homeContent.buyCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/properties">Browse Properties</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-sm shadow-lg">
            <Image
              src="/images/buy-luxury-interior.webp"
              alt="Luxury home living space for buyers"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <LeadGenerationForm
            defaultIntent="buyer"
            heading="Request a Buyer Consultation"
            subheading="Share your desired location, price range, and home features so Justin can build a tailored search plan."
            submitLabel="Start Buyer Consultation"
            googleAdsId={siteSettings.googleAdsId}
            googleAdsLabels={siteSettings.googleAdsLabels}
            enhancedConversionsEnabled={siteSettings.enhancedConversionsEnabled}
          />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <PropertyAlerts />
        </div>
      </div>

      {buyFaqs.length > 0 ? (
        <section className="mt-16 rounded-sm border border-[#111827]/10 bg-white p-8">
          <h2 className="font-editorial text-3xl font-semibold text-[#111827]">
            Buyer Questions &amp; Answers
          </h2>
          <div className="mt-6 space-y-6">
            {buyFaqs.map((faq) => (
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
