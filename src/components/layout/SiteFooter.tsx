"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone, ExternalLink, Home } from "lucide-react";
import { SiteSettings } from "@/lib/types/cms";
import { trackEngagementClick } from "@/lib/tracking/events";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-[#D6B77A]/25 bg-[#111827] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Affiliation */}
          <div>
            <p className="font-editorial text-3xl font-semibold tracking-tight text-white">
              {settings.agentName}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6B77A]">
              {settings.agentTitle} · {settings.brokerageName}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Personalized real estate guidance for buyers, sellers, and investors. Affiliated with{" "}
              <a
                href={settings.brokerageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#D6B77A]/60 underline-offset-4 hover:text-[#D6B77A]"
              >
                {settings.brokerageName}
              </a>
              .
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs">
              <a
                href={settings.agentProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#D6B77A] hover:underline"
              >
                Official Real Profile <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#D6B77A]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/" className="hover:text-[#D6B77A] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/buy" className="hover:text-[#D6B77A] transition-colors">
                  Buy a Home
                </Link>
              </li>
              <li>
                <Link href="/sell" className="hover:text-[#D6B77A] transition-colors">
                  Sell Your Home
                </Link>
              </li>
              <li>
                <Link href="/properties" className="hover:text-[#D6B77A] transition-colors">
                  Explore Properties
                </Link>
              </li>
              <li>
                <Link href="/property-search" className="hover:text-[#D6B77A] transition-colors">
                  IDX Property Search
                </Link>
              </li>
              <li>
                <Link href="/about-justin" className="hover:text-[#D6B77A] transition-colors">
                  About Justin
                </Link>
              </li>
              <li>
                <Link href="/join-justin-at-real" className="hover:text-[#D6B77A] transition-colors">
                  Join Real Brokerage
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#D6B77A] transition-colors">
                  Contact Justin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Service Areas */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#D6B77A]">
              Direct Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li>
                <a
                  href={`tel:${settings.phoneHref}`}
                  onClick={() =>
                    trackEngagementClick({
                      eventName: "phone_click",
                      category: "footer_phone",
                      targetUrl: `tel:${settings.phoneHref}`,
                    })
                  }
                  className="inline-flex items-center gap-2.5 hover:text-[#D6B77A] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#D6B77A] shrink-0" />
                  <span>{settings.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.emailHref}`}
                  onClick={() =>
                    trackEngagementClick({
                      eventName: "email_click",
                      category: "footer_email",
                      targetUrl: `mailto:${settings.emailHref}`,
                    })
                  }
                  className="inline-flex items-center gap-2.5 hover:text-[#D6B77A] transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-[#D6B77A] shrink-0" />
                  <span>{settings.emailDisplay}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-white/70">
                <MapPin className="h-4 w-4 text-[#D6B77A] shrink-0 mt-0.5" />
                <span>{settings.officeAddress}</span>
              </li>
            </ul>
          </div>

          {/* Licensed Areas & Compliance */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#D6B77A]">
              Licensed Service Areas
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-white/75">
              {settings.licensedAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
            <div className="mt-6 rounded-sm border border-white/15 bg-white/5 p-3.5 text-xs text-white/80">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Home className="h-4 w-4 text-[#D6B77A]" />
                Equal Housing Opportunity
              </div>
              <p className="mt-1.5 leading-relaxed text-white/70">
                {settings.fairHousingStatement}
              </p>
            </div>
          </div>
        </div>

        {/* MLS & Legal Disclosures */}
        <div className="mt-12 border-t border-white/10 pt-8 text-xs leading-relaxed text-white/60 space-y-4">
          <p>{settings.mlsDisclosures}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {settings.agentName} · Affiliated with {settings.brokerageName}. All rights reserved.
            </p>
            <div className="flex flex-wrap gap-5">
              <Link href="/privacy-policy" className="hover:text-[#D6B77A] transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-[#D6B77A] transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link href="/admin" className="hover:text-[#D6B77A] transition-colors">
                CRM &amp; CMS Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
