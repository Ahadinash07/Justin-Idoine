import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/security/auth";
import { verifySameOrigin } from "@/lib/security/csrf";
import { storageRepo } from "@/lib/storage/repository";
import { isAllowedIdxEmbedUrl } from "@/lib/idx/helpers";
import { CmsStore } from "@/lib/types/cms";

async function getMediaAssets() {
  const imagesDir = path.resolve(process.cwd(), "public/images");
  try {
    const files = await fs.readdir(imagesDir);
    const items = await Promise.all(
      files
        .filter((f) => f.endsWith(".webp"))
        .sort()
        .map(async (file) => {
          const stat = await fs.stat(path.join(imagesDir, file));
          return {
            name: file,
            url: `/images/${file}`,
            format: "webp",
            sizeBytes: stat.size,
            sizeKb: Number((stat.size / 1024).toFixed(1)),
            under150Kb: stat.size <= 150 * 1024,
          };
        })
    );
    return items;
  } catch {
    return [];
  }
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [cms, media] = await Promise.all([storageRepo.getCms(), getMediaAssets()]);
  return NextResponse.json({ cms, media }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifySameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: Partial<CmsStore>;
  try {
    body = (await request.json()) as Partial<CmsStore>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const current = await storageRepo.getCms();
  const now = new Date().toISOString();

  if (body.siteSettings?.idxConfig?.mode === "embed") {
    const url = body.siteSettings.idxConfig.embedSearchUrl;
    if (url && !isAllowedIdxEmbedUrl(url)) {
      return NextResponse.json(
        {
          error:
            "IDX Embed URL must be https:// on an approved IDX provider domain (idxbroker.com, showcaseidx.com, ihomefinder.com, or idxhome.com).",
        },
        { status: 400 }
      );
    }
  }

  const nextStore: CmsStore = {
    siteSettings: body.siteSettings
      ? { ...current.siteSettings, ...body.siteSettings, updatedAt: now }
      : current.siteSettings,
    homeContent: body.homeContent
      ? { ...current.homeContent, ...body.homeContent, updatedAt: now }
      : current.homeContent,
    neighborhoodGuides: Array.isArray(body.neighborhoodGuides)
      ? body.neighborhoodGuides
      : current.neighborhoodGuides,
    faqs: Array.isArray(body.faqs) ? body.faqs : current.faqs,
    testimonials: Array.isArray(body.testimonials)
      ? body.testimonials
      : current.testimonials,
  };

  const saved = await storageRepo.saveCms(nextStore);

  // Revalidate public routes so CMS edits publish immediately
  revalidatePath("/");
  revalidatePath("/buy");
  revalidatePath("/sell");
  revalidatePath("/properties");
  revalidatePath("/property-search");
  revalidatePath("/about-justin");
  revalidatePath("/join-justin-at-real");
  revalidatePath("/contact");

  return NextResponse.json({ cms: saved });
}
