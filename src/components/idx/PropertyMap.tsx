"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, MapPin, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { IDXProperty } from "@/lib/idx/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PropertyMapProps {
  properties: IDXProperty[];
  highlightedId?: string | null;
  onSelectProperty?: (property: IDXProperty) => void;
  onSearchBounds?: (bounds: { north: number; south: number; east: number; west: number }) => void;
}

export function PropertyMap({
  properties,
  highlightedId,
  onSelectProperty,
  onSearchBounds,
}: PropertyMapProps) {
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(properties[0]?.listingId || null);

  const selected = useMemo(() => {
    if (properties.length === 0) return null;
    return (
      properties.find((p) => p.listingId === (highlightedId || selectedId)) ||
      properties.find((p) => p.listingId === selectedId) ||
      properties[0]
    );
  }, [properties, highlightedId, selectedId]);

  const bounds = useMemo(() => {
    if (properties.length === 0) {
      return { minLat: 42.33, maxLat: 42.38, minLng: -71.15, maxLng: -71.03 };
    }
    const lats = properties.map((p) => p.coordinates.lat);
    const lngs = properties.map((p) => p.coordinates.lng);
    const padLat = 0.012 / zoom;
    const padLng = 0.018 / zoom;
    return {
      minLat: Math.min(...lats) - padLat,
      maxLat: Math.max(...lats) + padLat,
      minLng: Math.min(...lngs) - padLng,
      maxLng: Math.max(...lngs) + padLng,
    };
  }, [properties, zoom]);

  const toPercent = (lat: number, lng: number) => {
    const latSpan = Math.max(0.001, bounds.maxLat - bounds.minLat);
    const lngSpan = Math.max(0.001, bounds.maxLng - bounds.minLng);
    const x = ((lng - bounds.minLng) / lngSpan) * 100;
    const y = (1 - (lat - bounds.minLat) / latSpan) * 100;
    return {
      x: Math.min(92, Math.max(8, x)),
      y: Math.min(86, Math.max(12, y)),
    };
  };

  return (
    <div className="relative overflow-hidden rounded-sm border border-[#111827]/15 bg-[#e9ecef]">
      {/* Architectural Grid Map Canvas */}
      <div className="relative h-[440px] w-full bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          viewBox="0 0 800 440"
          preserveAspectRatio="none"
        >
          <path d="M0,120 Q220,75 440,145 T800,110" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M0,260 Q280,210 510,275 T800,235" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M180,0 Q230,190 190,440" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
          <path d="M540,0 Q500,210 560,440" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
        </svg>

        {/* Map Toolbar */}
        <div className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-56px)] flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-sm bg-[#111827] px-3 py-1.5 text-xs font-medium text-white shadow">
            <Compass className="h-3.5 w-3.5 text-[#D6B77A]" />
            <span>Interactive IDX Map View ({properties.length})</span>
          </div>
          {onSearchBounds ? (
            <Button
              type="button"
              size="sm"
              variant="gold"
              className="h-8 px-3 text-xs"
              onClick={() =>
                onSearchBounds({
                  north: bounds.maxLat,
                  south: bounds.minLat,
                  east: bounds.maxLng,
                  west: bounds.minLng,
                })
              }
            >
              Search This Area
            </Button>
          ) : null}
        </div>

        {/* Zoom controls */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-1">
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.35))}
            className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-[#111827] shadow hover:bg-[#F7F7F5] cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => setZoom((z) => Math.max(0.7, z - 0.35))}
            className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-[#111827] shadow hover:bg-[#F7F7F5] cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Reset map zoom"
            onClick={() => setZoom(1)}
            className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-[#111827] shadow hover:bg-[#F7F7F5] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Markers */}
        {properties.map((property) => {
          const pos = toPercent(property.coordinates.lat, property.coordinates.lng);
          const active =
            highlightedId === property.listingId ||
            selected?.listingId === property.listingId;

          return (
            <button
              key={property.listingId}
              type="button"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onClick={() => {
                setSelectedId(property.listingId);
                onSelectProperty?.(property);
              }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-sm px-2.5 py-1 text-xs font-semibold shadow-md transition-all cursor-pointer",
                active
                  ? "z-20 scale-110 bg-[#D6B77A] text-[#111827] ring-2 ring-[#111827]"
                  : "z-10 bg-[#111827] text-white hover:bg-[#D6B77A] hover:text-[#111827]"
              )}
            >
              {property.price >= 1000000
                ? `$${(property.price / 1000000).toFixed(2)}M`
                : `$${Math.round(property.price / 1000)}K`}
            </button>
          );
        })}

        {/* Selected Property Floating Card */}
        {selected ? (
          <div className="absolute bottom-3 left-3 right-3 z-20 mx-auto max-w-md rounded-sm border border-[#111827]/15 bg-white p-3.5 shadow-xl sm:left-3 sm:right-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#111827]">
                  {selected.priceFormatted}
                  {selected.isDemo ? (
                    <span className="ml-2 rounded-sm bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                      Sample
                    </span>
                  ) : null}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#242424]">
                  <MapPin className="h-3 w-3 text-[#D6B77A]" />
                  {selected.address}, {selected.city}
                </p>
                <p className="mt-1 text-[11px] text-[#242424]/70">
                  {selected.bedrooms} Beds · {selected.bathrooms} Baths ·{" "}
                  {selected.sqft.toLocaleString("en-US")} SqFt
                </p>
              </div>
              <Button asChild size="sm" variant="default" className="h-8 px-3 text-xs shrink-0">
                <Link href={`/properties/${encodeURIComponent(selected.listingId)}`}>
                  Details
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
