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

interface SellerValuationFormProps {
  ctaLabel?: string;
  googleAdsId?: string;
  googleAdsLabels?: GoogleAdsConversionLabels;
  enhancedConversionsEnabled?: boolean;
}

export function SellerValuationForm({
  ctaLabel = "Request a Home Valuation",
  googleAdsId,
  googleAdsLabels,
  enhancedConversionsEnabled = true,
}: SellerValuationFormProps) {
  const router = useRouter();
  const [formStartedAt] = useState(() => Date.now());
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [propertyType, setPropertyType] = useState("Single Family");
  const [budgetOrValue, setBudgetOrValue] = useState("");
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

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "valuation",
          intentLabel: "Request property valuation",
          fullName,
          email,
          phone,
          propertyAddress,
          preferredLocation: propertyAddress,
          propertyType,
          budgetOrValue: budgetOrValue || undefined,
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
        error?: string;
      };

      if (!res.ok) {
        setError(json.error || "Please check the required fields and try again.");
        setSubmitting(false);
        return;
      }

      await trackConfirmedConversion({
        eventName: "valuation_form_submit",
        leadId: json.leadId,
        category: "valuation",
        email,
        phone,
        googleAdsId,
        googleAdsLabel: googleAdsLabels?.valuation_form_submit,
        enhancedConversionsEnabled,
      });

      router.push(
        `/thank-you?category=valuation&ref=${encodeURIComponent(json.leadId || "")}`
      );
    } catch {
      setError("Network error submitting your valuation request.");
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-[#111827]/10 bg-white p-6 sm:p-8 shadow-sm"
    >
      <h3 className="font-editorial text-2xl font-semibold text-[#111827]">
        Personalized Property Valuation Request
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[#242424]/70">
        Justin prepares personalized market positioning insights directly—never automated instant guesswork.
      </p>

      <input
        type="text"
        name="seller_hp"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="seller-name">Full Name *</Label>
          <Input
            id="seller-name"
            required
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="seller-email">Email *</Label>
          <Input
            id="seller-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="seller-phone">Phone *</Label>
          <Input
            id="seller-phone"
            type="tel"
            required
            placeholder="(555) 123-4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="seller-type">Property Type *</Label>
          <select
            id="seller-type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3 text-sm text-[#242424]"
          >
            <option value="Single Family">Single Family</option>
            <option value="Condominium">Condominium</option>
            <option value="Townhouse">Townhouse</option>
            <option value="Multi-Family">Multi-Family</option>
            <option value="Luxury Estate">Luxury Estate</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="seller-address">Property Address *</Label>
          <Input
            id="seller-address"
            required
            placeholder="Street address, city, state, ZIP"
            value={propertyAddress}
            onChange={(e) => setPropertyAddress(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="seller-value">Estimated Property Value (Optional)</Label>
          <Input
            id="seller-value"
            placeholder="Optional estimate"
            value={budgetOrValue}
            onChange={(e) => setBudgetOrValue(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="seller-timeline">Desired Selling Timeline *</Label>
          <select
            id="seller-timeline"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3 text-sm text-[#242424]"
          >
            <option value="As Soon As Possible">As Soon As Possible</option>
            <option value="1–3 Months">1–3 Months</option>
            <option value="3–6 Months">3–6 Months</option>
            <option value="6+ Months / Planning">6+ Months / Planning</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="seller-comments">Additional Comments</Label>
          <Textarea
            id="seller-comments"
            placeholder="Recent upgrades, target timing, or questions about preparing your property..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <label className="flex items-start gap-2 text-xs text-[#242424]/75 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#111827]"
          />
          <span>
            I agree to be contacted regarding this property valuation request under the{" "}
            <Link href="/privacy-policy" className="underline text-[#111827]">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}

        <Button type="submit" variant="default" size="lg" className="w-full" disabled={submitting}>
          <span>{submitting ? "Submitting..." : ctaLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#242424]/55">
          <ShieldCheck className="h-3.5 w-3.5 text-[#D6B77A]" />
          No automated estimate spam — personalized guidance from Justin Idoine.
        </p>
      </div>
    </form>
  );
}
