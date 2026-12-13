import {
  IDXAutocompleteSuggestion,
  IDXProperty,
  IDXSearchParams,
  IDXSortOption,
} from "@/lib/idx/types";

export function sortProperties(items: IDXProperty[], sort: IDXSortOption = "newest"): IDXProperty[] {
  const copy = [...items];
  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price_desc":
      return copy.sort((a, b) => b.price - a.price);
    case "sqft_desc":
      return copy.sort((a, b) => b.sqft - a.sqft);
    case "beds_desc":
      return copy.sort((a, b) => b.bedrooms - a.bedrooms);
    case "newest":
    default:
      return copy.sort((a, b) => {
        if (a.status === "New Listing" && b.status !== "New Listing") return -1;
        if (b.status === "New Listing" && a.status !== "New Listing") return 1;
        return a.updatedAt < b.updatedAt ? 1 : -1;
      });
  }
}

export function filterSortAndPaginate(items: IDXProperty[], params: IDXSearchParams) {
  const rawQuery = (params.query || "").trim().toLowerCase();
  const tokens = rawQuery.split(/\s+/).filter(Boolean);

  const filtered = items.filter((item) => {
    if (tokens.length > 0) {
      const hay = `${item.title} ${item.address} ${item.city} ${item.state} ${item.zipCode} ${item.listingId} ${item.mlsNumber} ${item.propertyType} ${item.description} ${item.features.join(" ")}`.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) return false;
    }
    if (params.minPrice && item.price < params.minPrice) return false;
    if (params.maxPrice && item.price > params.maxPrice) return false;
    if (params.bedrooms && item.bedrooms < params.bedrooms) return false;
    if (params.bathrooms && item.bathrooms < params.bathrooms) return false;
    if (params.minSqft && item.sqft < params.minSqft) return false;
    if (
      params.propertyType &&
      params.propertyType !== "All" &&
      item.propertyType.toLowerCase() !== params.propertyType.toLowerCase()
    ) {
      return false;
    }
    if (
      params.status &&
      params.status !== "All" &&
      item.status.toLowerCase() !== params.status.toLowerCase()
    ) {
      return false;
    }
    if (params.feature) {
      const f = params.feature.toLowerCase();
      if (
        !item.features.some((feat) => feat.toLowerCase().includes(f)) &&
        !item.description.toLowerCase().includes(f)
      ) {
        return false;
      }
    }
    if (params.bounds) {
      const { north, south, east, west } = params.bounds;
      if (
        item.coordinates.lat > north ||
        item.coordinates.lat < south ||
        item.coordinates.lng > east ||
        item.coordinates.lng < west
      ) {
        return false;
      }
    }
    return true;
  });

  const sorted = sortProperties(filtered, params.sort || "newest");
  const limit = Math.max(1, Math.min(24, params.limit || 12));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, params.page || 1));
  const start = (page - 1) * limit;

  return {
    properties: sorted.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages,
  };
}

export function buildSuggestionsFromProperties(
  items: IDXProperty[],
  query: string
): IDXAutocompleteSuggestion[] {
  const q = query.trim().toLowerCase();
  const seen = new Set<string>();
  const results: IDXAutocompleteSuggestion[] = [];

  const pushUnique = (s: IDXAutocompleteSuggestion) => {
    const key = `${s.type}:${s.value.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push(s);
  };

  for (const item of items) {
    if (!q || item.city.toLowerCase().includes(q)) {
      pushUnique({
        type: "city",
        label: `${item.city}, ${item.state}`,
        value: item.city,
        subtitle: "City",
      });
    }
    if (!q || item.zipCode.toLowerCase().includes(q)) {
      pushUnique({
        type: "zip",
        label: `${item.zipCode} (${item.city})`,
        value: item.zipCode,
        subtitle: "ZIP Code",
      });
    }
    if (!q || item.propertyType.toLowerCase().includes(q)) {
      pushUnique({
        type: "propertyType",
        label: item.propertyType,
        value: item.propertyType,
        subtitle: "Property Type",
      });
    }
    if (
      q &&
      (item.address.toLowerCase().includes(q) ||
        item.listingId.toLowerCase().includes(q) ||
        item.mlsNumber.toLowerCase().includes(q))
    ) {
      pushUnique({
        type: "address",
        label: `${item.address} — ${item.priceFormatted}`,
        value: item.address,
        subtitle: item.isDemo ? `Sample ${item.listingId}` : `MLS #${item.mlsNumber}`,
      });
    }
  }

  return results.slice(0, 8);
}

const ALLOWED_IDX_HOSTS = [
  "idxbroker.com",
  "showcaseidx.com",
  "ihomefinder.com",
  "idxhome.com",
];

export function isAllowedIdxEmbedUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_IDX_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}
