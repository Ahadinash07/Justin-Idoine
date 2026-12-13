import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { storageRepo } from "@/lib/storage/repository";
import { sanitizeText } from "@/lib/security/sanitize";
import { verifySameOrigin } from "@/lib/security/csrf";

const VISITOR_COOKIE = "ji_visitor_id";

export async function GET() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(VISITOR_COOKIE)?.value;
  if (!sessionId) {
    return NextResponse.json({ items: [] });
  }
  const items = await storageRepo.listSaved(sessionId);
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const listingId = sanitizeText(body.listingId, 100);
  const address = sanitizeText(body.address, 250);
  const priceFormatted = sanitizeText(body.priceFormatted, 60);
  const imageUrl = sanitizeText(body.imageUrl, 300);

  if (!listingId) {
    return NextResponse.json({ error: "listingId is required." }, { status: 400 });
  }

  const cookieStore = await cookies();
  let sessionId = cookieStore.get(VISITOR_COOKIE)?.value;
  let isNewSession = false;
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    isNewSession = true;
  }

  const result = await storageRepo.toggleSaved({
    id: crypto.randomUUID(),
    sessionId,
    listingId,
    address,
    priceFormatted,
    imageUrl,
    savedAt: new Date().toISOString(),
  });

  const response = NextResponse.json(result);
  if (isNewSession) {
    response.cookies.set({
      name: VISITOR_COOKIE,
      value: sessionId,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
  }
  return response;
}
