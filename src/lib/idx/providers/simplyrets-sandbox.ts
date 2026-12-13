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

const SIMPLYRETS_BASE = "https://api.simplyrets.com";
const SIMPLYRETS_AUTH = Buffer.from("simplyrets:simplyrets").toString("base64");

const SANDBOX_DISCLAIMER =
  "SIMPLYRETS FREE DEVELOPER SANDBOX DATA — Real-time RESO/RETS API structure populated with SimplyRETS test/sample MLS listings (Houston/TX test dataset), not live local MLS inventory. Connect your licensed IDX/RESO feed for production MLS data.";

function getSandboxStatus(endpoint?: string, httpStatus?: number): IDXProviderStatus {
  return {
    configuredProvider: "simplyrets_sandbox",
    activeProvider: "simplyrets_sandbox",
    isLiveMlsConnected: false,
    statusLabel: "SimplyRETS Free API Sandbox (Live RESO Test Feed)",
    notice:
      "Connected to SimplyRETS's official free developer API (real-time HTTP JSON). Listings shown are SimplyRETS's test MLS dataset (Houston, Katy, Cypress, Tomball, Oak Ridge, The Woodlands) until your licensed MLS credentials are configured.",
    mlsAttributionRequired: true,
    diagnostics: endpoint ? { endpoint, httpStatus } : undefined,
  };
}

function mapType(rawType: unknown, subType: unknown): IDXProperty["propertyType"] {
  const combined = `${String(rawType || "")} ${String(subType || "")}`.toLowerCase();
  if (combined.includes("cnd") || combined.includes("condo")) return "Condominium";
  if (combined.includes("twn") || combined.includes("town")) return "Townhouse";
  if (combined.includes("mul") || combined.includes("multi")) return "Multi-Family";
  return "Single Family";
}

function mapStatus(rawStatus: unknown): IDXProperty["status"] {
  const s = String(rawStatus || "").toLowerCase();
  if (s.includes("pending") || s.includes("contingent")) return "Pending";
  return "Active";
}

function mapSimplyRetsListing(raw: Record<string, unknown>): IDXProperty {
  const addr = (raw.address || {}) as Record<string, unknown>;
  const prop = (raw.property || {}) as Record<string, unknown>;
  const mls = (raw.mls || {}) as Record<string, unknown>;
  const geo = (raw.geo || {}) as Record<string, unknown>;
  const office = (raw.office || {}) as Record<string, unknown>;

  const listingId = String(raw.mlsId || "SR-0");
  const fullAddress = String(addr.full || "Sandbox Property");
  const city = String(addr.city || "");
  const state = String(addr.state || "");
  const zipCode = String(addr.postalCode || "");
  const price = Number(raw.listPrice || 0);
  const bathsFull = Number(prop.bathsFull || 0);
  const bathsHalf = Number(prop.bathsHalf || 0);
  const bathrooms = bathsFull + (bathsHalf > 0 ? bathsHalf * 0.5 : 0);

  const features: string[] = [];
  if (prop.cooling) features.push(`Cooling: ${String(prop.cooling)}`);
  if (prop.heating) features.push(`Heating: ${String(prop.heating)}`);
  if (prop.flooring) features.push(`Flooring: ${String(prop.flooring)}`);
  if (prop.roof) features.push(`Roof: ${String(prop.roof)}`);
  if (prop.garageSpaces) features.push(`${String(prop.garageSpaces)}-Car Garage`);
  if (prop.pool && String(prop.pool) !== "None") features.push(`Pool: ${String(prop.pool)}`);
  if (prop.style) features.push(`Style: ${String(prop.style)}`);

  const rawPhotos = Array.isArray(raw.photos) ? raw.photos.map(String).filter(Boolean) : [];

  return {
    listingId,
    mlsNumber: listingId,
    isDemo: true,
    title: fullAddress,
    address: fullAddress,
    city,
    state,
    zipCode,
    price,
    priceFormatted: price ? `$${price.toLocaleString("en-US")}` : "Price Upon Request",
    bedrooms: Number(prop.bedrooms || 0),
    bathrooms,
    sqft: Number(prop.area || 0),
    lotSize: prop.lotSize ? String(prop.lotSize) : undefined,
    yearBuilt: prop.yearBuilt ? Number(prop.yearBuilt) : undefined,
    propertyType: mapType(prop.type, prop.subType),
    status: mapStatus(mls.status),
    description:
      String(raw.remarks || "").trim() ||
      `Property retrieved live from SimplyRETS developer sandbox API (${city}, ${state}).`,
    features,
    images: rawPhotos.length ? rawPhotos : ["/images/property-1.webp"],
    coordinates: {
      lat: Number(geo.lat || 29.76),
      lng: Number(geo.lng || -95.37),
    },
    listingOfficeAttribution: String(
      office.servingName || office.name || "SimplyRETS Sandbox Test Brokerage"
    ),
    mlsDisclaimer: SANDBOX_DISCLAIMER,
    providerSource: "simplyrets_sandbox",
    updatedAt: String(raw.listDate || new Date().toISOString()),
  };
}

