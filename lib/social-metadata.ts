import { RESERVED_LOOKING_BACK_SEGMENTS } from "./history-paths.ts";
import type { Metadata } from 'next';
import type { Article } from './content/types.ts';
import { SITE_URL } from './site.ts';
import { SOCIAL_IMAGE_VERSION, socialImageSize } from './social-card.ts';

/** The site's default social image (app/opengraph-image.png), as on the homepage. */
const DEFAULT_SOCIAL_IMAGE = { url: new URL('/opengraph-image.png', SITE_URL).href, width: 1197, height: 630, alt: 'The Liverpool Brief' };

export function socialMetadata(title: string, description: string, path: string): Metadata {
  const sectionPage = path.startsWith("/looking-back/") && RESERVED_LOOKING_BACK_SEGMENTS.includes(path.split("/")[2]);
  // Looking Back pieces each have their own vintage-newspaper image route
  // (lib/looking-back-card.tsx): Match Revisited, biographies and series parts too.
  const lookingBackPiece = /^\/looking-back\/explore\/trophies\/[a-z0-9-]+$/.test(path) || /^\/looking-back\/(match-revisited|biographies)\/[a-z0-9-]+$/.test(path) || /^\/looking-back\/series\/[a-z0-9-]+\/[a-z0-9-]+$/.test(path);
  const image = lookingBackPiece || (!sectionPage && /^\/(articles|archive|looking-back)\/[a-z0-9-]+$/.test(path))
    ? { url: new URL(`${path}/opengraph-image?v=${SOCIAL_IMAGE_VERSION}`, SITE_URL).href, ...socialImageSize, alt: title }
    // Every other page (Looking Back hub, sections, biographies and series parts,
    // Matchday, Calls, Football Observed, Newsletter, player pages) uses the site's
    // default social image: setting openGraph here would otherwise drop the one
    // app/opengraph-image.png provides.
    : DEFAULT_SOCIAL_IMAGE;
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'The Liverpool Brief', locale: 'en_GB', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export function articleMetadata(article: Article, description: string): Metadata {
  const author = (article.aiAssisted || article.assistedAnalysis || article.staffColumn) ? 'The Liverpool Brief' : 'Denny Regan';
  const metadata = socialMetadata(article.title, description, `/articles/${article.slug}`);
  return {
    ...metadata,
    title: article.seoTitle ?? article.title,
    authors: [{ name: author }],
    keywords: article.tags,
    openGraph: {
      ...metadata.openGraph,
      type: 'article',
      publishedTime: article.date,
      authors: [author],
      section: article.category,
      tags: article.tags,
    },
  };
}
