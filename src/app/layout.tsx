import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CursorGlow } from "@/components/effects/cursor-glow";
import { Footer } from "@/components/layout/footer";
import { FreshOnNavigate } from "@/components/layout/fresh-on-navigate";
import { Navbar } from "@/components/layout/navbar";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { brand } from "@/config/brand";
import { site } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Software Development, SaaS & AI Integration`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [...site.keywords],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: "/",
    title: site.name,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: brand.themeColor,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="grain flex min-h-dvh flex-col overflow-x-clip">
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-brand-white px-4 py-2 text-sm font-medium text-brand-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <CursorGlow />
          <Navbar />
          <main id="main" className="relative z-[1] flex-1">
            <FreshOnNavigate>{children}</FreshOnNavigate>
          </main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
