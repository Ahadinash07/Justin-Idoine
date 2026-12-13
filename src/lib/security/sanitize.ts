import crypto from "node:crypto";

export function sanitizeText(value: unknown, maxLength = 1000): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeOptionalText(value: unknown, maxLength = 500): string | undefined {
  const cleaned = sanitizeText(value, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function hashIp(ip: string): string {
  const salt = process.env.AUTH_SECRET || "justin-idoine-ip-salt";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 16);
}

export function summarizeUserAgent(ua: string | null): string {
  if (!ua) return "Unknown";
  const clean = sanitizeText(ua, 200);
  if (/mobile|iphone|android/i.test(clean)) return `Mobile (${clean.slice(0, 60)})`;
  return `Desktop (${clean.slice(0, 60)})`;
}

/**
 * Prevents CSV formula injection (=, +, -, @, tab, CR) when exporting leads to Excel/Sheets.
 */
export function escapeCsvCell(value: unknown): string {
  const raw = value == null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function isSpamSubmission(params: {
  honeypot?: string;
  formStartedAt?: number;
}): { isSpam: boolean; reason?: string } {
  if (params.honeypot && params.honeypot.trim().length > 0) {
    return { isSpam: true, reason: "honeypot_triggered" };
  }
  if (typeof params.formStartedAt === "number" && params.formStartedAt > 0) {
    const elapsedMs = Date.now() - params.formStartedAt;
    if (elapsedMs < 1200) {
      return { isSpam: true, reason: "submitted_too_fast" };
    }
  }
  return { isSpam: false };
}
