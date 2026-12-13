import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Layers, Laptop, TrendingUp, Users } from "lucide-react";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { TrackedLink } from "@/components/common/TrackedLink";
import { StructuredData, buildBreadcrumbSchema } from "@/components/seo/StructuredData";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://justinidoine-realestate.vercel.app";

export const metadata: Metadata = {
  title: "Join Justin Idoine at Real Brokerage | Agent Opportunities",
  description:
    "Build your real estate business with Real Brokerage. Explore technology, agent support, revenue-share and equity opportunities subject to eligibility, and register with Justin Idoine.",
  alternates: { canonical: "/join-justin-at-real" },
};

export default async function JoinRealPage() {
  const cms = await storageRepo.getCms();
  const { homeContent, siteSettings, faqs } = cms;
  const joinFaqs = faqs
    .filter((f) => f.status === "published" && f.page === "join")
    .sort((a, b) => a.order - b.order);

  const icons = [Laptop, Users, TrendingUp, Layers];

  const schemas: Array<Record<string, unknown>> = [
    buildBreadcrumbSchema(siteUrl, [
      { name: "Home", path: "/" },
      { name: "Join Real Brokerage", path: "/join-justin-at-real" },
    ]),
  ];

  if (joinFaqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: joinFaqs.map((faq) => ({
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
    <div className="flex flex-col">
      <StructuredData data={schemas} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#111827] py-20 text-white">
        <div className="absolute inset-0 opacity-30">
          <Image
            src="/images/join-brokerage.webp"
            alt="Modern Real Brokerage office lounge"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Join Real" }]} />
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Agent Partnership · Real Brokerage
            </span>
            <h1 className="mt-3 font-editorial text-4xl font-semibold sm:text-6xl">
              {homeContent.joinRealHeadline}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85 sm:text-lg">
              {homeContent.joinRealContent}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild variant="gold" size="lg">
                <TrackedLink
                  eventName="recruitment_click"
                  category="join_real_hero"
                  href={siteSettings.agentRegistrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{homeContent.joinRealCta}</span>
                  <ExternalLink className="h-4 w-4" />
                </TrackedLink>
              </Button>
              <Button asChild variant="outlineLight" size="lg">
                <Link href="/contact">
                  <span>Connect With Justin First</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-white/65">
              Referral attribution preserved for sponsor: Justin Idoine (<code className="font-mono text-[#D6B77A]">justin-idoine</code>).
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
            Platform Pillars
          </span>
          <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#111827] sm:text-4xl">
            Why Agents Explore Real Brokerage
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {homeContent.joinRealBenefits.map((benefit, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={benefit.title}
                className="rounded-sm border border-[#111827]/10 bg-white p-7 shadow-sm"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-sm bg-[#111827] text-[#D6B77A]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#111827]">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#242424]/75">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-sm border border-[#D6B77A]/40 bg-white p-8 text-center shadow-sm">
          <h3 className="font-editorial text-3xl font-semibold text-[#111827]">
            Ready to Take the Next Step?
          </h3>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[#242424]/75">
            Continue directly to Real Brokerage’s official agent onboarding portal with Justin Idoine listed as your sponsor, or view Justin’s{" "}
            <a
              href={siteSettings.agentReferralUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#111827]"
            >
              official referral page
            </a>
            . Revenue-sharing and equity opportunities are subject to Real Brokerage’s current program rules and eligibility requirements.
          </p>
          <div className="mt-6 flex justify-center">
            <Button asChild variant="gold" size="lg">
              <TrackedLink
                eventName="recruitment_click"
                category="join_real_bottom_cta"
                href={siteSettings.agentRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{homeContent.joinRealCta}</span>
                <ExternalLink className="h-4 w-4" />
              </TrackedLink>
            </Button>
          </div>
        </div>

        {joinFaqs.length > 0 ? (
          <div className="mt-16 rounded-sm border border-[#111827]/10 bg-white p-8">
            <h2 className="font-editorial text-3xl font-semibold text-[#111827]">
              Agent Onboarding FAQs
            </h2>
            <div className="mt-6 space-y-5">
              {joinFaqs.map((faq) => (
                <div key={faq.id} className="border-b border-[#111827]/10 pb-4 last:border-none last:pb-0">
                  <h3 className="text-base font-semibold text-[#111827]">{faq.question}</h3>
                  <p className="mt-1.5 text-sm text-[#242424]/75">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
