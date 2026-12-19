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

// Set the Hero pose in the HTML before the browser can paint its settled state.
// No JS, reduced motion, deep links or a slow hydration all get static content.
const heroEntryBootstrap = String.raw`
  (() => {
    if (location.pathname !== "/" || (location.hash && location.hash !== "#top") ||
        !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const root = document.documentElement;
    root.setAttribute("data-at-hero-entry", "pending");
    const release = () => {
      root.removeAttribute("data-at-hero-entry");
      removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!root.hasAttribute("data-at-hero-entry") || scrollY > 110) release();
    };
    addEventListener("scroll", onScroll, { passive: true });
    setTimeout(release, 2400);
  })();
`;

// Keep the first paint in sync with the dedicated-page GSAP entrance.
const interiorEntryBootstrap = String.raw`
  (() => {
    if (!/^\/(contact|sponsor-us|team|gallery)\/?$/.test(location.pathname) || location.hash ||
        !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const root = document.documentElement;
    root.setAttribute("data-at-interior-entry", "pending");
    const release = () => {
      if (root.getAttribute("data-at-interior-entry") === "pending")
        root.setAttribute("data-at-interior-entry", "skip");
      removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (scrollY > 90 || !root.hasAttribute("data-at-interior-entry")) release();
    };
    addEventListener("scroll", onScroll, { passive: true });
    setTimeout(release, 1600);
  })();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" suppressHydrationWarning data-type="software" data-scroll-behavior="smooth" className={manrope.variable+" "+space.variable+" h-full antialiased"}>
    <head><script dangerouslySetInnerHTML={{ __html: heroEntryBootstrap }} /><script dangerouslySetInnerHTML={{ __html: interiorEntryBootstrap }} /></head>
    <body className="min-h-full flex flex-col">{children}</body>
  </html>;
}
