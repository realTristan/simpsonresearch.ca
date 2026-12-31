import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { StarCanvas } from "@/components/star-canvas";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "600", "900"],
  variable: "--font-poppins",
});

const description =
  "Open source projects by Simpson Research, from search engines to physics simulations.";

export const metadata: Metadata = {
  metadataBase: new URL("https://simpsonresearch.ca"),
  title: { default: "Simpson Research", template: "%s | Simpson Research" },
  description,
  openGraph: { title: "Simpson Research", description, type: "website" },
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
