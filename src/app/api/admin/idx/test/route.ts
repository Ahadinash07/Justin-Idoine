import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/security/auth";
import { idxService } from "@/lib/idx/idx-service";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let query: string | undefined;
  try {
    const body = (await request.json()) as { query?: string };
    query = body.query?.trim() || undefined;
  } catch {
    query = undefined;
  }

  const start = Date.now();
  const result = await idxService.search({ query, limit: 6, page: 1 });
  const latencyMs = Date.now() - start;

  return NextResponse.json({
    ok: true,
    latencyMs,
    status: result.status,
    returnedCount: result.properties.length,
    totalCount: result.total,
    sampleIds: result.properties.map((p) => p.listingId),
  });
}
