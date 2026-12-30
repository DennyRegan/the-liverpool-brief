import { SHARE_IMAGE } from "@/lib/social-metadata";
import {Passage} from "./components/Passage";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import "./editorial.css";
import "./inside.css";
import "./library.css";
import "./edition.css";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/site";
import { getNewsletterConfig } from "@/lib/newsletter-config";
import { getNewsletterPopupConfig } from "@/lib/newsletter-popup";
import { SenderNewsletterPopup } from "@/app/components/SenderNewsletterPopup";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  openGraph: { images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE] },
  metadataBase: new URL(SITE_URL),
  verification: { google: "xn6fBN5IjgA8G7Lr2P4ULNvj25btuyc-S8MEF4P-CsY" },
  title: "The Liverpool Brief",
  description: "Independent Liverpool opinion and history by Denny Regan.",
};

export const viewport: Viewport = { themeColor: "#faf6eb", colorScheme: "light" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const popup = getNewsletterPopupConfig();
  return (
    <html
      lang="en-GB"
      className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        {popup && <SenderNewsletterPopup {...popup} />}
        <footer className="site-footer">
          <div className="site-width colophon">
            <p>The Liverpool Brief<span>Independent writing by Denny Regan.</span><span>Artwork includes AI illustrations.</span></p>
            <nav aria-label="Library"><b>Library</b>
              <Link href="/library">Browse the library</Link>
              <Link href="/library/research">Full-text search</Link>
              <Link href="/library/trails">Reading trails</Link>
            </nav>
            <nav aria-label="Reader"><b>Reading</b>
              <Link href="/my-liverpool#saved">Saved reading</Link>
              <a href="/offline.html">Offline reading</a>
              <Link href="/library/annual">The annual</Link>
            </nav>
            <nav aria-label="Publication"><b>The publication</b>
              <Link href="/about">About</Link>
              {getNewsletterConfig() && <a href="/newsletter">The Sunday Brief</a>}
              <a href="mailto:theliverpoolbrief@gmail.com">Get in touch ↗</a>
              <a href="#main-content">Back to top ↑</a>
            </nav>
          </div>
        </footer>
        <Passage/>
        {process.env.EXHIBITION_PREVIEW !== "private" && <Analytics />}
      </body>
    </html>
  );
}
