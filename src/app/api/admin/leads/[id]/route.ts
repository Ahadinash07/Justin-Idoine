import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/security/auth";
import { verifySameOrigin } from "@/lib/security/csrf";
import { leadUpdateSchema } from "@/lib/validation/schemas";
import { sanitizeText } from "@/lib/security/sanitize";
import { storageRepo } from "@/lib/storage/repository";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifySameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead update payload" }, { status: 400 });
  }

  const updated = await storageRepo.updateLead(id, {
    status: parsed.data.status,
    note: parsed.data.noteText
      ? {
          id: crypto.randomUUID().slice(0, 8),
          createdAt: new Date().toISOString(),
          author: session.email,
          text: sanitizeText(parsed.data.noteText, 1500),
        }
      : undefined,
  });

  if (!updated) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ lead: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifySameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const deleted = await storageRepo.deleteLead(id);
  if (!deleted) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
