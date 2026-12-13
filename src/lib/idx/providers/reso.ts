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

function mapResoPropertyType(rawType: unknown): IDXProperty["propertyType"] {
  const s = String(rawType || "").toLowerCase();
  if (s.includes("condo")) return "Condominium";
  if (s.includes("town")) return "Townhouse";
  if (s.includes("multi")) return "Multi-Family";
  return "Single Family";
}

function mapResoStatus(rawStatus: unknown): IDXProperty["status"] {
  const s = String(rawStatus || "").toLowerCase();
  if (s.includes("pending") || s.includes("contingent")) return "Pending";
  return "Active";
}

function mapResoListing(raw: Record<string, unknown>): IDXProperty {
  const listingId = String(raw.ListingId || raw.ListingKey || raw.mlsId || "RESO-0");
  const addressObj = raw.address as Record<string, unknown> | undefined;
  const address = String(
    raw.UnparsedAddress || addressObj?.full || raw.StreetName || "MLS Residence"
  );
  const city = String(raw.City || addressObj?.city || "");
  const state = String(raw.StateOrProvince || addressObj?.state || "");
  const zipCode = String(raw.PostalCode || addressObj?.postalCode || "");
  const price = Number(raw.ListPrice || raw.listPrice || 0);

  const mediaArr = (raw.Media || raw.photos) as Array<{ MediaURL?: string } | string> | undefined;
  const images = Array.isArray(mediaArr)
    ? mediaArr
        .map((m) => (typeof m === "string" ? m : m?.MediaURL || ""))
        .filter(Boolean)
    : [];

  const geo = raw.geo as Record<string, unknown> | undefined;

  return {
    listingId,
    mlsNumber: String(raw.ListingId || listingId),
    isDemo: false,
    title: address,
    address,
    city,
    state,
    zipCode,
    price,
    priceFormatted: price ? `$${price.toLocaleString("en-US")}` : "Price Upon Request",
    bedrooms: Number(raw.BedroomsTotal || (raw.property as Record<string, unknown> | undefined)?.bedrooms || 0),
    bathrooms: Number(
      raw.BathroomsTotalInteger ||
        (raw.property as Record<string, unknown> | undefined)?.bathsFull ||
        0
    ),
    sqft: Number(
      raw.LivingArea ||
        (raw.property as Record<string, unknown> | undefined)?.area ||
        0
    ),
    lotSize: raw.LotSizeAcres ? `${raw.LotSizeAcres} Acres` : undefined,
    yearBuilt: raw.YearBuilt ? Number(raw.YearBuilt) : undefined,
    propertyType: mapResoPropertyType(raw.PropertySubType || raw.PropertyType),
    status: mapResoStatus(raw.StandardStatus || raw.MlsStatus),
    description: String(raw.PublicRemarks || raw.remarks || ""),
    features: [],
    images: images.length ? images : ["/images/property-1.webp"],
    coordinates: {
      lat: Number(raw.Latitude || geo?.lat || 42.36),
      lng: Number(raw.Longitude || geo?.lng || -71.06),
    },
    listingOfficeAttribution: String(
      raw.ListOfficeName || "Listing courtesy of participating MLS brokerage"
    ),
    mlsDisclaimer:
      "Live MLS data provided via authorized RESO Web API feed. Information deemed reliable but not guaranteed.",
    providerSource: "reso_web_api",
    updatedAt: String(raw.ModificationTimestamp || new Date().toISOString()),
  };
}

export const resoWebApiAdapter: IDXProviderAdapter = {
  name: "reso_web_api",
  isConfigured() {
    return Boolean(
      process.env.RESO_API_URL?.trim() &&
        (process.env.RESO_ACCESS_TOKEN?.trim() ||
          (process.env.RESO_USERNAME?.trim() && process.env.RESO_PASSWORD?.trim()))
    );
  },
  async searchProperties(params: IDXSearchParams): Promise<IDXSearchResult> {
    if (!this.isConfigured()) {
      return demoIdxAdapter.searchProperties(params);
    }

    const baseUrl = process.env.RESO_API_URL!.trim().replace(/\/$/, "");
    const url = new URL(baseUrl);

    // Support both SimplyRETS-style params and standard OData RESO Property endpoint
    const isSimplyRets = baseUrl.includes("simplyrets.com");
    if (isSimplyRets) {
      if (params.query) url.searchParams.set("q", params.query);
      if (params.minPrice) url.searchParams.set("minprice", String(params.minPrice));
      if (params.maxPrice) url.searchParams.set("maxprice", String(params.maxPrice));
      if (params.bedrooms) url.searchParams.set("minbeds", String(params.bedrooms));
      if (params.bathrooms) url.searchParams.set("minbaths", String(params.bathrooms));
      if (params.minSqft) url.searchParams.set("minarea", String(params.minSqft));
      url.searchParams.set("limit", "50");
    } else {
      const filters: string[] = ["StandardStatus eq 'Active'"];
      if (params.minPrice) filters.push(`ListPrice ge ${params.minPrice}`);
      if (params.maxPrice) filters.push(`ListPrice le ${params.maxPrice}`);
      if (params.bedrooms) filters.push(`BedroomsTotal ge ${params.bedrooms}`);
      if (params.bathrooms) filters.push(`BathroomsTotalInteger ge ${params.bathrooms}`);
      if (params.minSqft) filters.push(`LivingArea ge ${params.minSqft}`);
      if (params.query) {
        const safe = params.query.replace(/'/g, "''").trim();
        filters.push(
          `(contains(City,'${safe}') or contains(PostalCode,'${safe}') or contains(UnparsedAddress,'${safe}') or ListingId eq '${safe}')`
        );
      }
      url.searchParams.set("$filter", filters.join(" and "));
      url.searchParams.set("$top", "50");
    }

    const headers: Record<string, string> = { Accept: "application/json" };
    if (process.env.RESO_ACCESS_TOKEN?.trim()) {
      headers.Authorization = `Bearer ${process.env.RESO_ACCESS_TOKEN.trim()}`;
    } else if (process.env.RESO_USERNAME?.trim() && process.env.RESO_PASSWORD?.trim()) {
      const creds = Buffer.from(
        `${process.env.RESO_USERNAME.trim()}:${process.env.RESO_PASSWORD.trim()}`
      ).toString("base64");
      headers.Authorization = `Basic ${creds}`;
    }

    try {
      const res = await fetch(url.toString(), {
        headers,
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 120 },
      });

      if (!res.ok) throw new Error(`RESO API HTTP ${res.status}`);
      const json = (await res.json()) as
        | { value?: Array<Record<string, unknown>> }
        | Array<Record<string, unknown>>;
      const rawItems = Array.isArray(json) ? json : json.value || [];
      const mapped = rawItems.map(mapResoListing);
      const paged = filterSortAndPaginate(mapped, params);

      const status: IDXProviderStatus = {
        configuredProvider: "reso_web_api",
        activeProvider: "reso_web_api",
        isLiveMlsConnected: true,
        statusLabel: "Live MLS Connected (RESO Web API)",
        notice: "Live MLS search results powered by authorized RESO Web API feed.",
        mlsAttributionRequired: true,
        diagnostics: { endpoint: url.origin + url.pathname, httpStatus: res.status },
      };

      return { ...paged, searchedQuery: params.query, status };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown RESO API error";
      console.error("RESO API error, falling back:", errMsg);
      const fallback = await demoIdxAdapter.searchProperties(params);
      return {
        ...fallback,
        status: {
          ...fallback.status,
          configuredProvider: "reso_web_api",
          notice: `RESO Web API error (${errMsg}). Displaying clearly labelled Demo Preview listings.`,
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
