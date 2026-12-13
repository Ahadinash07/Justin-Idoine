import { NextRequest, NextResponse } from "next/server";
import { idxService } from "@/lib/idx/idx-service";
import { IDXSortOption } from "@/lib/idx/types";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const VALID_SORTS: IDXSortOption[] = [
  "newest",
  "price_desc",
  "price_asc",
  "sqft_desc",
  "beds_desc",
];

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`idx-search:${ip}`, 90, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many search requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const sp = request.nextUrl.searchParams;
  const num = (key: string) => {
    const val = sp.get(key);
    if (!val) return undefined;
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const boundsParam = sp.get("bounds");
  let bounds:
    | { north: number; south: number; east: number; west: number }
    | undefined;
  if (boundsParam) {
    const parts = boundsParam.split(",").map(Number);
    if (parts.length === 4 && parts.every(Number.isFinite)) {
      bounds = { north: parts[0], south: parts[1], east: parts[2], west: parts[3] };
    }
  }

  const rawSort = sp.get("sort") as IDXSortOption | null;
  const sort = rawSort && VALID_SORTS.includes(rawSort) ? rawSort : "newest";

  const result = await idxService.search({
    query: sp.get("query") || undefined,
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    bedrooms: num("bedrooms"),
    bathrooms: num("bathrooms"),
    minSqft: num("minSqft"),
    propertyType: sp.get("propertyType") || undefined,
    status: sp.get("status") || undefined,
    feature: sp.get("feature") || undefined,
    sort,
    bounds,
    page: num("page") || 1,
    limit: num("limit") || 12,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
