"use client";

import { useEffect, useState } from "react";
import { IDXProperty } from "@/lib/idx/types";
import { SavedPropertyRecord } from "@/lib/types/crm";
import { PropertyGrid } from "@/components/idx/PropertyGrid";

export function FeaturedPropertyGrid({ properties }: { properties: IDXProperty[] }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    void fetch("/api/idx/saved")
      .then((r) => r.json())
      .then((json: { items?: SavedPropertyRecord[] }) => {
        if (json.items) setSavedIds(json.items.map((i) => i.listingId));
      })
      .catch(() => undefined);
  }, []);

  const handleToggleSave = async (property: IDXProperty) => {
    try {
      const res = await fetch("/api/idx/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: property.listingId,
          address: `${property.address}, ${property.city}`,
          priceFormatted: property.priceFormatted,
          imageUrl: property.images[0] || "/images/property-1.webp",
        }),
      });
      const json = (await res.json()) as { items?: SavedPropertyRecord[] };
      if (json.items) setSavedIds(json.items.map((i) => i.listingId));
    } catch {
      // ignore error
    }
  };

  return (
    <PropertyGrid
      properties={properties}
      savedIds={savedIds}
      onToggleSave={handleToggleSave}
      columns={3}
    />
  );
}
