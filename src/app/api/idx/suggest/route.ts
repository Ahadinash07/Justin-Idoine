import { NextRequest, NextResponse } from "next/server";
import { idxService } from "@/lib/idx/idx-service";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`idx-suggest:${ip}`, 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ suggestions: [] }, { status: 429 });
  }

  const q = (request.nextUrl.searchParams.get("q") || "").slice(0, 120);
  const suggestions = await idxService.suggest(q);
  return NextResponse.json(
    { suggestions },
    { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } }
  );
}
