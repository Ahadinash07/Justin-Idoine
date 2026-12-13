"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { trackEngagementClick } from "@/lib/tracking/events";

interface SiteHeaderProps {
  agentName: string;
  brokerageName: string;
  phoneDisplay: string;
  phoneHref: string;
}

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Buy", href: "/buy" },
  { label: "Sell", href: "/sell" },
  { label: "Search Properties", href: "/property-search" },
  { label: "About Justin", href: "/about-justin" },
  { label: "Join Real", href: "/join-justin-at-real" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({
  agentName,
  brokerageName,
  phoneDisplay,
  phoneHref,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#111827]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex flex-col leading-none">
          <span className="font-editorial text-2xl font-semibold tracking-tight text-[#111827] transition-colors group-hover:text-[#D6B77A]">
            {agentName}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#242424]/60">
            {brokerageName}
          </span>
        </Link>

        <nav aria-label="Main Navigation" className="hidden items-center gap-4 xl:gap-6 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap text-sm font-medium transition-colors relative py-1",
                  active
                    ? "text-[#111827] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#D6B77A]"
                    : "text-[#242424]/75 hover:text-[#111827]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={`tel:${phoneHref}`}
            onClick={() =>
              trackEngagementClick({
                eventName: "phone_click",
                category: "header_phone",
                targetUrl: `tel:${phoneHref}`,
              })
            }
            className="hidden xl:inline-flex items-center gap-1.5 text-xs font-medium text-[#111827]/80 hover:text-[#111827]"
          >
            <Phone className="h-3.5 w-3.5 text-[#D6B77A]" />
            <span>{phoneDisplay.replace(" [Placeholder]", "")}</span>
          </a>
          <Button asChild variant="gold" size="sm">
            <Link href="/properties">
              <Search className="h-3.5 w-3.5" />
              Search Homes
            </Link>
          </Button>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#111827]/15 text-[#111827] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#111827]/10 bg-white px-4 pb-6 pt-4 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-sm px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[#111827] text-white"
                      : "text-[#242424] hover:bg-[#F7F7F5]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#111827]/10 pt-4">
            <Button asChild variant="gold" className="w-full" onClick={() => setMobileOpen(false)}>
              <Link href="/properties">
                <Search className="h-4 w-4" />
                Search Homes
              </Link>
            </Button>
            <a
              href={`tel:${phoneHref}`}
              onClick={() =>
                trackEngagementClick({
                  eventName: "phone_click",
                  category: "mobile_menu_phone",
                  targetUrl: `tel:${phoneHref}`,
                })
              }
              className="flex items-center justify-center gap-2 rounded-sm border border-[#111827]/20 py-2.5 text-sm font-medium text-[#111827]"
            >
              <Phone className="h-4 w-4 text-[#D6B77A]" />
              {phoneDisplay}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
