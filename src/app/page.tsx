import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Home,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { storageRepo } from "@/lib/storage/repository";
import { idxService } from "@/lib/idx/idx-service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PropertySearch } from "@/components/idx/PropertySearch";
import { FeaturedPropertyGrid } from "@/components/idx/FeaturedPropertyGrid";
import { SellerValuationForm } from "@/components/forms/SellerValuationForm";
import { LeadGenerationForm } from "@/components/forms/LeadGenerationForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Justin Idoine | Personalized Real Estate Guidance & IDX Property Search",
  description:
    "Your next move in real estate starts here. Search properties, request a home valuation, or connect with Justin Idoine, Real Estate Agent affiliated with Real Brokerage.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [cms, featured] = await Promise.all([
    storageRepo.getCms(),
    idxService.getFeatured(6),
  ]);

  const { homeContent, siteSettings, neighborhoodGuides, testimonials } = cms;
  const publishedGuides = neighborhoodGuides.filter((g) => g.status === "published");
  const publishedTestimonials = testimonials.filter((t) => t.status === "published");

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#111827] text-white">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src="/images/hero-luxury-home.webp"
            alt="Luxury residential property architecture at twilight"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#111827]/75 via-[#111827]/55 to-[#111827]/95" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-20 lg:pt-28">
          <div className="max-w-3xl animate-editorial">
            <span className="inline-flex items-center gap-2 rounded-sm border border-[#D6B77A]/40 bg-[#111827]/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A] backdrop-blur-sm">
              {siteSettings.agentName} · {siteSettings.brokerageName}
            </span>

            <h1 className="mt-5 font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[64px]">
              {homeContent.heroHeadline}
            </h1>

            <p className="mt-4 text-lg font-medium tracking-wide text-[#D6B77A] sm:text-xl">
              {homeContent.heroSubheading}
            </p>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">
              {homeContent.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button asChild variant="gold" size="lg">
                <Link href="/property-search">
                  <span>{homeContent.heroPrimaryCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outlineLight" size="lg">
                <Link href="/contact">{homeContent.heroSecondaryCta}</Link>
              </Button>
            </div>
          </div>

          {/* Embedded Hero IDX Search Bar */}
          <div className="relative z-30 mt-12">
            <PropertySearch variant="hero" />
            <p className="mt-2.5 text-[11px] text-white/70">
              {featured.status.isLiveMlsConnected
                ? `Powered by ${featured.status.statusLabel}`
                : "IDX Search Interface Ready — Currently previewing clearly labelled sample properties until MLS credentials are connected."}
            </p>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PROPERTY SECTION */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              {featured.status.isLiveMlsConnected ? "Live IDX Feed" : "IDX Preview Showcase"}
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#111827] sm:text-5xl">
              {homeContent.featuredHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#242424]/75 sm:text-base">
              {homeContent.featuredSubheading}
            </p>
          </div>

          <Button asChild variant="outline">
            <Link href="/properties">
              <span>View All Properties</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {!featured.status.isLiveMlsConnected ? (
          <div className="mt-6 flex items-start gap-3 rounded-sm border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
            <p>
              <strong className="font-semibold">Demo Mode Notice:</strong>{" "}
              {featured.status.notice} These 6 sample residences demonstrate layout, filtering, and showing-request flows—they are not live MLS listings.
            </p>
          </div>
        ) : null}

        <div className="mt-10">
          <FeaturedPropertyGrid properties={featured.properties} />
        </div>
      </section>

      {/* 3. BUY A HOME SECTION */}
      <section className="border-y border-[#111827]/10 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-sm shadow-lg">
            <Image
              src="/images/buy-luxury-interior.webp"
              alt="Bright modern living room interior with white oak floors and tall windows"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Buyer Representation
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#111827] sm:text-5xl">
              {homeContent.buyHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#242424]/80">
              {homeContent.buyContent}
            </p>

            <ul className="mt-6 space-y-3">
              {homeContent.buyHighlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#242424]/85">
                  <CheckCircle2 className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="default" size="lg">
                <Link href="/property-search">
                  <span>{homeContent.buyCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/buy">Buyer Consultation</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SELL YOUR HOME SECTION */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
                Seller Strategy &amp; Valuation
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#111827] sm:text-5xl">
                {homeContent.sellHeading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#242424]/80">
                {homeContent.sellContent}
              </p>
            </div>

            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-sm shadow-md">
              <Image
                src="/images/sell-luxury-exterior.webp"
                alt="Curb appeal of a tailored residential exterior at golden hour"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <div className="rounded-sm border border-[#111827]/10 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111827]">
                What Your Seller Strategy Covers
              </p>
              <ul className="mt-3 space-y-2 text-sm text-[#242424]/80">
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#D6B77A]" />
                  <span>Property positioning &amp; pricing context</span>
                </li>
                <li className="flex items-center gap-2">
                  <Home className="h-4 w-4 text-[#D6B77A]" />
                  <span>Pre-listing preparation &amp; presentation plan</span>
                </li>
                <li className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[#D6B77A]" />
                  <span>Step-by-step timeline through closing</span>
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
      </section>

      {/* 5. ABOUT JUSTIN */}
      <section className="bg-[#111827] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="relative aspect-[10/11] w-full overflow-hidden rounded-sm border border-[#D6B77A]/30">
              <Image
                src={siteSettings.agentPhotoUrl || "/images/about-studio.webp"}
                alt="Justin Idoine Real Estate advisory studio"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Personal Real Estate Partner
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-white sm:text-5xl">
              {homeContent.aboutHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/80">
              {homeContent.aboutContent}
            </p>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {homeContent.aboutHighlights.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 rounded-sm border border-white/10 bg-white/5 p-3.5 text-sm text-white/85"
                >
                  <ShieldCheck className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button asChild variant="gold" size="lg">
                <Link href="/about-justin">Learn More About Justin</Link>
              </Button>
              <Button asChild variant="outlineLight" size="lg">
                <a
                  href={siteSettings.agentProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Official Real Profile</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONFIGURABLE SERVICE AREA GUIDES (CMS DRIVEN FOR GOOGLE ADS) */}
      {publishedGuides.length > 0 ? (
        <section className="mx-auto w-full max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Property Focus Areas
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#111827] sm:text-4xl">
              Explore Residences by Property Style
            </h2>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {publishedGuides.map((guide) => (
              <div
                key={guide.id}
                className="rounded-sm border border-[#111827]/10 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="subtle">{guide.city}</Badge>
                  <Link
                    href={
                      guide.city === "Primary Metro Area"
                        ? "/property-search?propertyType=Condominium"
                        : guide.city === "Surrounding Communities"
                        ? "/property-search?propertyType=Single%20Family"
                        : `/property-search?query=${encodeURIComponent(guide.city)}`
                    }
                    className="text-xs font-semibold text-[#111827] hover:text-[#D6B77A]"
                  >
                    Search Area →
                  </Link>
                </div>
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#111827]">
                  {guide.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#242424]/75">
                  {guide.summary}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 7. DEDICATED BUYER & SELLER LEAD GENERATION FORM */}
      <section className="mx-auto w-full max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <LeadGenerationForm
          googleAdsId={siteSettings.googleAdsId}
          googleAdsLabels={siteSettings.googleAdsLabels}
          enhancedConversionsEnabled={siteSettings.enhancedConversionsEnabled}
        />
      </section>

      {/* Optional Published Client Testimonials (Only shown when real ones are added in CMS) */}
      {publishedTestimonials.length > 0 ? (
        <section className="border-t border-[#111827]/10 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-editorial text-3xl font-semibold text-[#111827]">
              Client Perspectives
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {publishedTestimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="rounded-sm border border-[#111827]/10 bg-[#F7F7F5] p-6"
                >
                  <p className="text-sm leading-relaxed text-[#242424]/85">“{t.quote}”</p>
                  <footer className="mt-4 text-xs font-semibold text-[#111827]">
                    {t.clientName} · {t.transactionType}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 8. WHY REAL BROKERAGE SECTION */}
      <section className="border-t border-[#111827]/10 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              Brokerage Affiliation
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#111827] sm:text-5xl">
              {homeContent.whyRealHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#242424]/80">
              {homeContent.whyRealContent}
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button asChild variant="default">
                <a
                  href={siteSettings.brokerageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Visit Real Brokerage</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="outline">
                <Link href="/join-justin-at-real">For Agents: Join Real</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-sm shadow-lg">
              <Image
                src="/images/join-brokerage.webp"
                alt="Modern Real Brokerage glass architectural lounge"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
