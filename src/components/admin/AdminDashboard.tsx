"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  LogOut,
  MapPinned,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { CmsStore } from "@/lib/types/cms";
import { LeadRecord, PropertyAlertRecord, TrackingEventRecord } from "@/lib/types/crm";
import { IDXProviderStatus } from "@/lib/idx/types";
import { AdminCrmPanel } from "@/components/admin/AdminCrmPanel";
import { AdminCmsPanel, MediaAssetInfo } from "@/components/admin/AdminCmsPanel";
import { cn } from "@/lib/utils";

type AdminTab =
  | "crm_leads"
  | "tracking"
  | "cms_settings"
  | "cms_home"
  | "cms_guides"
  | "cms_faqs"
  | "cms_testimonials"
  | "cms_media"
  | "system";

interface AdminDashboardProps {
  adminEmail: string;
  initialLeads: LeadRecord[];
  initialEvents: TrackingEventRecord[];
  initialAlerts: PropertyAlertRecord[];
  initialCms: CmsStore;
  media: MediaAssetInfo[];
  systemStatus: {
    idx: IDXProviderStatus;
    storage: { provider: string; isProductionPersistent: boolean };
    adsConfigured: boolean;
    authConfigured: boolean;
  };
}

export function AdminDashboard({
  adminEmail,
  initialLeads,
  initialEvents,
  initialAlerts,
  initialCms,
  media,
  systemStatus,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("crm_leads");
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [cms, setCms] = useState<CmsStore>(initialCms);
  const [idxTestQuery, setIdxTestQuery] = useState("");
  const [idxTestResult, setIdxTestResult] = useState<{
    latencyMs: number;
    returnedCount: number;
    totalCount: number;
    status: IDXProviderStatus;
  } | null>(null);
  const [idxTesting, setIdxTesting] = useState(false);

  const metrics = useMemo(() => {
    const paidLeads = leads.filter(
      (l) =>
        l.attribution.gclid ||
        l.attribution.gbraid ||
        l.attribution.wbraid ||
        l.attribution.utm_source === "google"
    ).length;
    const showingRequests = leads.filter(
      (l) => l.category === "showing_request" || l.category === "property_inquiry"
    ).length;
    const valuations = leads.filter((l) => l.category === "valuation").length;

    const eventCounts: Record<string, number> = {};
    for (const ev of initialEvents) {
      eventCounts[ev.eventName] = (eventCounts[ev.eventName] || 0) + 1;
    }

    return {
      totalLeads: leads.length,
      paidLeads,
      showingRequests,
      valuations,
      eventCounts,
    };
  }, [leads, initialEvents]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navGroups: Array<{
    title: string;
    items: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }>;
  }> = [
    {
      title: "CRM & Attribution",
      items: [
        { id: "crm_leads", label: "Leads Pipeline", icon: Users, badge: leads.length },
        { id: "tracking", label: "Ads & Event Tracking", icon: BarChart3, badge: initialEvents.length },
      ],
    },
    {
      title: "Strapi Content Manager",
      items: [
        { id: "cms_home", label: "Homepage & Sections", icon: FileText },
        { id: "cms_settings", label: "Settings & Ads IDs", icon: Settings },
        { id: "cms_guides", label: "Neighborhood Guides", icon: MapPinned, badge: cms.neighborhoodGuides.length },
        { id: "cms_faqs", label: "Page FAQs", icon: HelpCircle, badge: cms.faqs.length },
        { id: "cms_testimonials", label: "Testimonials", icon: MessageSquareQuote, badge: cms.testimonials.length },
        { id: "cms_media", label: "Media Library (.webp)", icon: ImageIcon, badge: media.length },
      ],
    },
    {
      title: "Infrastructure",
      items: [{ id: "system", label: "IDX & Security Health", icon: Activity }],
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F6F6F9]">
      {/* Strapi-Inspired Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#111827] text-white lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#4945FF] text-white font-bold">
              <FolderKanban className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight">Justin Idoine</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#D6B77A]">
                CMS + Lead CRM
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-6 px-3 py-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">
                {group.title}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-sm px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "bg-[#4945FF] text-white"
                            : "text-white/75 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </span>
                        {typeof item.badge === "number" ? (
                          <span className="rounded-sm bg-white/15 px-1.5 py-0.5 text-[10px]">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs space-y-2">
          <p className="truncate text-white/65">{adminEmail}</p>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[#D6B77A] hover:underline"
            >
              View Site <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-white/70 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (also mobile switcher) */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111827]/10 bg-white px-4 py-3.5 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4945FF]">
              Admin Workspace · {storageLabel(systemStatus.storage.provider)}
            </p>
            <h1 className="text-lg font-bold text-[#111827]">
              Justin Idoine Real Estate Console
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Mobile section selector"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as AdminTab)}
              className="h-9 rounded-sm border border-[#111827]/15 bg-[#F7F7F5] px-2.5 text-xs font-medium lg:hidden"
            >
              <option value="crm_leads">CRM Leads Pipeline</option>
              <option value="tracking">Ads &amp; Event Tracking</option>
              <option value="cms_home">CMS: Homepage</option>
              <option value="cms_settings">CMS: Settings &amp; Ads</option>
              <option value="cms_guides">CMS: Guides</option>
              <option value="cms_faqs">CMS: FAQs</option>
              <option value="cms_testimonials">CMS: Testimonials</option>
              <option value="cms_media">Media Library</option>
              <option value="system">System Health</option>
            </select>
            <Link
              href="/"
              className="rounded-sm border border-[#111827]/15 px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F7F7F5]"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-sm bg-[#111827] px-3 py-1.5 text-xs font-medium text-white lg:hidden cursor-pointer"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-8 space-y-6">
          {/* KPI Summary Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Total CRM Leads" value={metrics.totalLeads} hint="All captured inquiries" />
            <KpiCard label="Google Ads Attributed" value={metrics.paidLeads} hint="GCLID / GBRAID / WBRAID" />
            <KpiCard label="Showing Inquiries" value={metrics.showingRequests} hint="Listing-linked leads" />
            <KpiCard label="Valuation Requests" value={metrics.valuations} hint="Seller pipeline" />
          </div>

          {activeTab === "crm_leads" ? (
            <AdminCrmPanel leads={leads} onLeadsChange={setLeads} />
          ) : null}

          {activeTab === "tracking" ? (
            <div className="space-y-6">
              <div className="rounded-sm border border-[#111827]/10 bg-white p-6">
                <h2 className="text-xl font-bold text-[#111827]">
                  Conversion Events Breakdown
                </h2>
                <p className="mt-1 text-xs text-[#242424]/65">
                  Events are recorded server-side and pushed to Google Tag Manager / GA4 only after backend confirmation.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    "buyer_form_submit",
                    "seller_form_submit",
                    "valuation_form_submit",
                    "property_inquiry_submit",
                    "showing_request_submit",
                    "phone_click",
                    "email_click",
                    "recruitment_click",
                  ].map((evt) => (
                    <div
                      key={evt}
                      className="rounded-sm border border-[#111827]/10 bg-[#F7F7F5] p-3.5"
                    >
                      <p className="font-mono text-[11px] font-semibold text-[#111827]">{evt}</p>
                      <p className="mt-1 text-2xl font-bold text-[#4945FF]">
                        {metrics.eventCounts[evt] || 0}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-sm border border-[#111827]/10 bg-white p-6">
                  <h3 className="text-base font-bold text-[#111827]">
                    Recent Tracking Log ({initialEvents.length})
                  </h3>
                  <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-[#111827]/10 text-xs">
                    {initialEvents.length === 0 ? (
                      <p className="py-6 text-[#242424]/60">No events logged yet.</p>
                    ) : (
                      initialEvents.slice(0, 40).map((ev) => (
                        <div key={ev.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-mono font-semibold text-[#111827]">{ev.eventName}</p>
                            <p className="text-[#242424]/65">
                              {ev.category} {ev.gclid ? `· gclid:${ev.gclid.slice(0, 12)}...` : ""}
                            </p>
                          </div>
                          <span className="text-[10px] text-[#242424]/55">
                            {new Date(ev.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-sm border border-[#111827]/10 bg-white p-6">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#D6B77A]" />
                    <h3 className="text-base font-bold text-[#111827]">
                      Property Email Alerts ({initialAlerts.length})
                    </h3>
                  </div>
                  <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-[#111827]/10 text-xs">
                    {initialAlerts.length === 0 ? (
                      <p className="py-6 text-[#242424]/60">No property alert subscriptions yet.</p>
                    ) : (
                      initialAlerts.map((al) => (
                        <div key={al.id} className="py-2.5">
                          <p className="font-semibold text-[#111827]">{al.email}</p>
                          <p className="text-[#242424]/70">
                            Area: {al.location || "Any"} · Max:{" "}
                            {al.maxPrice ? `$${al.maxPrice.toLocaleString()}` : "Any"} ·{" "}
                            {al.frequency}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab.startsWith("cms_") ? (
            <AdminCmsPanel
              section={activeTab as Parameters<typeof AdminCmsPanel>[0]["section"]}
              cms={cms}
              media={media}
              onCmsSaved={setCms}
            />
          ) : null}

          {activeTab === "system" ? (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-sm border border-[#111827]/10 bg-white p-6 space-y-3 text-sm">
                <div className="flex items-center gap-2 font-bold text-[#111827]">
                  <Database className="h-4 w-4 text-[#4945FF]" />
                  IDX Provider &amp; Storage Status
                </div>
                <p className="text-xs text-[#242424]/75">
                  <strong>Active IDX Provider:</strong> {systemStatus.idx.statusLabel}
                </p>
                <p className="text-xs text-[#242424]/75">
                  <strong>Live MLS Feed:</strong>{" "}
                  {systemStatus.idx.isLiveMlsConnected ? "Connected" : "Demo Preview Mode"}
                </p>
                <p className="text-xs text-[#242424]/75">
                  <strong>Storage Backend:</strong>{" "}
                  {systemStatus.storage.provider.toUpperCase()} (
                  {systemStatus.storage.isProductionPersistent
                    ? "Persistent"
                    : "Ephemeral /tmp fallback — connect Supabase for Vercel production"}
                  )
                </p>
                <div className="pt-2 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      placeholder="Optional test query (city, ZIP, MLS #)"
                      value={idxTestQuery}
                      onChange={(e) => setIdxTestQuery(e.target.value)}
                      className="h-9 flex-1 min-w-[200px] rounded-sm border border-[#111827]/15 px-3 text-xs"
                    />
                    <button
                      type="button"
                      disabled={idxTesting}
                      onClick={async () => {
                        setIdxTesting(true);
                        try {
                          const res = await fetch("/api/admin/idx/test", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ query: idxTestQuery }),
                          });
                          if (res.ok) {
                            const json = await res.json();
                            setIdxTestResult(json);
                          }
                        } finally {
                          setIdxTesting(false);
                        }
                      }}
                      className="rounded-sm bg-[#111827] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e293b] disabled:opacity-50 cursor-pointer"
                    >
                      {idxTesting ? "Testing IDX Feed..." : "Test IDX Feed Now"}
                    </button>
                  </div>
                  {idxTestResult ? (
                    <div className="mt-3 rounded-sm border border-[#111827]/10 bg-[#F7F7F5] p-3 text-xs space-y-1">
                      <p><strong>Provider:</strong> {idxTestResult.status.statusLabel}</p>
                      <p><strong>Notice:</strong> {idxTestResult.status.notice}</p>
                      <p><strong>Listings Returned:</strong> {idxTestResult.returnedCount} of {idxTestResult.totalCount} ({idxTestResult.latencyMs} ms)</p>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="rounded-sm border border-[#111827]/10 bg-white p-6 space-y-3 text-sm">
                <div className="flex items-center gap-2 font-bold text-[#111827]">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Security &amp; Ads Readiness
                </div>
                <p className="text-xs text-[#242424]/75">
                  <strong>Admin Env Auth:</strong>{" "}
                  {systemStatus.authConfigured
                    ? "Configured via environment variables"
                    : "Using local dev fallback — set AUTH_SECRET and ADMIN_PASSWORD in production"}
                </p>
                <p className="text-xs text-[#242424]/75">
                  <strong>GTM / Google Ads IDs:</strong>{" "}
                  {systemStatus.adsConfigured || cms.siteSettings.gtmId || cms.siteSettings.googleAdsId
                    ? "Configured"
                    : "Pending GTM / Google Ads container IDs in CMS Settings or .env"}
                </p>
                <p className="text-xs text-[#242424]/75">
                  <strong>WebP Assets (&lt;150KB):</strong>{" "}
                  {media.every((m) => m.under150Kb)
                    ? `All ${media.length} assets verified under 150KB`
                    : "Check Media Library sizes"}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function storageLabel(provider: string) {
  return provider === "supabase" ? "Supabase Postgres" : "JSON Local Store";
}

function KpiCard({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-sm border border-[#111827]/10 bg-white p-5 shadow-xs">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#242424]/55">{label}</p>
      <p className="mt-2 font-editorial text-4xl font-bold text-[#111827]">{value}</p>
      <p className="mt-1 text-[11px] text-[#242424]/60">{hint}</p>
    </div>
  );
}
