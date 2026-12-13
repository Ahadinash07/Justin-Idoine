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

export const ihomefinderAdapter: IDXProviderAdapter = {
  name: "ihomefinder",
  isConfigured() {
    return Boolean(
      (process.env.IHOMEFINDER_USERNAME?.trim() &&
        process.env.IHOMEFINDER_PASSWORD?.trim()) ||
        (process.env.IHOMEFINDER_API_KEY?.trim() &&
          process.env.IHOMEFINDER_CLIENT_ID?.trim())
    );
  },
  async searchProperties(params: IDXSearchParams): Promise<IDXSearchResult> {
    if (!this.isConfigured()) {
      return demoIdxAdapter.searchProperties(params);
    }

    const baseUrl =
      process.env.IHOMEFINDER_API_BASE_URL?.trim() ||
      "https://www.idxhome.com/api/v1/client";
    const url = new URL(`${baseUrl.replace(/\/$/, "")}/properties.json`);
    if (params.query) url.searchParams.set("city", params.query);
    if (params.minPrice) url.searchParams.set("minPrice", String(params.minPrice));
    if (params.maxPrice) url.searchParams.set("maxPrice", String(params.maxPrice));
    if (params.bedrooms) url.searchParams.set("bedrooms", String(params.bedrooms));
    if (params.bathrooms) url.searchParams.set("bathrooms", String(params.bathrooms));

    const headers: Record<string, string> = { Accept: "application/json" };
    if (process.env.IHOMEFINDER_USERNAME && process.env.IHOMEFINDER_PASSWORD) {
      const basic = Buffer.from(
        `${process.env.IHOMEFINDER_USERNAME.trim()}:${process.env.IHOMEFINDER_PASSWORD.trim()}`
      ).toString("base64");
      headers.Authorization = `Basic ${basic}`;
    } else if (process.env.IHOMEFINDER_API_KEY) {
      headers["x-api-key"] = process.env.IHOMEFINDER_API_KEY.trim();
    }

    try {
      const res = await fetch(url.toString(), {
        headers,
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 120 },
      });

      if (!res.ok) throw new Error(`iHomefinder HTTP ${res.status}`);
      const json = (await res.json()) as {
        items?: Array<Record<string, unknown>>;
        results?: Array<Record<string, unknown>>;
      };
      const rawList = json.items || json.results || [];
      const items: IDXProperty[] = rawList.map((raw) => ({
        listingId: String(raw.listingNumber || raw.id || "IHF-0"),
        mlsNumber: String(raw.listingNumber || "IHF-0"),
        isDemo: false,
        title: String(raw.address || "MLS Property"),
        address: String(raw.address || ""),
        city: String(raw.city || ""),
        state: String(raw.state || ""),
        zipCode: String(raw.postalCode || raw.zip || ""),
        price: Number(raw.listPrice || raw.price || 0),
        priceFormatted: `$${Number(raw.listPrice || raw.price || 0).toLocaleString("en-US")}`,
        bedrooms: Number(raw.bedrooms || 0),
        bathrooms: Number(raw.bathrooms || 0),
        sqft: Number(raw.squareFeet || raw.sqft || 0),
        propertyType: "Single Family",
        status: "Active",
        description: String(raw.description || ""),
        features: Array.isArray(raw.features) ? raw.features.map(String) : [],
        images:
          Array.isArray(raw.images) && raw.images.length
            ? raw.images.map(String)
            : ["/images/property-1.webp"],
        coordinates: {
          lat: Number(raw.latitude || 42.36),
          lng: Number(raw.longitude || -71.06),
        },
        listingOfficeAttribution: String(
          raw.listingOffice || "Participating MLS Brokerage"
        ),
        mlsDisclaimer:
          "Listing data provided via iHomefinder Client REST API. Deemed reliable but not guaranteed.",
        providerSource: "ihomefinder",
        updatedAt: String(raw.updatedAt || new Date().toISOString()),
      }));

      const paged = filterSortAndPaginate(items, params);
      const status: IDXProviderStatus = {
        configuredProvider: "ihomefinder",
        activeProvider: "ihomefinder",
        isLiveMlsConnected: true,
        statusLabel: "iHomefinder Live Feed Connected",
        notice: "Live MLS listings powered by iHomefinder Client API.",
        mlsAttributionRequired: true,
        diagnostics: {
          endpoint: url.origin + url.pathname,
          httpStatus: res.status,
        },
      };

      return { ...paged, searchedQuery: params.query, status };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown iHomefinder error";
      console.error("iHomefinder error, falling back:", errMsg);
      const fallback = await demoIdxAdapter.searchProperties(params);
      return {
        ...fallback,
        status: {
          ...fallback.status,
          configuredProvider: "ihomefinder",
          notice: `iHomefinder error (${errMsg}). Displaying clearly labelled Demo Preview listings.`,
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
