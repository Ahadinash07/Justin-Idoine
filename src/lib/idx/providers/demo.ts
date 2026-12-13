import {
  IDXProperty,
  IDXProviderAdapter,
  IDXProviderStatus,
  IDXSearchParams,
  IDXSearchResult,
} from "@/lib/idx/types";
import {
  buildSuggestionsFromProperties,
  filterSortAndPaginate,
} from "@/lib/idx/helpers";

const DEMO_DISCLAIMER =
  "SAMPLE PREVIEW DATA ONLY — Not a live MLS listing. Connect an approved IDX Broker, Showcase IDX, iHomefinder, or RESO Web API feed in environment settings to display live MLS properties.";

const DEMO_STATUS: IDXProviderStatus = {
  configuredProvider: "demo",
  activeProvider: "demo",
  isLiveMlsConnected: false,
  statusLabel: "Demo Preview Mode (Sample Data Only)",
  notice:
    "Live MLS feed is not connected yet. Displaying clearly labelled sample preview listings to demonstrate search, map, and enquiry workflows.",
  mlsAttributionRequired: true,
};

const DEMO_PROPERTIES: IDXProperty[] = [
  {
    listingId: "DEMO-101",
    mlsNumber: "SAMPLE-0101",
    isDemo: true,
    title: "Modern Colonial Residence",
    address: "142 Sample Ridge Road",
    city: "Demo Metro",
    state: "ST",
    zipCode: "00101",
    price: 1295000,
    priceFormatted: "$1,295,000",
    bedrooms: 4,
    bathrooms: 3.5,
    sqft: 3420,
    lotSize: "0.48 Acres",
    yearBuilt: 2022,
    propertyType: "Single Family",
    status: "Active",
    description:
      "Illustrative preview listing showcasing a classic-modern architectural layout with natural light, custom millwork, and indoor-outdoor entertaining spaces. Replace with live MLS data once IDX credentials are configured.",
    features: [
      "White Oak Flooring",
      "Chef's Kitchen Island",
      "2-Car Attached Garage",
      "Landscaped Patio",
      "Home Office Study",
      "High-Efficiency HVAC",
    ],
    images: ["/images/property-1.webp", "/images/property-6.webp", "/images/buy-luxury-interior.webp"],
    coordinates: { lat: 42.368, lng: -71.088 },
    listingOfficeAttribution: "Sample Preview Listing — IDX Integration Ready",
    mlsDisclaimer: DEMO_DISCLAIMER,
    providerSource: "demo",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
  {
    listingId: "DEMO-102",
    mlsNumber: "SAMPLE-0102",
    isDemo: true,
    title: "Contemporary Glass & Timber Villa",
    address: "88 Horizon Crest Drive",
    city: "Sample Hills",
    state: "ST",
    zipCode: "00102",
    price: 2150000,
    priceFormatted: "$2,150,000",
    bedrooms: 5,
    bathrooms: 4.5,
    sqft: 4650,
    lotSize: "0.82 Acres",
    yearBuilt: 2024,
    propertyType: "Luxury Estate",
    status: "New Listing",
    description:
      "Sample architectural showcase featuring cantilevered rooflines, floor-to-ceiling glazing, and serene outdoor living areas. Connect an approved IDX feed for live inventory.",
    features: [
      "Floor-to-Ceiling Glass",
      "Poolside Terrace",
      "Smart Home Automation",
      "Wine & Entertaining Lounge",
      "Radiant Heated Floors",
    ],
    images: ["/images/property-2.webp", "/images/buy-luxury-interior.webp", "/images/property-6.webp"],
    coordinates: { lat: 42.352, lng: -71.118 },
    listingOfficeAttribution: "Sample Preview Listing — IDX Integration Ready",
    mlsDisclaimer: DEMO_DISCLAIMER,
    providerSource: "demo",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
  {
    listingId: "DEMO-103",
    mlsNumber: "SAMPLE-0103",
    isDemo: true,
    title: "Historic Brick Brownstone",
    address: "27 Beacon Sample Place",
    city: "Demo Metro",
    state: "ST",
    zipCode: "00103",
    price: 1640000,
    priceFormatted: "$1,640,000",
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2780,
    lotSize: "City Townlot",
    yearBuilt: 1898,
    propertyType: "Townhouse",
    status: "Active",
    description:
      "Sample historic townhome listing demonstrating multi-level urban property presentation, period exterior detail, and modernized interior living.",
    features: [
      "Arched Parlor Windows",
      "Private Courtyard Garden",
      "Custom Fireplace Mantel",
      "Updated Stone Kitchen",
      "Walkable District",
    ],
    images: ["/images/property-3.webp", "/images/property-6.webp", "/images/about-studio.webp"],
    coordinates: { lat: 42.356, lng: -71.073 },
    listingOfficeAttribution: "Sample Preview Listing — IDX Integration Ready",
    mlsDisclaimer: DEMO_DISCLAIMER,
    providerSource: "demo",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
  {
    listingId: "DEMO-104",
    mlsNumber: "SAMPLE-0104",
    isDemo: true,
    title: "Skyline Residence Penthouse",
    address: "500 Harbor View Blvd #PH2",
    city: "Demo Metro",
    state: "ST",
    zipCode: "00104",
    price: 1890000,
    priceFormatted: "$1,890,000",
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 2410,
    yearBuilt: 2021,
    propertyType: "Condominium",
    status: "Active",
    description:
      "Illustrative condominium preview with panoramic skyline glazing, herringbone flooring, and concierge-level building amenities.",
    features: [
      "Panoramic City Views",
      "Herringbone Hardwood",
      "Marble Fireplace",
      "Deeded Garage Parking",
      "Private Balcony",
    ],
    images: ["/images/property-4.webp", "/images/property-6.webp", "/images/join-brokerage.webp"],
    coordinates: { lat: 42.349, lng: -71.055 },
    listingOfficeAttribution: "Sample Preview Listing — IDX Integration Ready",
    mlsDisclaimer: DEMO_DISCLAIMER,
    providerSource: "demo",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
  {
    listingId: "DEMO-105",
    mlsNumber: "SAMPLE-0105",
    isDemo: true,
    title: "Coastal Shingle Waterfront Home",
    address: "19 Harbor Point Lane",
    city: "Sample Cove",
    state: "ST",
    zipCode: "00105",
    price: 2490000,
    priceFormatted: "$2,490,000",
    bedrooms: 5,
    bathrooms: 4,
    sqft: 4180,
    lotSize: "0.65 Acres",
    yearBuilt: 2020,
    propertyType: "Single Family",
    status: "New Listing",
    description:
      "Sample waterfront residence highlighting coastal architectural detail, wrap-around porch views, and refined interior living.",
    features: [
      "Waterfront Orientation",
      "Wrap-Around Porch",
      "Bespoke Butler's Pantry",
      "3-Zone Climate Control",
      "Outdoor Fireplace",
    ],
    images: ["/images/property-5.webp", "/images/buy-luxury-interior.webp", "/images/property-6.webp"],
    coordinates: { lat: 42.338, lng: -71.038 },
    listingOfficeAttribution: "Sample Preview Listing — IDX Integration Ready",
    mlsDisclaimer: DEMO_DISCLAIMER,
    providerSource: "demo",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
  {
    listingId: "DEMO-106",
    mlsNumber: "SAMPLE-0106",
    isDemo: true,
    title: "Transitional Suburban Villa",
    address: "74 Oakwood Sample Terrace",
    city: "Sample Hills",
    state: "ST",
    zipCode: "00102",
    price: 985000,
    priceFormatted: "$985,000",
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2950,
    lotSize: "0.38 Acres",
    yearBuilt: 2019,
    propertyType: "Single Family",
    status: "Pending",
    description:
      "Sample suburban residence featuring an open-concept chef's kitchen, skylit dining room, and manicured backyard retreat.",
    features: [
      "Calacatta Marble Island",
      "Walnut Cabinetry",
      "Skylit Kitchen",
      "Finished Lower Level",
      "2-Car Garage",
    ],
    images: ["/images/property-6.webp", "/images/sell-luxury-exterior.webp", "/images/buy-luxury-interior.webp"],
    coordinates: { lat: 42.364, lng: -71.135 },
    listingOfficeAttribution: "Sample Preview Listing — IDX Integration Ready",
    mlsDisclaimer: DEMO_DISCLAIMER,
    providerSource: "demo",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
];

export const demoIdxAdapter: IDXProviderAdapter = {
  name: "demo",
  isConfigured() {
    return true;
  },
  async searchProperties(params: IDXSearchParams): Promise<IDXSearchResult> {
    const direct = filterSortAndPaginate(DEMO_PROPERTIES, params);

    // If user searches a real-world city (e.g., "New York", "Boston", "Miami") while
    // no live MLS feed is configured, avoid showing an unhelpful blank screen:
    // return the non-location-filtered sample preview cards with an explicit notice
    // explaining live MLS credentials are required for city-specific inventory.
    if (params.query && direct.total === 0) {
      const withoutQuery = filterSortAndPaginate(DEMO_PROPERTIES, {
        ...params,
        query: undefined,
      });
      return {
        ...withoutQuery,
        locationFallbackUsed: true,
        searchedQuery: params.query,
        status: DEMO_STATUS,
      };
    }

    return {
      ...direct,
      searchedQuery: params.query,
      status: DEMO_STATUS,
    };
  },
  async getPropertyById(listingId: string) {
    const property =
      DEMO_PROPERTIES.find(
        (p) => p.listingId.toLowerCase() === listingId.toLowerCase()
      ) || null;
    return {
      property,
      status: DEMO_STATUS,
    };
  },
  async suggestLocations(query: string) {
    return buildSuggestionsFromProperties(DEMO_PROPERTIES, query);
  },
};
