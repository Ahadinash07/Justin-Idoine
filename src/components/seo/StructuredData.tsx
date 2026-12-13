interface StructuredDataProps {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function StructuredData({ data }: StructuredDataProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function buildGlobalRealEstateSchema(params: {
  siteUrl: string;
  agentName: string;
  brokerageName: string;
  brokerageUrl: string;
  agentProfileUrl: string;
  phone: string;
  email: string;
  areas: string[];
}) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: `${params.agentName} | ${params.brokerageName}`,
      url: params.siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${params.siteUrl}/property-search?query={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "RealEstateAgent",
      name: params.agentName,
      url: params.siteUrl,
      image: `${params.siteUrl}/images/hero-luxury-home.webp`,
      telephone: params.phone,
      email: params.email,
      areaServed: params.areas,
      worksFor: {
        "@type": "Organization",
        name: params.brokerageName,
        url: params.brokerageUrl,
      },
      sameAs: [params.agentProfileUrl, params.brokerageUrl],
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: params.brokerageName,
      url: params.brokerageUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: params.agentName,
      jobTitle: "Real Estate Agent",
      url: `${params.siteUrl}/about-justin`,
      sameAs: [params.agentProfileUrl],
      worksFor: {
        "@type": "Organization",
        name: params.brokerageName,
        url: params.brokerageUrl,
      },
    },
  ];
}

export function buildBreadcrumbSchema(
  siteUrl: string,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}
