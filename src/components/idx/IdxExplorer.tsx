"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Map as MapIcon,
  ShieldCheck,
} from "lucide-react";
import {
  IDXProperty,
  IDXProviderStatus,
  IDXSearchParams,
  IDXSortOption,
} from "@/lib/idx/types";
import { IdxEmbedConfig } from "@/lib/types/cms";
import { SavedPropertyRecord } from "@/lib/types/crm";
import { PropertySearch } from "@/components/idx/PropertySearch";
import { PropertyGrid } from "@/components/idx/PropertyGrid";
import { PropertyMap } from "@/components/idx/PropertyMap";
import { SavedProperties } from "@/components/idx/SavedProperties";
import { PropertyAlerts } from "@/components/idx/PropertyAlerts";
import { IdxEmbedView } from "@/components/idx/IdxEmbedView";
import { isAllowedIdxEmbedUrl } from "@/lib/idx/helpers";

interface IdxExplorerProps {
  initialProperties: IDXProperty[];
  initialTotal: number;
  initialPage?: number;
  initialTotalPages?: number;
  initialLocationFallback?: boolean;
  initialSearchedQuery?: string;
  initialStatus: IDXProviderStatus;
  initialSearchParams?: IDXSearchParams;
  showMapByDefault?: boolean;
  idxConfig?: IdxEmbedConfig;
  mlsDisclosures?: string;
}

