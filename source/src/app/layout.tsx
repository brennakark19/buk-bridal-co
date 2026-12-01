import type { Metadata, Viewport } from "next";
// Self-hosted fonts (no requests to Google).
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/300-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/pinyon-script/400.css";
import "./globals.css";
import { BRAND } from "@/config/brand";


export const metadata: Metadata = {
  title: { default: `${BRAND.name} ${BRAND.sub} — ${BRAND.tagline}`, template: `%s · ${BRAND.name} ${BRAND.sub}` },
  description: `${BRAND.headline} A private, beautifully designed wedding planning headquarters.`,
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#FAF7F2", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn btn-dark">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
