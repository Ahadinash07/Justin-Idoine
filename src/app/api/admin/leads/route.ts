import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/security/auth";
import { storageRepo } from "@/lib/storage/repository";
import { escapeCsvCell } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const leads = await storageRepo.listLeads();
  const format = request.nextUrl.searchParams.get("format");

  if (format === "csv") {
    const headers = [
      "ID",
      "Created At",
      "Category",
      "Status",
      "Intent",
      "Full Name",
      "Email",
      "Phone",
      "Preferred Location",
      "Budget/Value",
      "Property Type",
      "Bedrooms",
      "Timeline",
      "Listing ID",
      "Listing Address",
      "GCLID",
      "GBRAID",
      "WBRAID",
      "UTM Source",
      "UTM Medium",
      "UTM Campaign",
      "Landing Page",
      "Conversion Event",
    ];
    const rows = leads.map((l) => [
      l.id,
      l.createdAt,
      l.category,
      l.status,
      l.intentLabel,
      l.fullName,
      l.email,
      l.phone,
      l.preferredLocation || "",
      l.budgetOrValue || "",
      l.propertyType || "",
      l.bedrooms || "",
      l.timeline || "",
      l.listingId || "",
      l.listingAddress || l.propertyAddress || "",
      l.attribution.gclid || "",
      l.attribution.gbraid || "",
      l.attribution.wbraid || "",
      l.attribution.utm_source || "",
      l.attribution.utm_medium || "",
      l.attribution.utm_campaign || "",
      l.attribution.landing_page || "",
      l.conversionEvent,
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((r) => r.map(escapeCsvCell).join(",")),
    ].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="justin-idoine-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({ leads }, { headers: { "Cache-Control": "no-store" } });
}
