"use client";

import { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getStoredAttribution } from "@/lib/tracking/attribution";

interface PropertyAlertsProps {
  defaultLocation?: string;
}

export function PropertyAlerts({ defaultLocation = "" }: PropertyAlertsProps) {
  const [formStartedAt] = useState(() => Date.now());
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [location, setLocation] = useState(defaultLocation);
  const [maxPrice, setMaxPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [frequency, setFrequency] = useState<"instant" | "daily" | "weekly">("daily");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/idx/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName: fullName || undefined,
          location: location || undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          bedrooms: bedrooms ? Number(bedrooms) : undefined,
          frequency,
          consentAccepted,
          attribution: getStoredAttribution(),
          honeypot,
          formStartedAt,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok) {
        setError(json.error || "Unable to save property alert.");
        return;
      }
      setSubmittedId(json.id || "Saved");
    } catch {
      setError("Network error while saving your property alert.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="rounded-sm border border-[#D6B77A]/50 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-editorial text-2xl font-semibold text-[#111827]">
              Property Alert Activated
            </h3>
            <p className="mt-1.5 text-sm text-[#242424]/75">
              Your custom listing alert preferences ({submittedId}) have been recorded. Justin can also curate matching opportunities directly for your criteria.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-[#111827]/10 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <Bell className="h-4 w-4 text-[#D6B77A]" />
        <h3 className="font-editorial text-2xl font-semibold text-[#111827]">
          Get Listing Alerts
        </h3>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-[#242424]/70">
        Receive email notifications when properties matching your preferences become available through our connected IDX feed.
      </p>

      {/* Honeypot */}
      <input
        type="text"
        name="website_url"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="mt-4 space-y-3">
        <div>
          <Label htmlFor="alert-email">Email Address *</Label>
          <Input
            id="alert-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="alert-name">Full Name</Label>
            <Input
              id="alert-name"
              placeholder="Optional"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="alert-location">City or ZIP</Label>
            <Input
              id="alert-location"
              placeholder="Preferred area"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="alert-max">Max Price</Label>
            <Input
              id="alert-max"
              type="number"
              min={0}
              placeholder="1500000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="alert-beds">Min Beds</Label>
            <Input
              id="alert-beds"
              type="number"
              min={1}
              max={10}
              placeholder="3"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="alert-freq">Frequency</Label>
            <select
              id="alert-freq"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as "instant" | "daily" | "weekly")}
              className="h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3 text-sm text-[#242424]"
            >
              <option value="instant">Instant</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        </div>

        <label className="flex items-start gap-2 pt-1 text-xs text-[#242424]/75 cursor-pointer">
          <input
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#111827]/30 accent-[#111827]"
            required
          />
          <span>
            I agree to receive property alert emails and accept the{" "}
            <a href="/privacy-policy" className="underline text-[#111827]">
              Privacy Policy
            </a>
            .
          </span>
        </label>

        {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}

        <Button type="submit" variant="default" className="w-full" disabled={submitting}>
          {submitting ? "Saving Alert..." : "Create Property Alert"}
        </Button>
      </div>
    </form>
  );
}
