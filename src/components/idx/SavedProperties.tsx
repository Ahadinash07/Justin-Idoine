"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, Trash2, ArrowRight } from "lucide-react";
import { SavedPropertyRecord } from "@/lib/types/crm";

interface SavedPropertiesProps {
  items: SavedPropertyRecord[];
  onRemove: (listingId: string) => void;
}

export function SavedProperties({ items, onRemove }: SavedPropertiesProps) {
  return (
    <section className="rounded-sm border border-[#111827]/10 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-[#111827]/10 pb-3">
        <div className="flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-[#D6B77A]" />
          <h3 className="font-editorial text-xl font-semibold text-[#111827]">
            Saved Properties ({items.length})
          </h3>
        </div>
        <span className="text-[11px] uppercase tracking-wider text-[#242424]/55">
          Session Favorites
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-xs leading-relaxed text-[#242424]/70">
          Tap the heart icon on any listing card to bookmark properties you want to revisit or share with Justin.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li
              key={item.listingId}
              className="flex items-center justify-between gap-3 rounded-sm border border-[#111827]/10 bg-[#F7F7F5] p-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-sm">
                  <Image
                    src={item.imageUrl || "/images/property-1.webp"}
                    alt={item.address}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#111827]">
                    {item.priceFormatted}
                  </p>
                  <Link
                    href={`/properties/${encodeURIComponent(item.listingId)}`}
                    className="block truncate text-xs text-[#242424]/80 hover:underline"
                  >
                    {item.address}
                  </Link>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href={`/properties/${encodeURIComponent(item.listingId)}`}
                  aria-label={`View ${item.address}`}
                  className="rounded-sm p-1.5 text-[#111827] hover:bg-white"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  aria-label={`Remove ${item.address}`}
                  onClick={() => onRemove(item.listingId)}
                  className="rounded-sm p-1.5 text-[#242424]/60 hover:bg-white hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
