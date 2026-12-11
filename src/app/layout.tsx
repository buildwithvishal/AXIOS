import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-geist-sans", subsets: ["latin"], weight: "variable", display: "swap" });
const space = Space_Grotesk({ variable: "--font-at-display", subsets: ["latin"], weight: "variable", display: "swap" });

export const metadata: Metadata = {
  other: { "page-type":"software", "site-kind":"software" },
  title: "AXIOS Development Club | IIIT Bhopal",
  description: "AXIOS is the student technology community at IIIT Bhopal. Explore six technical domains, the team, and the club archive.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" data-type="software" className={manrope.variable+" "+space.variable+" h-full antialiased"}>
    <body className="min-h-full flex flex-col">{children}</body>
  </html>;
}
