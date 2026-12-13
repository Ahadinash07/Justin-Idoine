import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#242424]/65">
      <Link href="/" className="hover:text-[#111827] transition-colors">
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-[#D6B77A]" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[#111827] transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-[#111827]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
