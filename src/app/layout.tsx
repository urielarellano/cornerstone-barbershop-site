import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const sign = Big_Shoulders({
  variable: "--font-sign",
  subsets: ["latin"],
  // Next has no size data for this font, so name the stand-in ourselves.
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "sans-serif"],
});
const body = Hanken_Grotesk({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "The Cornerstone Barbershop",
  // Keep the GitHub Pages preview out of search results.
  robots: process.env.PREVIEW_PATH ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: "#12332c" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sign.variable} ${body.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
