import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/security/auth";
import { verifySameOrigin } from "@/lib/security/csrf";
import { storageRepo } from "@/lib/storage/repository";
import { escapeCsvCell, sanitizeOptionalText, sanitizeText } from "@/lib/security/sanitize";
import { leadCategorySchema } from "@/lib/validation/schemas";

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

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifySameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const catParsed = leadCategorySchema.safeParse(body.category || "consultation");
  const category = catParsed.success ? catParsed.data : "consultation";
  const fullName = sanitizeText(body.fullName, 120);
  const email = sanitizeText(body.email, 180).toLowerCase();
  const phone = sanitizeText(body.phone, 30);

  if (!fullName || !email || !phone) {
    return NextResponse.json(
      { error: "Full name, email, and phone are required." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const lead = await storageRepo.createLead({
    id: `LD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    createdAt: now,
    updatedAt: now,
    category,
    status: "new",
    intentLabel: sanitizeText(body.intentLabel || "Manual CRM Entry", 120),
    fullName,
    email,
    phone,
    preferredLocation: sanitizeOptionalText(body.preferredLocation, 180),
    budgetOrValue: sanitizeOptionalText(body.budgetOrValue, 120),
    message: sanitizeOptionalText(body.message, 1500),
    consentAccepted: true,
    consentTimestamp: now,
    attribution: {
      utm_source: sanitizeOptionalText(body.utm_source, 100) || "admin_manual",
    },
    conversionEvent: "buyer_form_submit",
    conversionTracked: false,
    ipHash: "admin",
    userAgentSummary: `Created by ${session.email}`,
    notes: [],
  });

  return NextResponse.json({ lead }, { status: 201 });
}
