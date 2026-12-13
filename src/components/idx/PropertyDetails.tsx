"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Check,
  Heart,
  MapPin,
  Maximize2,
  Phone,
} from "lucide-react";
import { IDXProperty } from "@/lib/idx/types";
import { SavedPropertyRecord } from "@/lib/types/crm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PropertyInquiryForm } from "@/components/forms/PropertyInquiryForm";
import { trackEngagementClick } from "@/lib/tracking/events";

interface PropertyDetailsProps {
  property: IDXProperty;
  agentPhoneDisplay: string;
  agentPhoneHref: string;
  googleAdsId?: string;
  googleAdsLabel?: string;
  enhancedConversionsEnabled?: boolean;
}

export function PropertyDetails({
  property,
  agentPhoneDisplay,
  agentPhoneHref,
  googleAdsId,
  googleAdsLabel,
  enhancedConversionsEnabled,
}: PropertyDetailsProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const images = property.images.length ? property.images : ["/images/property-1.webp"];

  useEffect(() => {
    void fetch("/api/idx/saved")
      .then((r) => r.json())
      .then((json: { items?: SavedPropertyRecord[] }) => {
        if (json.items) {
          setIsSaved(json.items.some((i) => i.listingId === property.listingId));
        }
      })
      .catch(() => undefined);
  }, [property.listingId]);

  const handleToggleSave = async () => {
    const res = await fetch("/api/idx/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: property.listingId,
        address: `${property.address}, ${property.city}`,
        priceFormatted: property.priceFormatted,
        imageUrl: images[0],
      }),
    });
    const json = (await res.json()) as { saved?: boolean };
    if (typeof json.saved === "boolean") setIsSaved(json.saved);
  };

  return (
    <div className="space-y-10">
      {property.isDemo ? (
        <div className="flex items-start gap-3 rounded-sm border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <div>
            <p className="font-semibold">Demo Preview Listing — Sample Data Only</p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
              {property.mlsDisclaimer}
            </p>
          </div>
        </div>
      ) : null}

      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#111827]/10 pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={property.status === "New Listing" ? "gold" : "default"}>
              {property.status}
            </Badge>
            <Badge variant="subtle">{property.propertyType}</Badge>
            <span className="text-xs font-medium text-[#242424]/60">
              {property.isDemo ? `Sample ID: ${property.listingId}` : `MLS #${property.mlsNumber}`}
            </span>
          </div>
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#111827] sm:text-5xl">
            {property.address}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-[#242424]/75">
            <MapPin className="h-4 w-4 text-[#D6B77A]" />
            {property.city}, {property.state} {property.zipCode}
          </p>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-2">
          <div className="lg:text-right">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#242424]/60">
              List Price
            </span>
            <p className="font-editorial text-4xl font-bold text-[#111827]">
              {property.priceFormatted}
            </p>
          </div>
          <Button
            type="button"
            variant={isSaved ? "gold" : "outline"}
            size="sm"
            onClick={handleToggleSave}
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
            <span>{isSaved ? "Saved Property" : "Save Property"}</span>
          </Button>
        </div>
      </div>

      {/* Gallery + Inquiry Sidebar */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#111827]/5">
            <Image
              src={images[activeImage] || images[0]}
              alt={`${property.address} photo ${activeImage + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
          </div>

          {images.length > 1 ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`relative aspect-[3/2] overflow-hidden rounded-sm border-2 transition-all cursor-pointer ${
                    idx === activeImage
                      ? "border-[#D6B77A]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={src}
                    alt={`${property.address} thumbnail ${idx + 1}`}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4 rounded-sm border border-[#111827]/10 bg-white p-5 sm:grid-cols-4">
            <div className="flex items-center gap-3">
              <BedDouble className="h-5 w-5 text-[#D6B77A]" />
              <div>
                <p className="text-xs text-[#242424]/60">Bedrooms</p>
                <p className="font-semibold text-[#111827]">{property.bedrooms}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Bath className="h-5 w-5 text-[#D6B77A]" />
              <div>
                <p className="text-xs text-[#242424]/60">Bathrooms</p>
                <p className="font-semibold text-[#111827]">{property.bathrooms}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Maximize2 className="h-5 w-5 text-[#D6B77A]" />
              <div>
                <p className="text-xs text-[#242424]/60">Living Area</p>
                <p className="font-semibold text-[#111827]">
                  {property.sqft > 0 ? `${property.sqft.toLocaleString("en-US")} SqFt` : "—"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-[#D6B77A]" />
              <div>
                <p className="text-xs text-[#242424]/60">Year Built</p>
                <p className="font-semibold text-[#111827]">{property.yearBuilt || "N/A"}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-sm border border-[#111827]/10 bg-white p-6 sm:p-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#111827]">
              Property Overview
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#242424]/85">
              {property.description}
            </p>

            {property.features.length > 0 ? (
              <>
                <h3 className="mt-7 font-editorial text-xl font-semibold text-[#111827]">
                  Features &amp; Highlights
                </h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {property.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-center gap-2 text-sm text-[#242424]/85"
                    >
                      <Check className="h-4 w-4 text-[#D6B77A] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {/* Listing Attribution & Required MLS Disclosures */}
            <div className="mt-8 border-t border-[#111827]/10 pt-5 text-xs leading-relaxed text-[#242424]/65 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[#111827]">
                <Building2 className="h-4 w-4 text-[#D6B77A]" />
                <span>{property.listingOfficeAttribution}</span>
              </div>
              <p>{property.mlsDisclaimer}</p>
            </div>
          </div>
        </div>

        {/* Sticky Sidebar */}
        <aside className="space-y-6 lg:col-span-5 xl:col-span-4">
          <PropertyInquiryForm
            listingId={property.listingId}
            listingAddress={`${property.address}, ${property.city}, ${property.state} ${property.zipCode}`}
            listingPrice={property.priceFormatted}
            googleAdsId={googleAdsId}
            googleAdsLabel={googleAdsLabel}
            enhancedConversionsEnabled={enhancedConversionsEnabled}
          />

          <div className="rounded-sm border border-[#111827]/10 bg-[#111827] p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D6B77A]">
              Direct Representation
            </p>
            <h3 className="mt-2 font-editorial text-2xl font-semibold">
              Connect With Justin Idoine
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Have questions about neighborhood dynamics, disclosures, or financing strategy? Reach out directly.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button asChild variant="gold" className="w-full">
                <Link href="/contact">Contact Justin</Link>
              </Button>
              <a
                href={`tel:${agentPhoneHref}`}
                onClick={() =>
                  trackEngagementClick({
                    eventName: "phone_click",
                    category: "listing_sidebar_phone",
                    targetUrl: `tel:${agentPhoneHref}`,
                  })
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-sm border border-white/25 text-xs font-medium text-white hover:bg-white/10"
              >
                <Phone className="h-3.5 w-3.5 text-[#D6B77A]" />
                {agentPhoneDisplay}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
