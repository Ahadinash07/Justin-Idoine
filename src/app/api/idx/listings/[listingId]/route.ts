import { NextRequest, NextResponse } from "next/server";
import { idxService } from "@/lib/idx/idx-service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ listingId: string }> }
) {
  const { listingId } = await context.params;
  const data = await idxService.getListing(listingId);
  if (!data.property) {
    return NextResponse.json({ error: "Listing not found", status: data.status }, { status: 404 });
  }
  return NextResponse.json(data);
}
