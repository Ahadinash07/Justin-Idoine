import {
  IDXProperty,
  IDXProviderAdapter,
  IDXProviderStatus,
  IDXSearchParams,
  IDXSearchResult,
} from "@/lib/idx/types";
import { demoIdxAdapter } from "@/lib/idx/providers/demo";
import {
  buildSuggestionsFromProperties,
  filterSortAndPaginate,
} from "@/lib/idx/helpers";

function mapIdxBrokerType(rawType: unknown): IDXProperty["propertyType"] {
  const s = String(rawType || "").toLowerCase();
  if (s.includes("condo")) return "Condominium";
  if (s.includes("town")) return "Townhouse";
  if (s.includes("multi")) return "Multi-Family";
  if (s.includes("luxury") || s.includes("estate")) return "Luxury Estate";
  return "Single Family";
}

function mapIdxBrokerStatus(rawStatus: unknown): IDXProperty["status"] {
  const s = String(rawStatus || "").toLowerCase();
  if (s.includes("pending") || s.includes("contingent")) return "Pending";
  if (s.includes("new")) return "New Listing";
  return "Active";
}

function mapIdxBrokerListing(raw: Record<string, unknown>): IDXProperty {
  const priceNum = Number(raw.listingPrice || raw.listPrice || raw.price || 0);
  const listingId = String(raw.listingID || raw.idxID || raw.id || "UNKNOWN");
  const address = String(raw.address || raw.fullAddress || "Address Available Upon Request");
  const city = String(raw.cityName || raw.city || "");
  const state = String(raw.state || "");
  const zipCode = String(raw.zipcode || raw.zip || "");

  const imageObj = raw.image as Record<string, { url?: string }> | Array<{ url?: string }> | undefined;
  const rawImages: string[] = [];
  if (Array.isArray(imageObj)) {
    for (const img of imageObj) {
      if (img?.url) rawImages.push(String(img.url));
    }
  } else if (imageObj && typeof imageObj === "object") {
    for (const val of Object.values(imageObj)) {
      if (val && typeof val === "object" && "url" in val && val.url) {
        rawImages.push(String(val.url));
      }
    }
  }

  return {
    listingId,
    mlsNumber: String(raw.listingID || listingId),
    isDemo: false,
    title: address,
    address,
    city,
    state,
    zipCode,
    price: priceNum,
    priceFormatted: priceNum ? `$${priceNum.toLocaleString("en-US")}` : "Price Upon Request",
    bedrooms: Number(raw.bedrooms || 0),
    bathrooms: Number(raw.totalBaths || raw.fullBaths || 0),
    sqft: Number(raw.sqFt || 0),
    lotSize: raw.acres ? `${raw.acres} Acres` : undefined,
    yearBuilt: raw.yearBuilt ? Number(raw.yearBuilt) : undefined,
    propertyType: mapIdxBrokerType(raw.propType || raw.idxPropType),
    status: mapIdxBrokerStatus(raw.propStatus),
    description: String(raw.remarksConcat || raw.remarks || ""),
    features: Array.isArray(raw.features) ? raw.features.map(String) : [],
    images: rawImages.length ? rawImages : ["/images/property-1.webp"],
    coordinates: {
      lat: Number(raw.latitude || 42.36),
      lng: Number(raw.longitude || -71.06),
    },
    listingOfficeAttribution: String(
      raw.listingOfficeName || raw.courtesyOf || "Listing courtesy of participating MLS brokerage"
    ),
    mlsDisclaimer:
      "Data provided via authorized IDX Broker feed. Information deemed reliable but not guaranteed.",
    providerSource: "idx_broker",
    updatedAt: String(raw.dateAdded || new Date().toISOString()),
  };
}

function getHeaders(apiKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    accesskey: apiKey,
    outputtype: "json",
    "Content-Type": "application/x-www-form-urlencoded",
  };
  if (process.env.IDX_BROKER_ANCESTORY?.trim()) {
    headers.ancillarykey = process.env.IDX_BROKER_ANCESTORY.trim();
  }
  return headers;
}

async function fetchIdxBrokerFeed(
  apiKey: string
): Promise<{ items: IDXProperty[]; endpoint: string; httpStatus: number }> {
  const headers = getHeaders(apiKey);
  // Official IDX Broker REST endpoints (agent/office featured & active listings)
  const endpoints = [
    "https://api.idxbroker.com/clients/featured",
    "https://api.idxbroker.com/clients/listings",
    "https://api.idxbroker.com/clients/soldpending",
  ];

  let lastStatus = 0;
  for (const endpoint of endpoints) {
    const res = await fetch(endpoint, {
      headers,
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 120 },
    });
    lastStatus = res.status;
    if (!res.ok) continue;

    const payload = (await res.json()) as
      | Record<string, Record<string, unknown>>
      | Array<Record<string, unknown>>;
    const rawItems = Array.isArray(payload) ? payload : Object.values(payload || {});
    if (rawItems.length > 0 || endpoint === endpoints[endpoints.length - 1]) {
      return {
        items: rawItems.map(mapIdxBrokerListing),
        endpoint,
        httpStatus: res.status,
      };
    }
  }

  throw new Error(`IDX Broker API returned HTTP ${lastStatus}`);
}

export const idxBrokerAdapter: IDXProviderAdapter = {
  name: "idx_broker",
  isConfigured() {
    return Boolean(process.env.IDX_BROKER_API_KEY?.trim());
  },
  async searchProperties(params: IDXSearchParams): Promise<IDXSearchResult> {
    const apiKey = process.env.IDX_BROKER_API_KEY?.trim();
    if (!apiKey) {
      return demoIdxAdapter.searchProperties(params);
    }

    try {
      const feed = await fetchIdxBrokerFeed(apiKey);
      const paged = filterSortAndPaginate(feed.items, params);

      const status: IDXProviderStatus = {
        configuredProvider: "idx_broker",
        activeProvider: "idx_broker",
        isLiveMlsConnected: true,
        statusLabel: "IDX Broker Live Feed Connected",
        notice: `Live listings retrieved via IDX Broker (${feed.endpoint}). Note: IDX Broker REST API returns account/office inventory; configure Embed Wrapper URL in /admin for full multi-broker MLS search.`,
        mlsAttributionRequired: true,
        diagnostics: {
          endpoint: feed.endpoint,
          httpStatus: feed.httpStatus,
        },
      };

      return { ...paged, searchedQuery: params.query, status };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown IDX Broker error";
      console.error("IDX Broker error, falling back safely:", errMsg);
      const fallback = await demoIdxAdapter.searchProperties(params);
      return {
        ...fallback,
        status: {
          ...fallback.status,
          configuredProvider: "idx_broker",
          notice: `IDX Broker API error (${errMsg}). Displaying clearly labelled Demo Preview data until credentials respond.`,
          diagnostics: { errorMessage: errMsg },
        },
      };
    }
  },
  async getPropertyById(listingId: string) {
    const res = await this.searchProperties({ query: listingId, limit: 24 });
    const property =
      res.properties.find(
        (p) => p.listingId.toLowerCase() === listingId.toLowerCase()
      ) || null;
    return { property, status: res.status };
  },
  async suggestLocations(query: string) {
    const res = await this.searchProperties({ query, limit: 20 });
    return buildSuggestionsFromProperties(res.properties, query);
  },
};
