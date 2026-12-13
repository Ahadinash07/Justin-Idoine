"use client";

import { useEffect } from "react";
import Script from "next/script";
import { captureAttributionFromUrl } from "@/lib/tracking/attribution";

interface TrackingScriptsProps {
  gtmId?: string;
  ga4Id?: string;
  googleAdsId?: string;
}

export function TrackingScripts({ gtmId, ga4Id, googleAdsId }: TrackingScriptsProps) {
  useEffect(() => {
    captureAttributionFromUrl();
  }, []);

  const primaryTagId = ga4Id || googleAdsId;

  return (
    <>
      {gtmId ? (
        <Script
          id="gtm-loader"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${gtmId.replace(/[^A-Za-z0-9_-]/g, "")}');
            `,
          }}
        />
      ) : null}

      {primaryTagId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryTagId)}`}
            strategy="afterInteractive"
          />
          <Script
            id="gtag-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                ${ga4Id ? `gtag('config', '${ga4Id.replace(/[^A-Za-z0-9_-]/g, "")}', { send_page_view: true });` : ""}
                ${googleAdsId ? `gtag('config', '${googleAdsId.replace(/[^A-Za-z0-9_-]/g, "")}', { allow_enhanced_conversions: true });` : ""}
              `,
            }}
          />
        </>
      ) : null}
    </>
  );
}
