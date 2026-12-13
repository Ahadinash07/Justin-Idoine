"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IDXAutocompleteSuggestion, IDXSearchParams } from "@/lib/idx/types";

interface PropertySearchProps {
  initialValues?: IDXSearchParams;
  variant?: "hero" | "full";
  onSearch?: (params: IDXSearchParams) => void;
  isLoading?: boolean;
}

const PROPERTY_TYPES = [
  "All",
  "Single Family",
  "Condominium",
  "Townhouse",
  "Luxury Estate",
  "Multi-Family",
];

const LISTING_STATUSES = ["All", "Active", "New Listing", "Pending"];

export function PropertySearch({
  initialValues = {},
  variant = "full",
  onSearch,
  isLoading = false,
}: PropertySearchProps) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(initialValues.query || "");
  const [minPrice, setMinPrice] = useState(initialValues.minPrice ? String(initialValues.minPrice) : "");
  const [maxPrice, setMaxPrice] = useState(initialValues.maxPrice ? String(initialValues.maxPrice) : "");
  const [bedrooms, setBedrooms] = useState(initialValues.bedrooms ? String(initialValues.bedrooms) : "");
  const [bathrooms, setBathrooms] = useState(initialValues.bathrooms ? String(initialValues.bathrooms) : "");
  const [propertyType, setPropertyType] = useState(initialValues.propertyType || "All");
  const [status, setStatus] = useState(initialValues.status || "All");
  const [minSqft, setMinSqft] = useState(initialValues.minSqft ? String(initialValues.minSqft) : "");
  const [feature, setFeature] = useState(initialValues.feature || "");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [suggestions, setSuggestions] = useState<IDXAutocompleteSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (!showSuggestions) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/idx/suggest?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const json = (await res.json()) as { suggestions?: IDXAutocompleteSuggestion[] };
          setSuggestions(json.suggestions || []);
        }
      } catch {
        // Ignore aborted fetch
      }
    }, 160);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, showSuggestions]);

  const buildParams = (overrides?: Partial<Record<string, string>>): IDXSearchParams => {
    const q = overrides?.query ?? query;
    const minP = overrides?.minPrice ?? minPrice;
    const maxP = overrides?.maxPrice ?? maxPrice;
    const beds = overrides?.bedrooms ?? bedrooms;
    const baths = overrides?.bathrooms ?? bathrooms;
    const pType = overrides?.propertyType ?? propertyType;
    const st = overrides?.status ?? status;
    const sqft = overrides?.minSqft ?? minSqft;
    const feat = overrides?.feature ?? feature;

    return {
      query: q.trim() || undefined,
      minPrice: minP ? Number(minP) : undefined,
      maxPrice: maxP ? Number(maxP) : undefined,
      bedrooms: beds ? Number(beds) : undefined,
      bathrooms: baths ? Number(baths) : undefined,
      propertyType: pType !== "All" ? pType : undefined,
      status: st !== "All" ? st : undefined,
      minSqft: sqft ? Number(sqft) : undefined,
      feature: feat.trim() || undefined,
      sort: initialValues.sort,
      page: 1,
    };
  };

  const executeSearch = (params: IDXSearchParams) => {
    setShowSuggestions(false);
    if (onSearch) {
      onSearch(params);
      return;
    }

    const sp = new URLSearchParams();
    if (params.query) sp.set("query", params.query);
    if (params.minPrice) sp.set("minPrice", String(params.minPrice));
    if (params.maxPrice) sp.set("maxPrice", String(params.maxPrice));
    if (params.bedrooms) sp.set("bedrooms", String(params.bedrooms));
    if (params.bathrooms) sp.set("bathrooms", String(params.bathrooms));
    if (params.propertyType) sp.set("propertyType", params.propertyType);
    if (params.status) sp.set("status", params.status);
    if (params.minSqft) sp.set("minSqft", String(params.minSqft));
    if (params.feature) sp.set("feature", params.feature);

    router.push(`/property-search${sp.toString() ? `?${sp.toString()}` : ""}`);
  };

  const triggerInstantIfFull = (overrides: Partial<Record<string, string>>) => {
    if (variant === "full" && onSearch) {
      executeSearch(buildParams(overrides));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(buildParams());
  };

  const handleSelectSuggestion = (s: IDXAutocompleteSuggestion) => {
    if (s.type === "propertyType") {
      setPropertyType(s.value);
      setQuery("");
      executeSearch(buildParams({ query: "", propertyType: s.value }));
      return;
    }
    setQuery(s.value);
    executeSearch(buildParams({ query: s.value }));
  };

  const handleReset = () => {
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
    setBathrooms("");
    setPropertyType("All");
    setStatus("All");
    setMinSqft("");
    setFeature("");
    if (onSearch) {
      onSearch({ page: 1 });
    }
  };

  const selectClass =
    "h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3 text-sm text-[#242424] outline-none focus:outline-none focus-visible:border-[#D6B77A] focus-visible:ring-2 focus-visible:ring-[#D6B77A]/35";

  return (
    <form
      onSubmit={handleSubmit}
      className={
        variant === "hero"
          ? "relative z-30 rounded-sm border border-white/20 bg-white/95 p-4 sm:p-5 shadow-2xl"
          : "relative z-20 rounded-sm border border-[#111827]/10 bg-white p-5 sm:p-6 shadow-sm"
      }
      aria-label="IDX Property Search"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div ref={wrapperRef} className="relative lg:col-span-2">
          <label htmlFor={`search-query-${variant}`} className="sr-only">
            City, ZIP code, Address, or MLS Number
          </label>
          <Input
            id={`search-query-${variant}`}
            value={query}
            autoComplete="off"
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="City, ZIP, Address, or MLS #..."
          />

          {showSuggestions && suggestions.length > 0 ? (
            <div
              role="listbox"
              aria-label="Search suggestions"
              className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-sm border border-[#111827]/15 bg-white shadow-2xl"
            >
              {suggestions.map((s) => (
                <button
                  key={`${s.type}:${s.value}`}
                  type="button"
                  onClick={() => handleSelectSuggestion(s)}
                  className="flex w-full items-center justify-between gap-2 border-b border-[#111827]/5 px-3.5 py-2.5 text-left text-xs hover:bg-[#F7F7F5] last:border-none cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium text-[#111827] truncate">
                    <MapPin className="h-3.5 w-3.5 text-[#D6B77A] shrink-0" />
                    <span className="truncate">{s.label}</span>
                  </span>
                  {s.subtitle ? (
                    <span className="shrink-0 rounded-sm bg-[#F7F7F5] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#242424]/60">
                      {s.subtitle}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <label htmlFor={`min-price-${variant}`} className="sr-only">
            Minimum Price
          </label>
          <select
            id={`min-price-${variant}`}
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              triggerInstantIfFull({ minPrice: e.target.value });
            }}
            className={selectClass}
          >
            <option value="">Min Price</option>
            <option value="250000">$250,000+</option>
            <option value="500000">$500,000+</option>
            <option value="750000">$750,000+</option>
            <option value="1000000">$1,000,000+</option>
            <option value="1500000">$1,500,000+</option>
            <option value="2000000">$2,000,000+</option>
            <option value="5000000">$5,000,000+</option>
          </select>
        </div>

        <div>
          <label htmlFor={`max-price-${variant}`} className="sr-only">
            Maximum Price
          </label>
          <select
            id={`max-price-${variant}`}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              triggerInstantIfFull({ maxPrice: e.target.value });
            }}
            className={selectClass}
          >
            <option value="">Max Price</option>
            <option value="500000">Up to $500,000</option>
            <option value="1000000">Up to $1,000,000</option>
            <option value="1500000">Up to $1,500,000</option>
            <option value="2000000">Up to $2,000,000</option>
            <option value="3000000">Up to $3,000,000</option>
            <option value="5000000">Up to $5,000,000</option>
            <option value="10000000">Up to $10,000,000</option>
            <option value="25000000">Up to $25,000,000</option>
          </select>
        </div>

        <div>
          <label htmlFor={`beds-${variant}`} className="sr-only">
            Bedrooms
          </label>
          <select
            id={`beds-${variant}`}
            value={bedrooms}
            onChange={(e) => {
              setBedrooms(e.target.value);
              triggerInstantIfFull({ bedrooms: e.target.value });
            }}
            className={selectClass}
          >
            <option value="">Beds (Any)</option>
            <option value="2">2+ Beds</option>
            <option value="3">3+ Beds</option>
            <option value="4">4+ Beds</option>
            <option value="5">5+ Beds</option>
          </select>
        </div>

        <div className="flex gap-2">
          <Button type="submit" variant="gold" className="w-full" disabled={isLoading}>
            <Search className="h-4 w-4" />
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>

      {/* Second row / Advanced Filters */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#111827]/10 pt-3">
        <div className="grid w-full gap-3 sm:grid-cols-3 lg:w-auto lg:flex lg:items-center">
          <select
            aria-label="Bathrooms"
            value={bathrooms}
            onChange={(e) => {
              setBathrooms(e.target.value);
              triggerInstantIfFull({ bathrooms: e.target.value });
            }}
            className="h-9 rounded-sm border border-[#111827]/15 bg-[#F7F7F5] px-2.5 text-xs text-[#242424]"
          >
            <option value="">Baths (Any)</option>
            <option value="2">2+ Baths</option>
            <option value="3">3+ Baths</option>
            <option value="4">4+ Baths</option>
          </select>

          <select
            aria-label="Property Type"
            value={propertyType}
            onChange={(e) => {
              setPropertyType(e.target.value);
              triggerInstantIfFull({ propertyType: e.target.value });
            }}
            className="h-9 rounded-sm border border-[#111827]/15 bg-[#F7F7F5] px-2.5 text-xs text-[#242424]"
          >
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === "All" ? "All Property Types" : type}
              </option>
            ))}
          </select>

          {variant === "full" ? (
            <select
              aria-label="Listing Status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                triggerInstantIfFull({ status: e.target.value });
              }}
              className="h-9 rounded-sm border border-[#111827]/15 bg-[#F7F7F5] px-2.5 text-xs text-[#242424]"
            >
              {LISTING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st === "All" ? "All Statuses" : st}
                </option>
              ))}
            </select>
          ) : null}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-1.5 font-medium text-[#111827] hover:text-[#D6B77A] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showAdvanced ? "Hide Advanced Filters" : "Advanced Filters"}
          </button>

          {onSearch ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-[#242424]/60 hover:text-[#111827] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {showAdvanced ? (
        <div className="mt-3 grid gap-3 border-t border-[#111827]/10 pt-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#242424]/70">
              Minimum Sq. Ft.
            </label>
            <Input
              type="number"
              min={0}
              placeholder="e.g. 2500"
              value={minSqft}
              onChange={(e) => setMinSqft(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#242424]/70">
              Feature / Keyword
            </label>
            <Input
              placeholder="e.g. Waterfront, Garage, Fireplace"
              value={feature}
              onChange={(e) => setFeature(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#242424]/70">
              Listing Status
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                triggerInstantIfFull({ status: e.target.value });
              }}
              className={selectClass}
            >
              {LISTING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st === "All" ? "All Statuses" : st}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}
    </form>
  );
}
