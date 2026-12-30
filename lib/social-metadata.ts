import type { Metadata } from 'next';
import type { Article } from './content/types.ts';
import { SITE_URL } from './site.ts';

// Keep legacy PNG and generated downloads available at their original URLs.
export const SHARE_IMAGE = {
  url: new URL('/social/anfield-676b1599.jpg', SITE_URL).href,
  width: 1200,
  height: 628,
  type: 'image/jpeg',
  alt: 'The Liverpool Brief — Independent Liverpool FC writing. Supporters in red and white scarves approaching Anfield.',
};

export function socialMetadata(title: string, description: string, path: string): Metadata {
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'The Liverpool Brief', locale: 'en_GB', type: 'website', images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE] },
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
