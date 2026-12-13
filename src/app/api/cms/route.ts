import { NextResponse } from "next/server";
import { storageRepo } from "@/lib/storage/repository";

export async function GET() {
  const cms = await storageRepo.getCms();
  return NextResponse.json({
    siteSettings: {
      agentName: cms.siteSettings.agentName,
      agentTitle: cms.siteSettings.agentTitle,
      brokerageName: cms.siteSettings.brokerageName,
      brokerageUrl: cms.siteSettings.brokerageUrl,
      agentProfileUrl: cms.siteSettings.agentProfileUrl,
      agentReferralUrl: cms.siteSettings.agentReferralUrl,
      agentRegistrationUrl: cms.siteSettings.agentRegistrationUrl,
      agentPhotoUrl: cms.siteSettings.agentPhotoUrl,
      phoneDisplay: cms.siteSettings.phoneDisplay,
      phoneHref: cms.siteSettings.phoneHref,
      emailDisplay: cms.siteSettings.emailDisplay,
      emailHref: cms.siteSettings.emailHref,
      licensedAreas: cms.siteSettings.licensedAreas,
      mlsDisclosures: cms.siteSettings.mlsDisclosures,
      fairHousingStatement: cms.siteSettings.fairHousingStatement,
    },
    homeContent: cms.homeContent,
    neighborhoodGuides: cms.neighborhoodGuides.filter((g) => g.status === "published"),
    faqs: cms.faqs.filter((f) => f.status === "published").sort((a, b) => a.order - b.order),
    testimonials: cms.testimonials.filter((t) => t.status === "published"),
  });
}
