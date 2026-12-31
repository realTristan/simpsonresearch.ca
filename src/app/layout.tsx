import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { GalaxyCanvas } from "@/components/galaxy-canvas";
import { StarCanvas } from "@/components/star-canvas";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description:
    "Open source projects by Simpson Research, from search engines to physics simulations.",
  alternates: { canonical: "./" },
  // Each page's own title and description fill in the rest
  openGraph: { type: "website", siteName: SITE_NAME, url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="bg-black font-sans text-white antialiased">
        <StarCanvas />
        <GalaxyCanvas />
        {children}
      </body>
    </html>
  );
}
