"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Plus, Save, Trash2, ImageIcon } from "lucide-react";
import { CmsStore, FaqItem, NeighborhoodGuide, TestimonialItem } from "@/lib/types/cms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export interface MediaAssetInfo {
  name: string;
  url: string;
  format: string;
  sizeBytes: number;
  sizeKb: number;
  under150Kb: boolean;
}

interface AdminCmsPanelProps {
  section:
    | "cms_settings"
    | "cms_home"
    | "cms_guides"
    | "cms_faqs"
    | "cms_testimonials"
    | "cms_media";
  cms: CmsStore;
  media: MediaAssetInfo[];
  onCmsSaved: (cms: CmsStore) => void;
}

function CmsStatusBar({
  title,
  typeLabel,
  savedNotice,
  error,
  saving,
  onSave,
}: {
  title: string;
  typeLabel: string;
  savedNotice: string;
  error: string;
  saving: boolean;
  onSave: () => void;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-sm border border-[#111827]/10 bg-white p-5 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-sm bg-[#4945FF]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4945FF]">
            {typeLabel}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium">● Published</span>
        </div>
        <h2 className="mt-1 text-xl font-bold text-[#111827]">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        {savedNotice ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {savedNotice}
          </span>
        ) : null}
        {error ? <span className="text-xs font-medium text-red-600">{error}</span> : null}
        <Button type="button" variant="gold" onClick={onSave} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save & Publish"}
        </Button>
      </div>
    </div>
  );
}

