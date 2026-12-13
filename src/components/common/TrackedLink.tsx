"use client";

import { trackEngagementClick } from "@/lib/tracking/events";

interface TrackedLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  eventName: "phone_click" | "email_click" | "recruitment_click";
  category: string;
}

export function TrackedLink({
  eventName,
  category,
  href = "#",
  onClick,
  children,
  ...props
}: TrackedLinkProps) {
  return (
    <a
      href={href}
      onClick={(e) => {
        trackEngagementClick({
          eventName,
          category,
          targetUrl: href,
        });
        onClick?.(e);
      }}
      {...props}
    >
      {children}
    </a>
  );
}
