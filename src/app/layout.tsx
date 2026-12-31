import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { StarCanvas } from "@/components/star-canvas";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "600", "900"],
  variable: "--font-poppins",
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
    <html lang="en" className={poppins.variable}>
      <body className="bg-black font-sans text-white antialiased">
        <StarCanvas />
        {children}
      </body>
    </html>
  );
}
