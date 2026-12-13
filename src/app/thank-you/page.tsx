import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Thank You | Inquiry Received",
  description: "Thank you for contacting Justin Idoine at Real Brokerage.",
  robots: { index: false, follow: false },
};

const CATEGORY_COPY: Record<string, { title: string; detail: string }> = {
  buyer: {
    title: "Your Buyer Inquiry Is Confirmed",
    detail:
      "Justin will review your property preferences and follow up with tailored listings and next steps.",
  },
  seller: {
    title: "Your Seller Consultation Request Is Confirmed",
    detail:
      "Justin will prepare positioning thoughts and reach out to discuss your property and selling timeline.",
  },
  valuation: {
    title: "Your Home Valuation Request Is Confirmed",
    detail:
      "Justin will review your property details and comparable market activity before sharing personalized pricing insights.",
  },
  showing_request: {
    title: "Your Showing Request Is Confirmed",
    detail:
      "Justin has received your listing reference and preferred date, and will follow up promptly to coordinate availability.",
  },
  investor: {
    title: "Your Investment Inquiry Is Confirmed",
    detail:
      "Justin will review your investment criteria and connect with you directly to discuss opportunities.",
  },
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; ref?: string }>;
}) {
  const sp = await searchParams;
  const copy =
    (sp.category && CATEGORY_COPY[sp.category]) || {
      title: "Thank You — Your Request Has Been Received",
      detail:
        "Justin Idoine has received your information and will follow up with personalized real estate guidance shortly.",
    };

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-sm border border-[#111827]/10 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
          Justin Idoine · Real Brokerage
        </span>

        <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827] sm:text-5xl">
          {copy.title}
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#242424]/80">
          {copy.detail}
        </p>

        {sp.ref ? (
          <p className="mt-4 inline-block rounded-sm bg-[#F7F7F5] px-4 py-1.5 text-xs font-medium text-[#111827]">
            Reference ID: <span className="font-mono font-semibold">{sp.ref}</span>
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <Button asChild variant="gold" size="lg">
            <Link href="/property-search">
              <Search className="h-4 w-4" />
              <span>Browse Properties</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">
              <span>Return Home</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
