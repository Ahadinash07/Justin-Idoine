import type { Metadata } from "next";
import { idxService } from "@/lib/idx/idx-service";
import { IDXSearchParams, IDXSortOption } from "@/lib/idx/types";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { IdxExplorer } from "@/components/idx/IdxExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Property Search | Homes For Sale & Interactive IDX Map",
  description:
    "Search homes for sale by city, ZIP code, price, bedrooms, and property type with interactive map filtering.",
  alternates: { canonical: "/property-search" },
};

export default async function PropertySearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (key: string) => {
    const v = sp[key];
    return typeof v === "string" ? v : undefined;
  };
  const num = (key: string) => {
    const v = str(key);
    if (!v) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  const initialParams: IDXSearchParams = {
    query: str("query"),
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    bedrooms: num("bedrooms"),
    bathrooms: num("bathrooms"),
    propertyType: str("propertyType"),
    status: str("status"),
    minSqft: num("minSqft"),
    feature: str("feature"),
    sort: (str("sort") as IDXSortOption) || "newest",
    limit: 12,
    page: num("page") || 1,
  };

  const [result, cms] = await Promise.all([
    idxService.search(initialParams),
    storageRepo.getCms(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Property Search" }]} />
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
          Interactive IDX Search
        </span>
        <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827] sm:text-5xl">
          Search Homes &amp; Properties
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#242424]/75">
          Search by city, ZIP code, address, MLS number, price range, beds, baths, or explore directly on the interactive map.
        </p>
      </div>

      <IdxExplorer
        key={JSON.stringify(initialParams)}
        initialProperties={result.properties}
        initialTotal={result.total}
        initialPage={result.page}
        initialTotalPages={result.totalPages}
        initialLocationFallback={result.locationFallbackUsed}
        initialSearchedQuery={result.searchedQuery}
        initialStatus={result.status}
        initialSearchParams={initialParams}
        showMapByDefault={true}
        idxConfig={cms.siteSettings.idxConfig}
        mlsDisclosures={cms.siteSettings.mlsDisclosures}
      />
    </div>
  );
}
