import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/security/auth";
import { storageRepo } from "@/lib/storage/repository";
import { idxService } from "@/lib/idx/idx-service";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin CMS & CRM Portal",
  robots: { index: false, follow: false },
};

async function getMediaAssets() {
  const imagesDir = path.resolve(process.cwd(), "public/images");
  try {
    const files = await fs.readdir(imagesDir);
    return Promise.all(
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
  } catch {
    return [];
  }
}

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [leads, events, alerts, cms, media] = await Promise.all([
    storageRepo.listLeads(),
    storageRepo.listEvents(),
    storageRepo.listAlerts(),
    storageRepo.getCms(),
    getMediaAssets(),
  ]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialLeads={leads}
      initialEvents={events}
      initialAlerts={alerts}
      initialCms={cms}
      media={media}
      systemStatus={{
        idx: idxService.getStatus(),
        storage: storageRepo.getStorageInfo(),
        adsConfigured: Boolean(
          process.env.NEXT_PUBLIC_GTM_ID || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID
        ),
        authConfigured: Boolean(
          process.env.AUTH_SECRET &&
            (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH)
        ),
      }}
    />
  );
}
