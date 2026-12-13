export type IDXProviderName =
  | "demo"
  | "simplyrets_sandbox"
  | "repliers"
  | "idx_broker"
  | "showcase_idx"
  | "ihomefinder"
  | "reso_web_api";

export type IDXSortOption =
  | "newest"
  | "price_desc"
  | "price_asc"
  | "sqft_desc"
  | "beds_desc";

export type PropertyTypeOption =
  | "All"
  | "Single Family"
  | "Condominium"
  | "Townhouse"
  | "Multi-Family"
  | "Luxury Estate";

export type ListingStatusOption = "All" | "Active" | "Pending" | "New Listing";

export interface IDXSearchParams {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  propertyType?: string;
  status?: string;
  minSqft?: number;
  feature?: string;
  sort?: IDXSortOption;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  limit?: number;
  page?: number;
}

export interface IDXAutocompleteSuggestion {
  type: "city" | "zip" | "address" | "listingId" | "propertyType";
  label: string;
  value: string;
  subtitle?: string;
}

export interface IDXProperty {
  listingId: string;
  mlsNumber: string;
  isDemo: boolean;
  title: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  priceFormatted: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lotSize?: string;
  yearBuilt?: number;
  propertyType: Exclude<PropertyTypeOption, "All">;
  status: Exclude<ListingStatusOption, "All">;
  description: string;
  features: string[];
  images: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  listingOfficeAttribution: string;
  mlsDisclaimer: string;
  providerSource: IDXProviderName;
  updatedAt: string;
}

export interface IDXProviderStatus {
  configuredProvider: IDXProviderName;
  activeProvider: IDXProviderName;
  isLiveMlsConnected: boolean;
  statusLabel: string;
  notice: string;
  mlsAttributionRequired: boolean;
  diagnostics?: {
    endpoint?: string;
    httpStatus?: number;
    errorMessage?: string;
  };
}

export interface IDXSearchResult {
  properties: IDXProperty[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  locationFallbackUsed?: boolean;
  searchedQuery?: string;
  status: IDXProviderStatus;
}

export interface IDXProviderAdapter {
  readonly name: IDXProviderName;
  isConfigured(): boolean;
  searchProperties(params: IDXSearchParams): Promise<IDXSearchResult>;
  getPropertyById(listingId: string): Promise<{
    property: IDXProperty | null;
    status: IDXProviderStatus;
  }>;
  suggestLocations?(query: string): Promise<IDXAutocompleteSuggestion[]>;
}
