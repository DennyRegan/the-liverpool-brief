import {Passage} from "./components/Passage";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import "./editorial.css";
import "./inside.css";
import "./library.css";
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
            <nav aria-label="Reading"><b>Reading</b>
              <Link href="/my-liverpool">My Liverpool</Link>
              <a href="/offline.html">Offline reading</a>
              <Link href="/library/research">Full-text search</Link>
              <Link href="/library">Library</Link>
              <Link href="/library/trails">Reading trails</Link>
              <Link href="/library/annual">The 2026 annual</Link>
              <Link href="/calls">Calls</Link>
            </nav>
            <nav aria-label="Club records"><b>Club records</b>
              <Link href="/looking-back/timeline">Timeline</Link>
              <Link href="/looking-back/managers">Managers</Link>
              <Link href="/players">Player directory</Link>
              <Link href="/looking-back/explore/trophies">Trophy room</Link>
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
        <Analytics />
      </body>
    </html>
  );
}