async function querySimplyRets(url: string): Promise<{ items: IDXProperty[]; httpStatus: number }> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Basic ${SIMPLYRETS_AUTH}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 120 },
  });
  if (!res.ok) {
    throw new Error(`SimplyRETS API HTTP ${res.status}`);
  }
  const data = (await res.json()) as Array<Record<string, unknown>>;
  return {
    items: (Array.isArray(data) ? data : []).map(mapSimplyRetsListing),
    httpStatus: res.status,
  };
}

export const simplyRetsSandboxAdapter: IDXProviderAdapter = {
  name: "simplyrets_sandbox",
  isConfigured() {
    return true;
  },
  async searchProperties(params: IDXSearchParams): Promise<IDXSearchResult> {
    const url = new URL(`${SIMPLYRETS_BASE}/properties`);
    if (params.query) url.searchParams.set("q", params.query);
    if (params.minPrice) url.searchParams.set("minprice", String(params.minPrice));
    if (params.maxPrice) url.searchParams.set("maxprice", String(params.maxPrice));
    if (params.bedrooms) url.searchParams.set("minbeds", String(params.bedrooms));
    if (params.bathrooms) url.searchParams.set("minbaths", String(params.bathrooms));
    if (params.minSqft) url.searchParams.set("minarea", String(params.minSqft));
    url.searchParams.set("limit", "100");

    try {
      const { items, httpStatus } = await querySimplyRets(url.toString());
      const paged = filterSortAndPaginate(items, {
        ...params,
        // Let SimplyRETS handle text search `q` so city/street/remarks match natively
        query: undefined,
      });

      if (params.query && paged.total === 0) {
        // Fetch general sandbox dataset without `q` so unmatched city queries like "New York"
        // show the clear sandbox notice + live SimplyRETS listings instead of a dead blank screen
        const fallbackUrl = new URL(`${SIMPLYRETS_BASE}/properties`);
        if (params.minPrice) fallbackUrl.searchParams.set("minprice", String(params.minPrice));
        if (params.maxPrice) fallbackUrl.searchParams.set("maxprice", String(params.maxPrice));
        if (params.bedrooms) fallbackUrl.searchParams.set("minbeds", String(params.bedrooms));
        if (params.bathrooms) fallbackUrl.searchParams.set("minbaths", String(params.bathrooms));
        if (params.minSqft) fallbackUrl.searchParams.set("minarea", String(params.minSqft));
        fallbackUrl.searchParams.set("limit", "100");

        const broad = await querySimplyRets(fallbackUrl.toString());
        const broadPaged = filterSortAndPaginate(broad.items, {
          ...params,
          query: undefined,
        });
        return {
          ...broadPaged,
          locationFallbackUsed: true,
          searchedQuery: params.query,
          status: getSandboxStatus(fallbackUrl.toString(), broad.httpStatus),
        };
      }

      return {
        ...paged,
        searchedQuery: params.query,
        status: getSandboxStatus(url.toString(), httpStatus),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      console.warn("SimplyRETS sandbox unreachable, falling back to local demo:", msg);
      const local = await demoIdxAdapter.searchProperties(params);
      return {
        ...local,
        status: {
          ...local.status,
          configuredProvider: "simplyrets_sandbox",
          notice: `SimplyRETS API unavailable (${msg}). Showing local Sample Preview listings.`,
          diagnostics: { errorMessage: msg },
        },
      };
    }
  },
  async getPropertyById(listingId: string) {
    try {
      const endpoint = `${SIMPLYRETS_BASE}/properties/${encodeURIComponent(listingId)}`;
      const res = await fetch(endpoint, {
        headers: {
          Authorization: `Basic ${SIMPLYRETS_AUTH}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 120 },
      });
      if (res.ok) {
        const raw = (await res.json()) as Record<string, unknown>;
        return {
          property: mapSimplyRetsListing(raw),
          status: getSandboxStatus(endpoint, res.status),
        };
      }
    } catch {
      // Fall through to local demo lookup
    }
    return demoIdxAdapter.getPropertyById(listingId);
  },
  async suggestLocations(query: string) {
    try {
      const url = new URL(`${SIMPLYRETS_BASE}/properties`);
      if (query.trim()) url.searchParams.set("q", query.trim());
      url.searchParams.set("limit", "20");
      const { items } = await querySimplyRets(url.toString());
      if (items.length > 0) {
        return buildSuggestionsFromProperties(items, query);
      }
      // Also suggest available sandbox cities when typing an unmatched city
      const all = await querySimplyRets(`${SIMPLYRETS_BASE}/properties?limit=25`);
      return buildSuggestionsFromProperties(all.items, "");
    } catch {
      return demoIdxAdapter.suggestLocations?.(query) || [];
    }
  },
};
