import { NextRequest, NextResponse } from "next/server";
import { getClearSessionCookieConfig } from "@/lib/security/auth";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getClearSessionCookieConfig());
  return res;
}