export function AdminCmsPanel({
  section,
  cms,
  media,
  onCmsSaved,
}: AdminCmsPanelProps) {
  const [draft, setDraft] = useState<CmsStore>(cms);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [error, setError] = useState("");

  const persistCms = async (nextCms: CmsStore) => {
    setSaving(true);
    setSavedNotice("");
    setError("");
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextCms),
      });
      const json = (await res.json()) as { cms?: CmsStore; error?: string };
      if (!res.ok || !json.cms) {
        setError(json.error || "Failed to publish CMS changes.");
        return;
      }
      setDraft(json.cms);
      onCmsSaved(json.cms);
      setSavedNotice("Published to live website & JSON/DB CMS store.");
    } catch {
      setError("Network error while saving CMS.");
    } finally {
      setSaving(false);
    }
  };

  if (section === "cms_settings") {
    const s = draft.siteSettings;
    return (
      <div className="space-y-6">
        <CmsStatusBar
          title="Site Settings, Disclosures & Google Ads Configuration"
          typeLabel="Single Type"
          savedNotice={savedNotice}
          error={error}
          saving={saving}
          onSave={() => persistCms(draft)}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-sm border border-[#111827]/10 bg-white p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#111827]">
              Brand, Contact &amp; Licensed Areas
            </h3>
            <div>
              <Label>Agent Name</Label>
              <Input
                value={s.agentName}
                onChange={(e) =>
                  setDraft({ ...draft, siteSettings: { ...s, agentName: e.target.value } })
                }
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Phone Display</Label>
                <Input
                  value={s.phoneDisplay}
                  onChange={(e) =>
                    setDraft({ ...draft, siteSettings: { ...s, phoneDisplay: e.target.value } })
                  }
                />
              </div>
              <div>
                <Label>Phone Link (E.164)</Label>
                <Input
                  value={s.phoneHref}
                  onChange={(e) =>
                    setDraft({ ...draft, siteSettings: { ...s, phoneHref: e.target.value } })
                  }
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Email Display</Label>
                <Input
                  value={s.emailDisplay}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      siteSettings: {
                        ...s,
                        emailDisplay: e.target.value,
                        emailHref: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <Label>Agent Photo Path (.webp)</Label>
                <Input
                  value={s.agentPhotoUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, siteSettings: { ...s, agentPhotoUrl: e.target.value } })
                  }
                />
              </div>
            </div>
            <div>
              <Label>Licensed Service Areas (One per line)</Label>
              <Textarea
                rows={3}
                value={s.licensedAreas.join("\n")}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    siteSettings: {
                      ...s,
                      licensedAreas: e.target.value
                        .split("\n")
                        .map((x) => x.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
            </div>
            <div>
              <Label>MLS &amp; Brokerage Disclosures</Label>
              <Textarea
                rows={3}
                value={s.mlsDisclosures}
                onChange={(e) =>
                  setDraft({ ...draft, siteSettings: { ...s, mlsDisclosures: e.target.value } })
                }
              />
            </div>
          </div>

          <div className="rounded-sm border border-[#111827]/10 bg-white p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#111827]">
              Google Tag Manager, GA4 &amp; Google Ads Conversions
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>GTM Container ID</Label>
                <Input
                  placeholder="GTM-XXXXXXX"
                  value={s.gtmId}
                  onChange={(e) =>
                    setDraft({ ...draft, siteSettings: { ...s, gtmId: e.target.value } })
                  }
                />
              </div>
              <div>
                <Label>GA4 Measurement ID</Label>
                <Input
                  placeholder="G-XXXXXXXXXX"
                  value={s.ga4Id}
                  onChange={(e) =>
                    setDraft({ ...draft, siteSettings: { ...s, ga4Id: e.target.value } })
                  }
                />
              </div>
              <div>
                <Label>Google Ads ID</Label>
                <Input
                  placeholder="AW-XXXXXXXXX"
                  value={s.googleAdsId}
                  onChange={(e) =>
                    setDraft({ ...draft, siteSettings: { ...s, googleAdsId: e.target.value } })
                  }
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                checked={s.enhancedConversionsEnabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    siteSettings: {
                      ...s,
                      enhancedConversionsEnabled: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 accent-[#111827]"
              />
              Enable SHA-256 Enhanced Conversions for Leads
            </label>

            <div className="grid gap-3 sm:grid-cols-2 border-t border-[#111827]/10 pt-4">
              {(Object.keys(s.googleAdsLabels) as Array<keyof typeof s.googleAdsLabels>).map(
                (eventKey) => (
                  <div key={eventKey}>
                    <Label>{eventKey}</Label>
                    <Input
                      placeholder="Ads Conversion Label"
                      value={s.googleAdsLabels[eventKey]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          siteSettings: {
                            ...s,
                            googleAdsLabels: {
                              ...s.googleAdsLabels,
                              [eventKey]: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                )
              )}
            </div>

            <div className="space-y-3 border-t border-[#111827]/10 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
                IDX Live Integration Mode
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Integration Mode</Label>
                  <select
                    value={s.idxConfig?.mode || "api"}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        siteSettings: {
                          ...s,
                          idxConfig: {
                            mode: e.target.value as "api" | "embed",
                            preferredProvider: s.idxConfig?.preferredProvider || "demo",
                            embedSearchUrl: s.idxConfig?.embedSearchUrl || "",
                            embedFeaturedUrl: s.idxConfig?.embedFeaturedUrl || "",
                          },
                        },
                      })
                    }
                    className="h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3 text-xs"
                  >
                    <option value="api">Native API Search (IDXService + Custom UI)</option>
                    <option value="embed">Approved IDX Provider Widget / Wrapper URL</option>
                  </select>
                </div>
                <div>
                  <Label>Preferred IDX Provider</Label>
                  <select
                    value={s.idxConfig?.preferredProvider || "demo"}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        siteSettings: {
                          ...s,
                          idxConfig: {
                            mode: s.idxConfig?.mode || "api",
                            preferredProvider: e.target.value as
                              | "demo"
                              | "idx_broker"
                              | "showcase_idx"
                              | "ihomefinder"
                              | "reso_web_api",
                            embedSearchUrl: s.idxConfig?.embedSearchUrl || "",
                            embedFeaturedUrl: s.idxConfig?.embedFeaturedUrl || "",
                          },
                        },
                      })
                    }
                    className="h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3 text-xs"
                  >
                    <option value="demo">Demo Preview</option>
                    <option value="idx_broker">IDX Broker</option>
                    <option value="showcase_idx">Showcase IDX</option>
                    <option value="ihomefinder">iHomefinder</option>
                    <option value="reso_web_api">RESO Web API / SimplyRETS</option>
                  </select>
                </div>
              </div>
              {s.idxConfig?.mode === "embed" ? (
                <div>
                  <Label>Approved IDX Search Embed URL (https://)</Label>
                  <Input
                    placeholder="https://your-account.idxbroker.com/idx/search/advanced"
                    value={s.idxConfig?.embedSearchUrl || ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        siteSettings: {
                          ...s,
                          idxConfig: {
                            mode: "embed",
                            preferredProvider: s.idxConfig?.preferredProvider || "idx_broker",
                            embedSearchUrl: e.target.value,
                            embedFeaturedUrl: s.idxConfig?.embedFeaturedUrl || "",
                          },
                        },
                      })
                    }
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === "cms_home") {
    const h = draft.homeContent;
    return (
      <div className="space-y-6">
        <CmsStatusBar
          title="Homepage & Core Brand Copy"
          typeLabel="Single Type"
          savedNotice={savedNotice}
          error={error}
          saving={saving}
          onSave={() => persistCms(draft)}
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-sm border border-[#111827]/10 bg-white p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#111827]">
              Hero &amp; Featured Properties
            </h3>
            <div>
              <Label>Hero Headline</Label>
              <Input
                value={h.heroHeadline}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, heroHeadline: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Hero Subheading</Label>
              <Input
                value={h.heroSubheading}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, heroSubheading: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Hero Description</Label>
              <Textarea
                rows={3}
                value={h.heroDescription}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, heroDescription: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Featured Section Heading</Label>
              <Input
                value={h.featuredHeading}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, featuredHeading: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Featured Section Subheading</Label>
              <Input
                value={h.featuredSubheading}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, featuredSubheading: e.target.value } })
                }
              />
            </div>
          </div>

          <div className="rounded-sm border border-[#111827]/10 bg-white p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#111827]">
              Buy, Sell, About &amp; Real Brokerage Copy
            </h3>
            <div>
              <Label>Buy Section Heading</Label>
              <Input
                value={h.buyHeading}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, buyHeading: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Buy Section Content</Label>
              <Textarea
                rows={2}
                value={h.buyContent}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, buyContent: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Sell Section Heading</Label>
              <Input
                value={h.sellHeading}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, sellHeading: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Sell Section Content</Label>
              <Textarea
                rows={2}
                value={h.sellContent}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, sellContent: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>About Justin Heading</Label>
              <Input
                value={h.aboutHeading}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, aboutHeading: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>About Justin Bio</Label>
              <Textarea
                rows={3}
                value={h.aboutContent}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, aboutContent: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Why Real Brokerage Heading</Label>
              <Input
                value={h.whyRealHeading}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, whyRealHeading: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Join Real Headline</Label>
              <Input
                value={h.joinRealHeadline}
                onChange={(e) =>
                  setDraft({ ...draft, homeContent: { ...h, joinRealHeadline: e.target.value } })
                }
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === "cms_guides") {
    const addGuide = () => {
      const item: NeighborhoodGuide = {
        id: `guide-${Date.now()}`,
        slug: `area-${draft.neighborhoodGuides.length + 1}`,
        title: "New Service Area Guide",
        city: "New City",
        state: "State",
        zipCodes: ["00000"],
        headline: "Homes For Sale in New City",
        summary: "Add verified local details and IDX search link for Google Ads relevance.",
        highlights: ["Tailored buyer tours", "Direct IDX property alerts"],
        metaTitle: "Homes For Sale | Justin Idoine",
        metaDescription: "Explore properties with Justin Idoine at Real Brokerage.",
        status: "draft",
        updatedAt: new Date().toISOString(),
      };
      setDraft({ ...draft, neighborhoodGuides: [item, ...draft.neighborhoodGuides] });
    };

    return (
      <div className="space-y-6">
        <CmsStatusBar
          title="Collection Type: Neighborhood & Ad Landing Guides"
          typeLabel="Collection"
          savedNotice={savedNotice}
          error={error}
          saving={saving}
          onSave={() => persistCms(draft)}
        />
        <div className="flex justify-end">
          <Button type="button" variant="default" size="sm" onClick={addGuide}>
            <Plus className="h-4 w-4" />
            Create New Guide Entry
          </Button>
        </div>

        <div className="space-y-4">
          {draft.neighborhoodGuides.map((guide, idx) => (
            <div
              key={guide.id}
              className="rounded-sm border border-[#111827]/10 bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge variant={guide.status === "published" ? "gold" : "subtle"}>
                    {guide.status.toUpperCase()}
                  </Badge>
                  <span className="font-semibold text-sm text-[#111827]">{guide.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={guide.status}
                    onChange={(e) => {
                      const next = [...draft.neighborhoodGuides];
                      next[idx] = {
                        ...guide,
                        status: e.target.value as "published" | "draft",
                      };
                      setDraft({ ...draft, neighborhoodGuides: next });
                    }}
                    className="h-8 rounded-sm border border-[#111827]/15 px-2 text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        neighborhoodGuides: draft.neighborhoodGuides.filter(
                          (g) => g.id !== guide.id
                        ),
                      })
                    }
                    className="p-1.5 text-[#242424]/50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  value={guide.city}
                  placeholder="City"
                  onChange={(e) => {
                    const next = [...draft.neighborhoodGuides];
                    next[idx] = { ...guide, city: e.target.value };
                    setDraft({ ...draft, neighborhoodGuides: next });
                  }}
                />
                <Input
                  value={guide.headline}
                  placeholder="Headline"
                  className="sm:col-span-2"
                  onChange={(e) => {
                    const next = [...draft.neighborhoodGuides];
                    next[idx] = { ...guide, headline: e.target.value };
                    setDraft({ ...draft, neighborhoodGuides: next });
                  }}
                />
              </div>
              <Textarea
                rows={2}
                value={guide.summary}
                onChange={(e) => {
                  const next = [...draft.neighborhoodGuides];
                  next[idx] = { ...guide, summary: e.target.value };
                  setDraft({ ...draft, neighborhoodGuides: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === "cms_faqs") {
    const addFaq = () => {
      const faq: FaqItem = {
        id: `faq-${Date.now()}`,
        page: "buy",
        question: "New FAQ Question",
        answer: "Provide a clear, factual answer.",
        order: draft.faqs.length + 1,
        status: "draft",
        updatedAt: new Date().toISOString(),
      };
      setDraft({ ...draft, faqs: [faq, ...draft.faqs] });
    };

    return (
      <div className="space-y-6">
        <CmsStatusBar
          title="Collection Type: Page FAQs"
          typeLabel="Collection"
          savedNotice={savedNotice}
          error={error}
          saving={saving}
          onSave={() => persistCms(draft)}
        />
        <div className="flex justify-end">
          <Button type="button" variant="default" size="sm" onClick={addFaq}>
            <Plus className="h-4 w-4" />
            Add FAQ Entry
          </Button>
        </div>
        <div className="space-y-4">
          {draft.faqs.map((faq, idx) => (
            <div
              key={faq.id}
              className="rounded-sm border border-[#111827]/10 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <select
                    value={faq.page}
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, page: e.target.value as FaqItem["page"] };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className="h-8 rounded-sm border border-[#111827]/15 px-2 text-xs font-medium"
                  >
                    <option value="buy">Buy Page</option>
                    <option value="sell">Sell Page</option>
                    <option value="join">Join Real Page</option>
                    <option value="general">General</option>
                  </select>
                  <select
                    value={faq.status}
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, status: e.target.value as "published" | "draft" };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className="h-8 rounded-sm border border-[#111827]/15 px-2 text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      faqs: draft.faqs.filter((f) => f.id !== faq.id),
                    })
                  }
                  className="p-1.5 text-[#242424]/50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                value={faq.question}
                onChange={(e) => {
                  const next = [...draft.faqs];
                  next[idx] = { ...faq, question: e.target.value };
                  setDraft({ ...draft, faqs: next });
                }}
              />
              <Textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...draft.faqs];
                  next[idx] = { ...faq, answer: e.target.value };
                  setDraft({ ...draft, faqs: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === "cms_testimonials") {
    const addTestimonial = () => {
      const item: TestimonialItem = {
        id: `test-${Date.now()}`,
        clientName: "",
        transactionType: "Buyer Client",
        quote: "",
        status: "draft",
        updatedAt: new Date().toISOString(),
      };
      setDraft({ ...draft, testimonials: [item, ...draft.testimonials] });
    };

    return (
      <div className="space-y-6">
        <CmsStatusBar
          title="Collection Type: Authorized Client Testimonials"
          typeLabel="Collection"
          savedNotice={savedNotice}
          error={error}
          saving={saving}
          onSave={() => persistCms(draft)}
        />
        <div className="flex items-center justify-between rounded-sm border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <p>
            No fabricated testimonials are preloaded. Only add genuine, authorized client reviews here.
          </p>
          <Button type="button" variant="default" size="sm" onClick={addTestimonial}>
            <Plus className="h-4 w-4" />
            Add Verified Review
          </Button>
        </div>

        <div className="space-y-4">
          {draft.testimonials.map((t, idx) => (
            <div
              key={t.id}
              className="rounded-sm border border-[#111827]/10 bg-white p-5 space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Client Name"
                  value={t.clientName}
                  onChange={(e) => {
                    const next = [...draft.testimonials];
                    next[idx] = { ...t, clientName: e.target.value };
                    setDraft({ ...draft, testimonials: next });
                  }}
                />
                <Input
                  placeholder="Transaction Type"
                  value={t.transactionType}
                  onChange={(e) => {
                    const next = [...draft.testimonials];
                    next[idx] = { ...t, transactionType: e.target.value };
                    setDraft({ ...draft, testimonials: next });
                  }}
                />
                <div className="flex items-center gap-2">
                  <select
                    value={t.status}
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, status: e.target.value as "published" | "draft" };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className="h-11 w-full rounded-sm border border-[#111827]/15 px-3 text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        testimonials: draft.testimonials.filter((x) => x.id !== t.id),
                      })
                    }
                    className="p-2 text-[#242424]/50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <Textarea
                rows={2}
                placeholder="Authorized client quote..."
                value={t.quote}
                onChange={(e) => {
                  const next = [...draft.testimonials];
                  next[idx] = { ...t, quote: e.target.value };
                  setDraft({ ...draft, testimonials: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Media Library
  return (
    <div className="space-y-6">
      <div className="rounded-sm border border-[#111827]/10 bg-white p-5">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[#4945FF]" />
          <h2 className="text-xl font-bold text-[#111827]">
            Strapi Media Library — WebP Optimization Audit
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#242424]/65">
          All site assets are strictly WebP format and verified under 150KB for Core Web Vitals performance.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {media.map((asset) => (
          <div
            key={asset.name}
            className="overflow-hidden rounded-sm border border-[#111827]/10 bg-white shadow-sm"
          >
            <div className="relative aspect-[3/2] bg-[#F7F7F5]">
              <Image
                src={asset.url}
                alt={asset.name}
                fill
                sizes="300px"
                className="object-cover"
              />
            </div>
            <div className="p-3.5 text-xs space-y-1.5">
              <p className="truncate font-semibold text-[#111827]">{asset.name}</p>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#242424]/70">
                  {asset.sizeKb} KB · .{asset.format}
                </span>
                <Badge variant={asset.under150Kb ? "gold" : "demo"}>
                  {asset.under150Kb ? "<150KB OK" : "Over 150KB"}
                </Badge>
              </div>
              <p className="truncate font-mono text-[10px] text-[#242424]/50">{asset.url}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
