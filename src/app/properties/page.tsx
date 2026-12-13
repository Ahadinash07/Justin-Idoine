import type { Metadata } from "next";
import { idxService } from "@/lib/idx/idx-service";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { IdxExplorer } from "@/components/idx/IdxExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Properties | IDX Property Catalog",
  description:
    "Explore available properties and connect with Justin Idoine at Real Brokerage for private showings and buyer guidance.",
  alternates: { canonical: "/properties" },
};

export default async function PropertiesPage() {
  const [result, cms] = await Promise.all([
    idxService.search({ limit: 12, page: 1 }),
    storageRepo.getCms(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Properties" }]} />
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
          IDX Property Catalog
        </span>
        <h1 className="mt-2 font-editorial text-4xl font-semibold text-[#111827] sm:text-5xl">
          Explore Available Properties
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#242424]/75">
          Filter properties by location, price range, bedrooms, bathrooms, and style, or switch to Map + List view.
        </p>
      </div>

      <IdxExplorer
        initialProperties={result.properties}
        initialTotal={result.total}
        initialPage={result.page}
        initialTotalPages={result.totalPages}
        initialStatus={result.status}
        showMapByDefault={false}
        idxConfig={cms.siteSettings.idxConfig}
        mlsDisclosures={cms.siteSettings.mlsDisclosures}
      />
    </div>
  );
}
