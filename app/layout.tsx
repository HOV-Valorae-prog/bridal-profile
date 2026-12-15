import type { Metadata, Viewport } from "next";
import { Cinzel, Cinzel_Decorative, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

const deco = Cinzel_Decorative({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-deco" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["500", "600"], variable: "--f-cinzel" });
const play = Playfair_Display({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-body" });

export const metadata: Metadata = {
  title: "Your Bridal Profile — personalised South Asian bridal styling",
  description: "Discover your most flattering bridal silhouette and your natural glow, then get your personal style report: outfits, colours, fabrics, jewellery and a look for every event.",
  openGraph: {
    title: "Your Bridal Profile",
    description: "Discover your bridal silhouette & your glow — free. Unlock your full style report.",
    type: "website",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f2f0ea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${deco.variable} ${cinzel.variable} ${play.variable}`}>
      <body>
        {children}
        <SiteFooter />
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
