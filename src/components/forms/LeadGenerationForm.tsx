"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getStoredAttribution } from "@/lib/tracking/attribution";
import { trackConfirmedConversion } from "@/lib/tracking/events";
import { GoogleAdsConversionLabels } from "@/lib/types/cms";
import { LeadCategory } from "@/lib/types/crm";

interface LeadGenerationFormProps {
  defaultIntent?: LeadCategory;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  googleAdsId?: string;
  googleAdsLabels?: GoogleAdsConversionLabels;
  enhancedConversionsEnabled?: boolean;
}

const INTENT_OPTIONS: Array<{ value: LeadCategory; label: string }> = [
  { value: "buyer", label: "Buy a home" },
  { value: "seller", label: "Sell a home" },
  { value: "buy_sell", label: "Buy and sell" },
  { value: "investor", label: "Explore investment opportunities" },
  { value: "valuation", label: "Request property valuation" },
  { value: "consultation", label: "General consultation" },
];

export function LeadGenerationForm({
  defaultIntent = "buyer",
  heading = "Start Your Real Estate Conversation",
  subheading = "Share your goals below and Justin Idoine will follow up with personalized guidance tailored to your timeline.",
  submitLabel = "Connect With Justin",
  googleAdsId,
  googleAdsLabels,
  enhancedConversionsEnabled = true,
}: LeadGenerationFormProps) {
  const router = useRouter();
  const [formStartedAt] = useState(() => Date.now());
  const [category, setCategory] = useState<LeadCategory>(defaultIntent);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [budgetOrValue, setBudgetOrValue] = useState("");
  const [propertyType, setPropertyType] = useState("Single Family");
  const [bedrooms, setBedrooms] = useState("3+");
  const [timeline, setTimeline] = useState("1–3 Months");
  const [message, setMessage] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const intentLabel =
      INTENT_OPTIONS.find((opt) => opt.value === category)?.label || "General consultation";

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          intentLabel,
          fullName,
          email,
          phone,
          preferredLocation,
          budgetOrValue,
          propertyType,
          bedrooms,
          timeline,
          message,
          consentAccepted,
          attribution: getStoredAttribution(),
          honeypot,
          formStartedAt,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        leadId?: string;
        conversionEvent?:
          | "buyer_form_submit"
          | "seller_form_submit"
          | "valuation_form_submit";
        error?: string;
      };

      if (!res.ok) {
        setError(json.error || "Please verify your details and try again.");
        setSubmitting(false);
        return;
      }

      if (json.conversionEvent) {
        await trackConfirmedConversion({
          eventName: json.conversionEvent,
          leadId: json.leadId,
          category,
          email,
          phone,
          googleAdsId,
          googleAdsLabel: googleAdsLabels?.[json.conversionEvent],
          enhancedConversionsEnabled,
        });
      }

      router.push(
        `/thank-you?category=${encodeURIComponent(category)}&ref=${encodeURIComponent(
          json.leadId || ""
        )}`
      );
    } catch {
      setError("Network error while submitting your request. Please try again.");
      setSubmitting(false);
    }
  };

  const selectClass =
    "h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3 text-sm text-[#242424] focus:border-[#111827] focus:outline-none focus:ring-1 focus:ring-[#D6B77A]";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-[#111827]/10 bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(17,24,39,0.06)]"
    >
      <div className="border-b border-[#111827]/10 pb-5">
        <h3 className="font-editorial text-3xl font-semibold text-[#111827]">{heading}</h3>
        <p className="mt-1.5 text-sm text-[#242424]/75">{subheading}</p>
      </div>

      {/* Honeypot */}
      <input
        type="text"
        name="company_website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="lead-intent">What are you looking to do? *</Label>
          <select
            id="lead-intent"
            value={category}
            onChange={(e) => setCategory(e.target.value as LeadCategory)}
            className={selectClass}
            required
          >
            {INTENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="lead-name">Full Name *</Label>
          <Input
            id="lead-name"
            required
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="lead-email">Email Address *</Label>
          <Input
            id="lead-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="lead-phone">Phone Number *</Label>
          <Input
            id="lead-phone"
            type="tel"
            required
            placeholder="(555) 123-4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="lead-location">Preferred City / ZIP Code</Label>
          <Input
            id="lead-location"
            placeholder="City, town, or ZIP code"
            value={preferredLocation}
            onChange={(e) => setPreferredLocation(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="lead-budget">Budget or Estimated Property Value</Label>
          <Input
            id="lead-budget"
            placeholder="e.g. $750,000 – $1,200,000"
            value={budgetOrValue}
            onChange={(e) => setBudgetOrValue(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="lead-type">Preferred Property Type</Label>
          <select
            id="lead-type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className={selectClass}
          >
            <option value="Single Family">Single Family</option>
            <option value="Condominium">Condominium</option>
            <option value="Townhouse">Townhouse</option>
            <option value="Multi-Family">Multi-Family / Investment</option>
            <option value="Luxury Estate">Luxury Estate</option>
          </select>
        </div>

        <div>
          <Label htmlFor="lead-beds">Number of Bedrooms</Label>
          <select
            id="lead-beds"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className={selectClass}
          >
            <option value="1-2">1–2 Bedrooms</option>
            <option value="3+">3+ Bedrooms</option>
            <option value="4+">4+ Bedrooms</option>
            <option value="5+">5+ Bedrooms</option>
            <option value="Flexible">Flexible</option>
          </select>
        </div>

        <div>
          <Label htmlFor="lead-timeline">Buying / Selling Timeline</Label>
          <select
            id="lead-timeline"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className={selectClass}
          >
            <option value="Immediate (0–30 Days)">Immediate (0–30 Days)</option>
            <option value="1–3 Months">1–3 Months</option>
            <option value="3–6 Months">3–6 Months</option>
            <option value="6+ Months / Exploring">6+ Months / Exploring</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="lead-message">Additional Comments</Label>
          <Textarea
            id="lead-message"
            placeholder="Tell Justin about your goals, neighborhoods of interest, or questions..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#242424]/75 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#111827]/30 accent-[#111827]"
          />
          <span>
            I consent to be contacted by Justin Idoine (Real Brokerage) via phone, email, or text regarding my real estate inquiry, and I agree to the{" "}
            <Link href="/privacy-policy" className="font-medium underline text-[#111827]">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="font-medium underline text-[#111827]">
              Terms &amp; Conditions
            </Link>
            .
          </span>
        </label>

        {error ? (
          <p role="alert" className="rounded-sm bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}

        <Button type="submit" variant="gold" size="lg" className="w-full" disabled={submitting}>
          <span>{submitting ? "Submitting Request..." : submitLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#242424]/55">
          <ShieldCheck className="h-3.5 w-3.5 text-[#D6B77A]" />
          Private &amp; secure submission — your information is never sold to third-party lead brokers.
        </p>
      </div>
    </form>
  );
}
