"use client";

import { useMemo } from "react";
import { ShieldCheck, ExternalLink } from "lucide-react";
import { IDXSearchParams } from "@/lib/idx/types";
import { isAllowedIdxEmbedUrl } from "@/lib/idx/helpers";

interface IdxEmbedViewProps {
  providerLabel: string;
  embedUrl: string;
  initialParams?: IDXSearchParams;
  mlsDisclosures: string;
}

export function IdxEmbedView({
  providerLabel,
  embedUrl,
  initialParams,
  mlsDisclosures,
}: IdxEmbedViewProps) {
  const safeSrc = useMemo(() => {
    if (!isAllowedIdxEmbedUrl(embedUrl)) return null;
    try {
      const target = new URL(embedUrl);
      if (initialParams?.query) target.searchParams.set("q", initialParams.query);
      if (initialParams?.minPrice) target.searchParams.set("minPrice", String(initialParams.minPrice));
      if (initialParams?.maxPrice) target.searchParams.set("maxPrice", String(initialParams.maxPrice));
      if (initialParams?.bedrooms) target.searchParams.set("beds", String(initialParams.bedrooms));
      if (initialParams?.bathrooms) target.searchParams.set("baths", String(initialParams.bathrooms));
      return target.toString();
    } catch {
      return null;
    }
  }, [embedUrl, initialParams]);

  if (!safeSrc) {
    return (
      <div className="rounded-sm border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        Configured IDX embed URL is invalid or not from an approved IDX domain (`idxbroker.com`, `showcaseidx.com`, `ihomefinder.com`, `idxhome.com`).
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          Live MLS Search Powered by {providerLabel}
        </span>
        <a
          href={safeSrc}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline"
        >
          Open Full Portal <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="overflow-hidden rounded-sm border border-[#111827]/15 bg-white shadow-sm">
        <iframe
          src={safeSrc}
          title={`${providerLabel} Live MLS Property Search`}
          className="h-[820px] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <p className="text-xs leading-relaxed text-[#242424]/65">{mlsDisclosures}</p>
    </div>
  );
}
