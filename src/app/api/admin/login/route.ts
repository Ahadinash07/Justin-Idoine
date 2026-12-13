import { NextRequest, NextResponse } from "next/server";
import { adminLoginSchema } from "@/lib/validation/schemas";
import {
  getAdminCredentials,
  getSessionCookieConfig,
  signSessionToken,
  verifyPassword,
} from "@/lib/security/auth";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`admin-login:${ip}`, 6, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid email and password are required." }, { status: 400 });
  }

  const creds = getAdminCredentials();
  if (!creds.password && !creds.passwordHash) {
    return NextResponse.json(
      { error: "Admin credentials are not configured in server environment variables." },
      { status: 500 }
    );
  }

  const emailMatches = parsed.data.email.trim().toLowerCase() === creds.email;
  const passwordMatches = verifyPassword(
    parsed.data.password,
    creds.password,
    creds.passwordHash
  );

  if (!emailMatches || !passwordMatches) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = signSessionToken(creds.email);
  const response = NextResponse.json({ ok: true, email: creds.email });
  response.cookies.set(getSessionCookieConfig(token));
  return response;
}
