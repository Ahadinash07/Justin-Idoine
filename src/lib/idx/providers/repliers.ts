import {
  IDXProperty,
  IDXProviderAdapter,
  IDXProviderStatus,
  IDXSearchParams,
  IDXSearchResult,
} from "@/lib/idx/types";
import { simplyRetsSandboxAdapter } from "@/lib/idx/providers/simplyrets-sandbox";
import {
  buildSuggestionsFromProperties,
  filterSortAndPaginate,
} from "@/lib/idx/helpers";

function mapRepliersType(raw: unknown): IDXProperty["propertyType"] {
  const s = String(raw || "").toLowerCase();
  if (s.includes("condo")) return "Condominium";
  if (s.includes("town")) return "Townhouse";
  if (s.includes("multi")) return "Multi-Family";
  return "Single Family";
}

function mapRepliersListing(raw: Record<string, unknown>): IDXProperty {
  const addr = (raw.address || {}) as Record<string, unknown>;
  const details = (raw.details || {}) as Record<string, unknown>;
  const map = (raw.map || {}) as Record<string, unknown>;
  const office = (raw.office || {}) as Record<string, unknown>;

  const listingId = String(raw.mlsNumber || raw.id || "REP-0");
  const street = [addr.streetNumber, addr.streetName, addr.streetSuffix]
    .filter(Boolean)
    .join(" ");
  const address = street || String(addr.area || "MLS Property");
  const city = String(addr.city || "");
  const state = String(addr.state || "");
  const zipCode = String(addr.zip || "");
  const price = Number(raw.listPrice || 0);
  const images = Array.isArray(raw.images)
    ? raw.images.map((img) =>
        String(img).startsWith("http") ? String(img) : `https://cdn.repliers.io/${String(img)}`
      )
    : [];

  return {
    listingId,
    mlsNumber: listingId,
    isDemo: false,
    title: address,
    address,
    city,
    state,
    zipCode,
    price,
    priceFormatted: price ? `$${price.toLocaleString("en-US")}` : "Price Upon Request",
    bedrooms: Number(details.numBedrooms || 0),
    bathrooms: Number(details.numBathrooms || 0),
    sqft: Number(String(details.sqft || "0").replace(/[^\d]/g, "")) || 0,
    yearBuilt: details.yearBuilt ? Number(details.yearBuilt) : undefined,
    propertyType: mapRepliersType(details.propertyType || details.style),
    status: String(raw.status || "A").toUpperCase() === "U" ? "Pending" : "Active",
    description: String(details.description || ""),
    features: [],
    images: images.length ? images : ["/images/property-1.webp"],
    coordinates: {
      lat: Number(map.latitude || 42.36),
      lng: Number(map.longitude || -71.06),
    },
    listingOfficeAttribution: String(
      office.brokerageName || "Listing courtesy of participating MLS brokerage"
    ),
    mlsDisclaimer:
      "Listing data provided via Repliers API. Deemed reliable but not guaranteed.",
    providerSource: "repliers",
    updatedAt: String(raw.updatedOn || new Date().toISOString()),
  };
}

export const repliersAdapter: IDXProviderAdapter = {
  name: "repliers",
  isConfigured() {
    return Boolean(process.env.REPLIERS_API_KEY?.trim());
  },
  async searchProperties(params: IDXSearchParams): Promise<IDXSearchResult> {
    const apiKey = process.env.REPLIERS_API_KEY?.trim();
    if (!apiKey) {
      return simplyRetsSandboxAdapter.searchProperties(params);
    }

    const url = new URL("https://api.repliers.io/listings");
    url.searchParams.set("status", "A");
    if (params.query) url.searchParams.set("search", params.query);
    if (params.minPrice) url.searchParams.set("minPrice", String(params.minPrice));
    if (params.maxPrice) url.searchParams.set("maxPrice", String(params.maxPrice));
    if (params.bedrooms) url.searchParams.set("minBeds", String(params.bedrooms));
    if (params.bathrooms) url.searchParams.set("minBaths", String(params.bathrooms));
    url.searchParams.set("resultsPerPage", "40");

    try {
      const res = await fetch(url.toString(), {
        headers: {
          "REPLIERS-API-KEY": apiKey,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 120 },
      });

      if (!res.ok) throw new Error(`Repliers HTTP ${res.status}`);
      const json = (await res.json()) as { listings?: Array<Record<string, unknown>> };
      const mapped = (json.listings || []).map(mapRepliersListing);
      const paged = filterSortAndPaginate(mapped, { ...params, query: undefined });

      const status: IDXProviderStatus = {
        configuredProvider: "repliers",
        activeProvider: "repliers",
        isLiveMlsConnected: true,
        statusLabel: "Repliers IDX API Connected",
        notice: "Listings retrieved via Repliers API.",
        mlsAttributionRequired: true,
        diagnostics: { endpoint: url.origin + url.pathname, httpStatus: res.status },
      };

      return { ...paged, searchedQuery: params.query, status };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown Repliers error";
      console.error("Repliers error, falling back:", errMsg);
      const fallback = await simplyRetsSandboxAdapter.searchProperties(params);
      return {
        ...fallback,
        status: {
          ...fallback.status,
          configuredProvider: "repliers",
          notice: `Repliers API error (${errMsg}). Using SimplyRETS sandbox feed until Repliers key responds.`,
          diagnostics: { errorMessage: errMsg },
        },
      };
    }
  },
  async getPropertyById(listingId: string) {
    const res = await this.searchProperties({ query: listingId, limit: 24 });
    return {
      property:
        res.properties.find(
          (p) => p.listingId.toLowerCase() === listingId.toLowerCase()
        ) || null,
      status: res.status,
    };
  },
  async suggestLocations(query: string) {
    const res = await this.searchProperties({ query, limit: 20 });
    return buildSuggestionsFromProperties(res.properties, query);
  },
};
