"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, ArrowRight } from "lucide-react";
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

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "showing_request",
          intentLabel: `Showing Request — ${listingId}`,
          fullName,
          email,
          phone,
          preferredShowingDate,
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

      const json = (await res.json()) as { ok?: boolean; leadId?: string; error?: string };
      if (!res.ok) {
        setError(json.error || "Please verify your details and try again.");
        setSubmitting(false);
        return;
      }

      await trackConfirmedConversion({
        eventName: "showing_request_submit",
        leadId: json.leadId,
        category: "showing_request",
        listingId,
        email,
        phone,
        googleAdsId,
        googleAdsLabel,
        enhancedConversionsEnabled,
      });

      router.push(
        `/thank-you?category=showing_request&ref=${encodeURIComponent(json.leadId || "")}`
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
        <Calendar className="h-4 w-4 text-[#D6B77A]" />
        <h3 className="font-editorial text-2xl font-semibold text-[#111827]">
          Interested in This Property?
        </h3>
      </div>
      <p className="mt-1 text-xs text-[#242424]/70">
        Listing {listingId} · {listingPrice}
      </p>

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
        <div>
          <Label htmlFor="inq-date">Preferred Showing Date</Label>
          <Input
            id="inq-date"
            type="date"
            value={preferredShowingDate}
            onChange={(e) => setPreferredShowingDate(e.target.value)}
          />
        </div>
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
          <span>{submitting ? "Sending Request..." : "Request a Showing"}</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
