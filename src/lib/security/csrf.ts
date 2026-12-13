import { NextRequest } from "next/server";

export function verifySameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin) {
    // Allow non-browser / same-origin fetch without Origin header if Referer matches or in dev
    const referer = request.headers.get("referer");
    if (!referer || !host) return true;
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
