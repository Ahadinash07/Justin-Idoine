"use client";

import { useMemo, useState } from "react";
import {
  Download,
  ExternalLink,
  Search,
  Trash2,
  X,
  MessageSquarePlus,
  MousePointerClick,
  Plus,
} from "lucide-react";
import { LeadRecord, LeadStatus } from "@/lib/types/crm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

interface AdminCrmPanelProps {
  leads: LeadRecord[];
  onLeadsChange: (leads: LeadRecord[]) => void;
}

const STATUS_OPTIONS: LeadStatus[] = [
  "new",
  "contacted",
  "qualified",
  "appointment_set",
  "closed",
  "archived",
];

const STATUS_BADGE: Record<LeadStatus, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  contacted: "bg-amber-50 text-amber-800 border-amber-200",
  qualified: "bg-indigo-50 text-indigo-700 border-indigo-200",
  appointment_set: "bg-purple-50 text-purple-700 border-purple-200",
  closed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  archived: "bg-slate-100 text-slate-600 border-slate-200",
};

export function AdminCrmPanel({ leads, onLeadsChange }: AdminCrmPanelProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [adsOnly, setAdsOnly] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newLead, setNewLead] = useState({
    fullName: "",
    email: "",
    phone: "",
    category: "buyer",
    preferredLocation: "",
    budgetOrValue: "",
    message: "",
  });

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (categoryFilter !== "all" && l.category !== categoryFilter) return false;
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (
        adsOnly &&
        !l.attribution.gclid &&
        !l.attribution.gbraid &&
        !l.attribution.wbraid &&
        l.attribution.utm_source !== "google"
      ) {
        return false;
      }
      if (q) {
        const hay = `${l.id} ${l.fullName} ${l.email} ${l.phone} ${l.preferredLocation || ""} ${
          l.listingId || ""
        } ${l.attribution.utm_campaign || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, search, categoryFilter, statusFilter, adsOnly]);

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json()) as { lead?: LeadRecord };
      if (res.ok && json.lead) {
        const next = leads.map((l) => (l.id === leadId ? json.lead! : l));
        onLeadsChange(next);
        if (selectedLead?.id === leadId) setSelectedLead(json.lead);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !noteInput.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(selectedLead.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteText: noteInput.trim() }),
      });
      const json = (await res.json()) as { lead?: LeadRecord };
      if (res.ok && json.lead) {
        const next = leads.map((l) => (l.id === selectedLead.id ? json.lead! : l));
        onLeadsChange(next);
        setSelectedLead(json.lead);
        setNoteInput("");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (leadId: string) => {
    if (!confirm(`Delete lead ${leadId}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onLeadsChange(leads.filter((l) => l.id !== leadId));
      if (selectedLead?.id === leadId) setSelectedLead(null);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newLead,
          intentLabel: `CRM Entry (${newLead.category})`,
        }),
      });
      const json = (await res.json()) as { lead?: LeadRecord };
      if (res.ok && json.lead) {
        onLeadsChange([json.lead, ...leads]);
        setShowCreateModal(false);
        setNewLead({
          fullName: "",
          email: "",
          phone: "",
          category: "buyer",
          preferredLocation: "",
          budgetOrValue: "",
          message: "",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Strapi-style Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-sm border border-[#111827]/10 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">CRM Leads &amp; Ad Attribution</h2>
          <p className="text-xs text-[#242424]/65">
            {filteredLeads.length} of {leads.length} leads shown · Full GCLID, UTM, listing, and conversion tracking
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="gold"
            size="sm"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Lead
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={async () => {
              const res = await fetch("/api/admin/leads?format=csv");
              if (!res.ok) return;
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `justin-idoine-leads-${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download className="h-3.5 w-3.5 text-[#D6B77A]" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-sm border border-[#111827]/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-[#242424]/45" />
          <Input
            placeholder="Search name, email, phone, listing ID, campaign..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-11 rounded-sm border border-[#111827]/15 bg-white px-3 text-xs font-medium text-[#242424]"
        >
          <option value="all">All Categories</option>
          <option value="buyer">Buyer</option>
          <option value="seller">Seller</option>
          <option value="buy_sell">Buy &amp; Sell</option>
          <option value="valuation">Home Valuation</option>
          <option value="investor">Investor</option>
          <option value="showing_request">Showing Request</option>
          <option value="property_inquiry">Property Inquiry</option>
          <option value="consultation">Consultation</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-sm border border-[#111827]/15 bg-white px-3 text-xs font-medium text-[#242424]"
        >
          <option value="all">All Pipeline Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ").toUpperCase()}
            </option>
          ))}
        </select>

        <label className="flex items-center justify-center gap-2 rounded-sm border border-[#111827]/15 bg-[#F7F7F5] px-3 text-xs font-medium text-[#111827] cursor-pointer">
          <input
            type="checkbox"
            checked={adsOnly}
            onChange={(e) => setAdsOnly(e.target.checked)}
            className="h-4 w-4 accent-[#111827]"
          />
          <span>Paid Ads / GCLID Only</span>
        </label>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-sm border border-[#111827]/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#111827]/10 bg-[#F7F7F5] text-[11px] font-semibold uppercase tracking-wider text-[#242424]/70">
              <tr>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Category / Intent</th>
                <th className="px-4 py-3">Criteria / Listing</th>
                <th className="px-4 py-3">Ads Attribution</th>
                <th className="px-4 py-3">Pipeline Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111827]/10">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-[#242424]/60">
                    No leads match the current filters yet. Test any form on the public website to see live CRM capture with attribution.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-[#F7F7F5]/70 transition-colors"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(lead)}
                        className="font-semibold text-[#111827] hover:text-[#D6B77A] text-left cursor-pointer"
                      >
                        {lead.fullName}
                      </button>
                      <p className="text-[#242424]/70">{lead.email}</p>
                      <p className="text-[#242424]/65">{lead.phone}</p>
                      <p className="mt-1 font-mono text-[10px] text-[#242424]/50">
                        {lead.id} · {new Date(lead.createdAt).toLocaleString()}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <Badge variant="subtle">{lead.category.replace("_", " ")}</Badge>
                      <p className="mt-1 font-medium text-[#242424]">{lead.intentLabel}</p>
                      <p className="mt-0.5 text-[10px] font-mono text-emerald-700">
                        {lead.conversionEvent}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top max-w-[220px]">
                      {lead.listingId ? (
                        <p className="font-medium text-[#111827]">
                          Listing {lead.listingId} ({lead.listingPrice})
                        </p>
                      ) : null}
                      {lead.preferredLocation || lead.propertyAddress ? (
                        <p className="truncate text-[#242424]/80">
                          {lead.listingAddress || lead.propertyAddress || lead.preferredLocation}
                        </p>
                      ) : null}
                      {lead.budgetOrValue ? (
                        <p className="text-[#242424]/65">Budget/Val: {lead.budgetOrValue}</p>
                      ) : null}
                      {lead.timeline ? (
                        <p className="text-[#242424]/60">Timeline: {lead.timeline}</p>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      {lead.attribution.gclid || lead.attribution.gbraid || lead.attribution.wbraid ? (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-200">
                          <MousePointerClick className="h-3 w-3" />
                          Google Ads Click ID
                        </span>
                      ) : (
                        <span className="text-[#242424]/55">
                          {lead.attribution.utm_source || "Direct / Organic"}
                        </span>
                      )}
                      {lead.attribution.utm_campaign ? (
                        <p className="mt-1 text-[11px] text-[#242424]/75">
                          Campaign: {lead.attribution.utm_campaign}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <select
                        value={lead.status}
                        disabled={saving}
                        onChange={(e) =>
                          handleStatusChange(lead.id, e.target.value as LeadStatus)
                        }
                        className={`rounded-sm border px-2.5 py-1 text-[11px] font-semibold ${STATUS_BADGE[lead.status]}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s.replace("_", " ").toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3.5 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-8 px-2.5 text-[11px]"
                          onClick={() => setSelectedLead(lead)}
                        >
                          Inspect
                        </Button>
                        <button
                          type="button"
                          aria-label={`Delete ${lead.fullName}`}
                          onClick={() => handleDelete(lead.id)}
                          className="rounded-sm p-1.5 text-[#242424]/50 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Full Detail Drawer */}
      {selectedLead ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#111827]/50 backdrop-blur-xs">
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#111827]/10 pb-4">
              <div>
                <p className="font-mono text-xs text-[#D6B77A]">{selectedLead.id}</p>
                <h3 className="font-editorial text-3xl font-semibold text-[#111827]">
                  {selectedLead.fullName}
                </h3>
                <p className="text-xs text-[#242424]/65">
                  {selectedLead.email} · {selectedLead.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-sm p-1.5 text-[#242424]/60 hover:bg-[#F7F7F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-xs">
              <div className="rounded-sm bg-[#F7F7F5] p-4 space-y-2">
                <p className="font-semibold uppercase tracking-wider text-[#111827]">
                  Inquiry &amp; Property Context
                </p>
                <p><strong>Intent:</strong> {selectedLead.intentLabel}</p>
                {selectedLead.preferredLocation ? <p><strong>Preferred Area:</strong> {selectedLead.preferredLocation}</p> : null}
                {selectedLead.propertyAddress ? <p><strong>Property Address:</strong> {selectedLead.propertyAddress}</p> : null}
                {selectedLead.budgetOrValue ? <p><strong>Budget / Est. Value:</strong> {selectedLead.budgetOrValue}</p> : null}
                {selectedLead.propertyType ? <p><strong>Property Type:</strong> {selectedLead.propertyType}</p> : null}
                {selectedLead.bedrooms ? <p><strong>Bedrooms:</strong> {selectedLead.bedrooms}</p> : null}
                {selectedLead.timeline ? <p><strong>Timeline:</strong> {selectedLead.timeline}</p> : null}
                {selectedLead.preferredShowingDate ? <p><strong>Showing Date:</strong> {selectedLead.preferredShowingDate}</p> : null}
                {selectedLead.listingId ? (
                  <p>
                    <strong>Attached Listing:</strong> {selectedLead.listingId} — {selectedLead.listingAddress}{" "}
                    {selectedLead.listingUrl ? (
                      <a
                        href={selectedLead.listingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 underline text-[#111827]"
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                  </p>
                ) : null}
                {selectedLead.message ? (
                  <p className="pt-1 border-t border-[#111827]/10">
                    <strong>Message:</strong> {selectedLead.message}
                  </p>
                ) : null}
              </div>

              <div className="rounded-sm border border-[#111827]/10 p-4 space-y-1.5">
                <p className="font-semibold uppercase tracking-wider text-[#111827]">
                  Google Ads &amp; Full Attribution Payload
                </p>
                <p><strong>Conversion Event:</strong> <code>{selectedLead.conversionEvent}</code></p>
                <p><strong>GCLID:</strong> {selectedLead.attribution.gclid || "—"}</p>
                <p><strong>GBRAID:</strong> {selectedLead.attribution.gbraid || "—"}</p>
                <p><strong>WBRAID:</strong> {selectedLead.attribution.wbraid || "—"}</p>
                <p><strong>UTM Source / Medium:</strong> {selectedLead.attribution.utm_source || "—"} / {selectedLead.attribution.utm_medium || "—"}</p>
                <p><strong>UTM Campaign / Term:</strong> {selectedLead.attribution.utm_campaign || "—"} / {selectedLead.attribution.utm_term || "—"}</p>
                <p className="break-all"><strong>Landing Page:</strong> {selectedLead.attribution.landing_page || "—"}</p>
                <p className="break-all"><strong>Referrer:</strong> {selectedLead.attribution.referrer || "—"}</p>
                <p><strong>Consent Accepted:</strong> {selectedLead.consentAccepted ? `Yes (${selectedLead.consentTimestamp})` : "No"}</p>
                <p><strong>Device / IP Hash:</strong> {selectedLead.userAgentSummary} · {selectedLead.ipHash}</p>
              </div>

              {/* Notes */}
              <div className="space-y-3">
                <p className="font-semibold uppercase tracking-wider text-[#111827]">
                  Follow-up Notes ({selectedLead.notes.length})
                </p>
                <form onSubmit={handleAddNote} className="space-y-2">
                  <Textarea
                    rows={3}
                    placeholder="Add a call summary, showing feedback, or follow-up note..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                  />
                  <Button type="submit" size="sm" variant="default" disabled={saving}>
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    Add CRM Note
                  </Button>
                </form>

                <div className="space-y-2">
                  {selectedLead.notes.map((note) => (
                    <div key={note.id} className="rounded-sm bg-[#F7F7F5] p-3">
                      <p className="text-[#242424]">{note.text}</p>
                      <p className="mt-1 text-[10px] text-[#242424]/55">
                        {note.author} · {new Date(note.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Create Lead Modal */}
      {showCreateModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateLead}
            className="w-full max-w-md rounded-sm border border-[#111827]/15 bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#111827]/10 pb-3">
              <h3 className="font-editorial text-2xl font-semibold text-[#111827]">
                Add CRM Lead
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-[#242424]/60 hover:text-[#111827] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <Input
              required
              placeholder="Full Name"
              value={newLead.fullName}
              onChange={(e) => setNewLead({ ...newLead, fullName: e.target.value })}
            />
            <Input
              required
              type="email"
              placeholder="Email Address"
              value={newLead.email}
              onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
            />
            <Input
              required
              placeholder="Phone Number"
              value={newLead.phone}
              onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
            />
            <select
              value={newLead.category}
              onChange={(e) => setNewLead({ ...newLead, category: e.target.value })}
              className="h-11 w-full rounded-sm border border-[#111827]/15 px-3 text-sm"
            >
              <option value="buyer">Buyer</option>
              <option value="seller">Seller</option>
              <option value="investor">Investor</option>
              <option value="valuation">Valuation</option>
              <option value="consultation">Consultation</option>
            </select>
            <Input
              placeholder="Preferred Area / City"
              value={newLead.preferredLocation}
              onChange={(e) =>
                setNewLead({ ...newLead, preferredLocation: e.target.value })
              }
            />
            <Input
              placeholder="Budget / Estimated Value"
              value={newLead.budgetOrValue}
              onChange={(e) => setNewLead({ ...newLead, budgetOrValue: e.target.value })}
            />
            <Textarea
              rows={2}
              placeholder="Notes..."
              value={newLead.message}
              onChange={(e) => setNewLead({ ...newLead, message: e.target.value })}
            />
            <Button type="submit" variant="gold" className="w-full" disabled={saving}>
              {saving ? "Saving..." : "Create Lead"}
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
