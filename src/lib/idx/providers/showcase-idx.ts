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

export const showcaseIdxAdapter: IDXProviderAdapter = {
  name: "showcase_idx",
  isConfigured() {
    return Boolean(
      process.env.SHOWCASE_IDX_API_KEY?.trim() &&
        process.env.SHOWCASE_IDX_WEBSITE_ID?.trim()
    );
  },
  async searchProperties(params: IDXSearchParams): Promise<IDXSearchResult> {
    if (!this.isConfigured()) {
      return demoIdxAdapter.searchProperties(params);
    }

    const websiteId = process.env.SHOWCASE_IDX_WEBSITE_ID!;
    const apiKey = process.env.SHOWCASE_IDX_API_KEY!;
    const url = new URL(
      `https://api.showcaseidx.com/v1/websites/${encodeURIComponent(websiteId)}/listings`
    );
    if (params.query) url.searchParams.set("q", params.query);
    if (params.minPrice) url.searchParams.set("min_price", String(params.minPrice));
    if (params.maxPrice) url.searchParams.set("max_price", String(params.maxPrice));
    if (params.bedrooms) url.searchParams.set("beds", String(params.bedrooms));
    if (params.bathrooms) url.searchParams.set("baths", String(params.bathrooms));
    if (params.minSqft) url.searchParams.set("min_sqft", String(params.minSqft));
    if (params.propertyType && params.propertyType !== "All") {
      url.searchParams.set("property_type", params.propertyType);
    }

    try {
      const res = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 120 },
      });

      if (!res.ok) throw new Error(`Showcase IDX HTTP ${res.status}`);
      const json = (await res.json()) as { listings?: Array<Record<string, unknown>> };
      const items: IDXProperty[] = (json.listings || []).map((raw) => ({
        listingId: String(raw.listing_id || raw.id || "SC-0"),
        mlsNumber: String(raw.mls_number || raw.listing_id || "SC-0"),
        isDemo: false,
        title: String(raw.street_address || "MLS Property"),
        address: String(raw.street_address || ""),
        city: String(raw.city || ""),
        state: String(raw.state || ""),
        zipCode: String(raw.zip || ""),
        price: Number(raw.list_price || 0),
        priceFormatted: `$${Number(raw.list_price || 0).toLocaleString("en-US")}`,
        bedrooms: Number(raw.beds || 0),
        bathrooms: Number(raw.baths || 0),
        sqft: Number(raw.sqft || 0),
        propertyType: "Single Family",
        status: "Active",
        description: String(raw.remarks || ""),
        features: Array.isArray(raw.features) ? raw.features.map(String) : [],
        images:
          Array.isArray(raw.photos) && raw.photos.length
            ? raw.photos.map(String)
            : ["/images/property-1.webp"],
        coordinates: {
          lat: Number(raw.lat || 42.36),
          lng: Number(raw.lng || -71.06),
        },
        listingOfficeAttribution: String(raw.office_name || "Participating MLS Brokerage"),
        mlsDisclaimer:
          "Listing data provided via Showcase IDX. Deemed reliable but not guaranteed.",
        providerSource: "showcase_idx",
        updatedAt: String(raw.updated_at || new Date().toISOString()),
      }));

      const paged = filterSortAndPaginate(items, params);
      const status: IDXProviderStatus = {
        configuredProvider: "showcase_idx",
        activeProvider: "showcase_idx",
        isLiveMlsConnected: true,
        statusLabel: "Showcase IDX Connected",
        notice: "Live MLS listings powered by Showcase IDX.",
        mlsAttributionRequired: true,
        diagnostics: {
          endpoint: url.origin + url.pathname,
          httpStatus: res.status,
        },
      };

      return { ...paged, status };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unknown Showcase IDX error";
      console.error("Showcase IDX error, falling back:", errMsg);
      const fallback = await demoIdxAdapter.searchProperties(params);
      return {
        ...fallback,
        status: {
          ...fallback.status,
          configuredProvider: "showcase_idx",
          notice: `Showcase IDX error (${errMsg}). Displaying clearly labelled Demo Preview listings.`,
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
