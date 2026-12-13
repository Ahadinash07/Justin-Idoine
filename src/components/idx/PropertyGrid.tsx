"use client";

import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, Heart, Maximize2, ArrowRight, MapPin } from "lucide-react";
import { IDXProperty } from "@/lib/idx/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PropertyGridProps {
  properties: IDXProperty[];
  savedIds?: string[];
  onToggleSave?: (property: IDXProperty) => void;
  highlightedId?: string | null;
  onHoverProperty?: (listingId: string | null) => void;
  onResetFilters?: () => void;
  columns?: 2 | 3;
}

export function PropertyGrid({
  properties,
  savedIds = [],
  onToggleSave,
  highlightedId,
  onHoverProperty,
  onResetFilters,
  columns = 3,
}: PropertyGridProps) {
  if (properties.length === 0) {
    return (
      <div className="rounded-sm border border-[#111827]/10 bg-white p-12 text-center">
        <p className="font-editorial text-2xl font-semibold text-[#111827]">
          No Matching Properties Found
        </p>
        <p className="mt-2 text-sm text-[#242424]/70">
          Try widening your price range, clearing bedroom minimums, or resetting your filters to view all available listings.
        </p>
        {onResetFilters ? (
          <Button
            type="button"
            variant="gold"
            size="sm"
            className="mt-5"
            onClick={onResetFilters}
          >
            Show All Available Listings
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-6 sm:grid-cols-2",
        columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
      )}
    >
      {properties.map((property) => {
        const isSaved = savedIds.includes(property.listingId);
        const isHighlighted = highlightedId === property.listingId;

        return (
          <article
            key={property.listingId}
            onMouseEnter={() => onHoverProperty?.(property.listingId)}
            onMouseLeave={() => onHoverProperty?.(null)}
            className={cn(
              "group flex flex-col overflow-hidden rounded-sm border bg-white transition-all duration-300",
              isHighlighted
                ? "border-[#D6B77A] ring-2 ring-[#D6B77A]/40 shadow-lg"
                : "border-[#111827]/10 shadow-[0_2px_18px_rgba(17,24,39,0.04)] hover:-translate-y-0.5 hover:shadow-xl"
            )}
          >
            <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#111827]/5">
              <Image
                src={property.images[0] || "/images/property-1.webp"}
                alt={`${property.title} — ${property.address}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />

              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <Badge variant={property.status === "New Listing" ? "gold" : "default"}>
                  {property.status}
                </Badge>
                {property.isDemo ? (
                  <Badge variant="demo">Sample Preview</Badge>
                ) : null}
              </div>

              {onToggleSave ? (
                <button
                  type="button"
                  aria-label={isSaved ? "Remove from saved properties" : "Save property"}
                  onClick={() => onToggleSave(property)}
                  className={cn(
                    "absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer",
                    isSaved
                      ? "bg-[#D6B77A] text-[#111827]"
                      : "bg-[#111827]/65 text-white hover:bg-[#111827]"
                  )}
                >
                  <Heart className={cn("h-4 w-4", isSaved && "fill-current")} />
                </button>
              ) : null}

              <div className="absolute bottom-3 left-3 rounded-sm bg-[#111827]/90 px-3 py-1.5 text-white backdrop-blur-sm">
                <p className="text-lg font-semibold tracking-tight">{property.priceFormatted}</p>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6B77A]">
                  {property.propertyType}
                </span>
                <span className="text-[11px] text-[#242424]/55">
                  {property.isDemo ? `ID: ${property.listingId}` : `MLS #${property.mlsNumber}`}
                </span>
              </div>

              <h3 className="mt-1.5 font-editorial text-2xl font-semibold text-[#111827] leading-snug">
                <Link
                  href={`/properties/${encodeURIComponent(property.listingId)}`}
                  className="hover:text-[#D6B77A] transition-colors"
                >
                  {property.address}
                </Link>
              </h3>

              <p className="mt-1 flex items-center gap-1 text-xs text-[#242424]/65">
                <MapPin className="h-3.5 w-3.5 text-[#D6B77A] shrink-0" />
                <span>
                  {property.city}, {property.state} {property.zipCode}
                </span>
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[#111827]/10 py-3 text-xs text-[#242424]/80">
                <div className="flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4 text-[#111827]/60" />
                  <span>{property.bedrooms} Beds</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Bath className="h-4 w-4 text-[#111827]/60" />
                  <span>{property.bathrooms} Baths</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Maximize2 className="h-4 w-4 text-[#111827]/60" />
                  <span>{property.sqft > 0 ? `${property.sqft.toLocaleString("en-US")} SqFt` : "—"}</span>
                </div>
              </div>

              <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                <Button asChild variant="outline" size="sm" className="w-full justify-between">
                  <Link href={`/properties/${encodeURIComponent(property.listingId)}`}>
                    <span>View Property</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