export function IdxExplorer({
  initialProperties,
  initialTotal,
  initialPage = 1,
  initialTotalPages = 1,
  initialLocationFallback = false,
  initialSearchedQuery,
  initialStatus,
  initialSearchParams = {},
  showMapByDefault = false,
  idxConfig,
  mlsDisclosures = "",
}: IdxExplorerProps) {
  const [properties, setProperties] = useState<IDXProperty[]>(initialProperties);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [locationFallbackUsed, setLocationFallbackUsed] = useState(initialLocationFallback);
  const [searchedQuery, setSearchedQuery] = useState(initialSearchedQuery);
  const [status, setStatus] = useState<IDXProviderStatus>(initialStatus);
  const [activeParams, setActiveParams] = useState<IDXSearchParams>(initialSearchParams);
  const [sort, setSort] = useState<IDXSortOption>(initialSearchParams.sort || "newest");
  const [searchKey, setSearchKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "split">(
    showMapByDefault ? "split" : "grid"
  );
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [savedItems, setSavedItems] = useState<SavedPropertyRecord[]>([]);

  useEffect(() => {
    void fetch("/api/idx/saved")
      .then((r) => r.json())
      .then((json: { items?: SavedPropertyRecord[] }) => {
        if (json.items) setSavedItems(json.items);
      })
      .catch(() => undefined);
  }, []);

  if (
    idxConfig?.mode === "embed" &&
    idxConfig.embedSearchUrl &&
    isAllowedIdxEmbedUrl(idxConfig.embedSearchUrl)
  ) {
    return (
      <IdxEmbedView
        providerLabel={idxConfig.preferredProvider.replace("_", " ").toUpperCase()}
        embedUrl={idxConfig.embedSearchUrl}
        initialParams={initialSearchParams}
        mlsDisclosures={mlsDisclosures}
      />
    );
  }

  const runSearch = async (params: IDXSearchParams) => {
    setLoading(true);
    setError("");
    const merged: IDXSearchParams = {
      ...params,
      sort: params.sort || sort,
      page: params.page || 1,
    };
    setActiveParams(merged);

    try {
      const sp = new URLSearchParams();
      if (merged.query) sp.set("query", merged.query);
      if (merged.minPrice) sp.set("minPrice", String(merged.minPrice));
      if (merged.maxPrice) sp.set("maxPrice", String(merged.maxPrice));
      if (merged.bedrooms) sp.set("bedrooms", String(merged.bedrooms));
      if (merged.bathrooms) sp.set("bathrooms", String(merged.bathrooms));
      if (merged.propertyType) sp.set("propertyType", merged.propertyType);
      if (merged.status) sp.set("status", merged.status);
      if (merged.minSqft) sp.set("minSqft", String(merged.minSqft));
      if (merged.feature) sp.set("feature", merged.feature);
      if (merged.sort && merged.sort !== "newest") sp.set("sort", merged.sort);
      if (merged.page && merged.page > 1) sp.set("page", String(merged.page));
      if (merged.bounds) {
        sp.set(
          "bounds",
          `${merged.bounds.north},${merged.bounds.south},${merged.bounds.east},${merged.bounds.west}`
        );
      }

      if (typeof window !== "undefined") {
        const nextUrl = `${window.location.pathname}${sp.toString() ? `?${sp.toString()}` : ""}`;
        window.history.replaceState(null, "", nextUrl);
      }

      const res = await fetch(`/api/idx/search?${sp.toString()}`);
      if (!res.ok) {
        throw new Error(`Search request failed (${res.status})`);
      }
      const json = (await res.json()) as {
        properties: IDXProperty[];
        total: number;
        page: number;
        totalPages: number;
        locationFallbackUsed?: boolean;
        searchedQuery?: string;
        status: IDXProviderStatus;
      };
      setProperties(json.properties || []);
      setTotal(json.total || 0);
      setPage(json.page || 1);
      setTotalPages(json.totalPages || 1);
      setLocationFallbackUsed(Boolean(json.locationFallbackUsed));
      setSearchedQuery(json.searchedQuery);
      if (json.status) setStatus(json.status);
    } catch {
      setError("Unable to refresh property results right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetAll = () => {
    setSort("newest");
    setSearchKey((k) => k + 1);
    void runSearch({ sort: "newest", page: 1 });
  };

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
      if (json.items) setSavedItems(json.items);
    } catch {
      // Ignore save error
    }
  };

  const handleRemoveSaved = async (listingId: string) => {
    const existing = savedItems.find((i) => i.listingId === listingId);
    if (!existing) return;
    await fetch("/api/idx/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(existing),
    });
    setSavedItems((prev) => prev.filter((i) => i.listingId !== listingId));
  };

  return (
    <div className="space-y-8">
      {!status.isLiveMlsConnected ? (
        <div className="flex items-start gap-3 rounded-sm border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <div>
            <p className="font-semibold">
              {locationFallbackUsed && searchedQuery
                ? `Live MLS results for "${searchedQuery}" require an active IDX / RESO MLS feed`
                : status.statusLabel}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
              {locationFallbackUsed && searchedQuery
                ? `You are currently in Demo Preview Mode (no live MLS credentials connected). Showing our Sample Preview Listings below—still filtered by your price, bedroom, bathroom, and property-type criteria—so you can explore the full IDX search, map, and showing-request workflow.`
                : status.notice}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>{status.statusLabel}</span>
        </div>
      )}

      <PropertySearch
        key={searchKey}
        initialValues={activeParams}
        variant="full"
        onSearch={runSearch}
        isLoading={loading}
      />

      {error ? (
        <p
          role="alert"
          className="rounded-sm border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#111827]/10 pb-4">
        <p className="text-sm text-[#242424]/75">
          Showing <span className="font-semibold text-[#111827]">{properties.length}</span> of{" "}
          <span className="font-semibold text-[#111827]">{total}</span>{" "}
          {status.isLiveMlsConnected ? "MLS listings" : "sample preview listings"}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Sort properties"
            value={sort}
            onChange={(e) => {
              const nextSort = e.target.value as IDXSortOption;
              setSort(nextSort);
              void runSearch({ ...activeParams, sort: nextSort, page: 1 });
            }}
            className="h-9 rounded-sm border border-[#111827]/15 bg-white px-3 text-xs font-medium text-[#111827]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="sqft_desc">Square Feet: High to Low</option>
            <option value="beds_desc">Bedrooms: Most First</option>
          </select>

          <div className="inline-flex rounded-sm border border-[#111827]/15 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#111827] text-white"
                  : "text-[#242424]/70 hover:text-[#111827]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium cursor-pointer ${
                viewMode === "split"
                  ? "bg-[#111827] text-white"
                  : "text-[#242424]/70 hover:text-[#111827]"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map + List
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8 xl:col-span-9">
          {viewMode === "split" ? (
            <PropertyMap
              properties={properties}
              highlightedId={highlightedId}
              onSelectProperty={(prop) => setHighlightedId(prop.listingId)}
              onSearchBounds={(bounds) => runSearch({ ...activeParams, bounds, page: 1 })}
            />
          ) : null}

          <PropertyGrid
            properties={properties}
            savedIds={savedItems.map((s) => s.listingId)}
            onToggleSave={handleToggleSave}
            highlightedId={highlightedId}
            onHoverProperty={setHighlightedId}
            onResetFilters={handleResetAll}
            columns={viewMode === "split" ? 2 : 3}
          />

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-[#111827]/10 pt-5">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => runSearch({ ...activeParams, page: page - 1 })}
                className="inline-flex items-center gap-1 rounded-sm border border-[#111827]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#111827] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-xs font-medium text-[#242424]/70">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => runSearch({ ...activeParams, page: page + 1 })}
                className="inline-flex items-center gap-1 rounded-sm border border-[#111827]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#111827] disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>

        <aside className="space-y-6 lg:col-span-4 xl:col-span-3">
          <SavedProperties items={savedItems} onRemove={handleRemoveSaved} />
          <PropertyAlerts defaultLocation={activeParams.query || ""} />
        </aside>
      </div>
    </div>
  );
}
