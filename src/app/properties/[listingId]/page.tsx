import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { idxService } from "@/lib/idx/idx-service";
import { storageRepo } from "@/lib/storage/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PropertyDetails } from "@/components/idx/PropertyDetails";
import { StructuredData, buildBreadcrumbSchema } from "@/components/seo/StructuredData";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://justinidoine-realestate.vercel.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ listingId: string }>;
}): Promise<Metadata> {
  const { listingId } = await params;
  const { property } = await idxService.getListing(listingId);

  if (!property) {
    return {
      title: "Property Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${property.address} | ${property.priceFormatted}`,
    description: `${property.bedrooms} Bed, ${property.bathrooms} Bath ${property.propertyType} in ${property.city}, ${property.state}. Request a showing with Justin Idoine.`,
    alternates: { canonical: `/properties/${encodeURIComponent(property.listingId)}` },
    // Do not index demo or duplicate IDX listing pages unless live MLS rules explicitly authorize
    robots: property.isDemo
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = await params;
  const [{ property }, cms] = await Promise.all([
    idxService.getListing(listingId),
    storageRepo.getCms(),
  ]);

  if (!property) {
    notFound();
  }

  const { siteSettings } = cms;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <StructuredData
        data={buildBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Properties", path: "/properties" },
          { name: property.address, path: `/properties/${property.listingId}` },
        ])}
      />

      <Breadcrumbs
        items={[
          { label: "Properties", href: "/properties" },
          { label: property.address },
        ]}
      />

      <PropertyDetails
        property={property}
        agentPhoneDisplay={siteSettings.phoneDisplay}
        agentPhoneHref={siteSettings.phoneHref}
        googleAdsId={siteSettings.googleAdsId}
        googleAdsLabel={siteSettings.googleAdsLabels.showing_request_submit}
        enhancedConversionsEnabled={siteSettings.enhancedConversionsEnabled}
      />
    </div>
  );
}
