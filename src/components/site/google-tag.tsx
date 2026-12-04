import Script from "next/script";
import { GOOGLE_ADS_ID } from "@/lib/google-ads";

/** Loads the Google tag (gtag.js) on marketing pages only, when NEXT_PUBLIC_GOOGLE_ADS_ID is set. */
export function GoogleTag() {
  if (!GOOGLE_ADS_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
      <Script id="google-tag" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(GOOGLE_ADS_ID)});`}
      </Script>
    </>
  );
}
