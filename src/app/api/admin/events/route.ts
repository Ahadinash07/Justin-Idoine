import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/security/auth";
import { storageRepo } from "@/lib/storage/repository";
import { idxService } from "@/lib/idx/idx-service";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [events, alerts, leads] = await Promise.all([
    storageRepo.listEvents(),
    storageRepo.listAlerts(),
    storageRepo.listLeads(),
  ]);

  return NextResponse.json(
    {
      events,
      alerts,
      systemStatus: {
        idx: idxService.getStatus(),
        storage: storageRepo.getStorageInfo(),
        totalLeads: leads.length,
        totalEvents: events.length,
        totalAlerts: alerts.length,
        adsConfigured: Boolean(
          process.env.NEXT_PUBLIC_GTM_ID || process.env.NEXT_PUBLIC_GOOGLE_ADS_ID
        ),
        authConfigured: Boolean(process.env.AUTH_SECRET && (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH)),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
