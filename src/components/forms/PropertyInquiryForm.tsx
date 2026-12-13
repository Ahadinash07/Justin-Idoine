"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, MessageSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getStoredAttribution } from "@/lib/tracking/attribution";
import { trackConfirmedConversion } from "@/lib/tracking/events";

interface PropertyInquiryFormProps {
  listingId: string;
  listingAddress: string;
  listingPrice: string;
  googleAdsId?: string;
  googleAdsLabel?: string;
  enhancedConversionsEnabled?: boolean;
}

export function PropertyInquiryForm({
  listingId,
  listingAddress,
  listingPrice,
  googleAdsId,
  googleAdsLabel,
  enhancedConversionsEnabled = true,
}: PropertyInquiryFormProps) {
  const router = useRouter();
  const [formStartedAt] = useState(() => Date.now());
  const [inquiryType, setInquiryType] = useState<"showing_request" | "property_inquiry">(
    "showing_request"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredShowingDate, setPreferredShowingDate] = useState("");
  const [message, setMessage] = useState(
    `I would like to request a private showing or additional details for ${listingAddress} (${listingId}).`
  );
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const listingUrl =
      typeof window !== "undefined" ? window.location.href : `/properties/${listingId}`;

    const intentLabel =
      inquiryType === "showing_request"
        ? `Showing Request — ${listingId}`
        : `Property Inquiry — ${listingId}`;

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: inquiryType,
          intentLabel,
          fullName,
          email,
          phone,
          preferredShowingDate:
            inquiryType === "showing_request" ? preferredShowingDate : undefined,
          message,
          listingId,
          listingAddress,
          listingUrl,
          listingPrice,
          consentAccepted,
          attribution: getStoredAttribution(),
          honeypot,
          formStartedAt,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        leadId?: string;
        conversionEvent?: "showing_request_submit" | "property_inquiry_submit";
        error?: string;
      };
      if (!res.ok) {
        setError(json.error || "Please verify your details and try again.");
        setSubmitting(false);
        return;
      }

      await trackConfirmedConversion({
        eventName:
          json.conversionEvent ||
          (inquiryType === "showing_request"
            ? "showing_request_submit"
            : "property_inquiry_submit"),
        leadId: json.leadId,
        category: inquiryType,
        listingId,
        email,
        phone,
        googleAdsId,
        googleAdsLabel,
        enhancedConversionsEnabled,
      });

      router.push(
        `/thank-you?category=${encodeURIComponent(inquiryType)}&ref=${encodeURIComponent(
          json.leadId || ""
        )}`
      );
    } catch {
      setError("Network error while sending showing request.");
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-[#111827]/15 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-2">
        {inquiryType === "showing_request" ? (
          <Calendar className="h-4 w-4 text-[#D6B77A]" />
        ) : (
          <MessageSquare className="h-4 w-4 text-[#D6B77A]" />
        )}
        <h3 className="font-editorial text-2xl font-semibold text-[#111827]">
          Interested in This Property?
        </h3>
      </div>
      <p className="mt-1 text-xs text-[#242424]/70">
        Listing {listingId} · {listingPrice}
      </p>

      {/* Inquiry Type Toggle */}
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-sm bg-[#F7F7F5] p-1">
        <button
          type="button"
          onClick={() => setInquiryType("showing_request")}
          className={`rounded-sm py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            inquiryType === "showing_request"
              ? "bg-[#111827] text-white"
              : "text-[#242424]/70 hover:text-[#111827]"
          }`}
        >
          Request a Showing
        </button>
        <button
          type="button"
          onClick={() => setInquiryType("property_inquiry")}
          className={`rounded-sm py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            inquiryType === "property_inquiry"
              ? "bg-[#111827] text-white"
              : "text-[#242424]/70 hover:text-[#111827]"
          }`}
        >
          Ask a Question
        </button>
      </div>

      <input
        type="text"
        name="inquiry_hp"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="mt-4 space-y-3">
        <div>
          <Label htmlFor="inq-name">Full Name *</Label>
          <Input
            id="inq-name"
            required
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="inq-email">Email *</Label>
          <Input
            id="inq-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="inq-phone">Phone *</Label>
          <Input
            id="inq-phone"
            type="tel"
            required
            placeholder="(555) 123-4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        {inquiryType === "showing_request" ? (
          <div>
            <Label htmlFor="inq-date">Preferred Showing Date</Label>
            <Input
              id="inq-date"
              type="date"
              value={preferredShowingDate}
              onChange={(e) => setPreferredShowingDate(e.target.value)}
            />
          </div>
        ) : null}
        <div>
          <Label htmlFor="inq-msg">Message</Label>
          <Textarea
            id="inq-msg"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <label className="flex items-start gap-2 text-xs text-[#242424]/75 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#111827]"
          />
          <span>
            I agree to be contacted by Justin Idoine regarding this property and accept the{" "}
            <Link href="/privacy-policy" className="underline text-[#111827]">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}

        <Button type="submit" variant="gold" className="w-full" disabled={submitting}>
          <span>
            {submitting
              ? "Sending Request..."
              : inquiryType === "showing_request"
              ? "Request a Showing"
              : "Send Property Inquiry"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
