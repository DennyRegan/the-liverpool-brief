# Social previews

The root layout, homepage override and page metadata use the same approved 1200 × 628 sRGB JPG. Keep both Open Graph and Twitter images pointed at SHARE_IMAGE in lib/social-metadata.ts. Every page retains its own title, description and canonical URL. No article fields are needed.

The filename includes the first eight characters of the approved SHA-256. For a future approved replacement, keep previous files available, use a new filename, update the image description and test the new checksum. Existing posts may retain cached previews. Never change article URLs for cache refreshes.

Run the checks in CLAUDE.md. The local link crawl verifies both image tags on each sitemap page. Verify the deployed image bytes and test representative public HTML before signing off.

## Legacy image downloads

Keep /opengraph-image.png and all existing per-story image endpoints available. Some articles link to a download. The following rendering notes apply only to the older PNG endpoints.

The existing `/articles/[slug]/opengraph-image` and `/archive/[slug]/opengraph-image` endpoints now share one 1200 × 630 editorial design: charcoal, warm white Source Serif Display Bold, a small masthead and one restrained red rule. No article text, dates or website CSS are changed.

If `seoTitle` exists, the HTML page title still uses it; social metadata and the generated graphic use the actual editorial headline. Archive pieces use their existing canonical `/archive/` routes and reader-facing Opinion/History labels. Opinion articles with the exact existing `regan-on-football` tag display Football Observed on the image without changing their stored category.

`lib/social-card.ts` wraps and sizes the whole headline from measured widths of the bundled font. It never truncates or line-clamps the graphic. Normal and long titles, accents and long unbroken words are covered by tests. Very long headlines necessarily receive smaller type. The current English-language article set has been rendered and checked.

## Photography with no separate social configuration

The system reuses the first suitable **local raster photograph already embedded in the article's Markdown**. Use the normal approved article image syntax, for example `![Descriptive photo alt text](/images/approved-photo.jpg)`. There is no new frontmatter field, social-image upload or per-article graphic setting.

As with publishing the image in the article itself, the editor must already have permission to use that image, including in social previews. A local file or an alt label cannot prove a licence. Do not embed an image without those rights. The renderer never downloads third-party images, scrapes player photography, infers permission from search results or calls a paid image service.

`lib/social-photo.ts` accepts local JPEG, PNG, WebP and AVIF files below `public/`; skips remote links, SVGs, named charts/graphs/logos/icons, images below 600 × 400, extreme aspect ratios, corrupt/missing files, oversized sources and paths/symlinks outside `public/`. Limits are 8 MB and 20 million input pixels. A valid asset is oriented and cropped to the right-hand 430 × 630 panel using Sharp's attention strategy. It is never stretched. If there is no suitable photo, the headline uses the full canvas. Editorial suitability of an otherwise valid raster remains part of ordinary image approval.

Sharp 0.34.5 was already installed through Next.js; it is now declared directly so image validation/cropping does not depend on an undeclared transitive import. No new package/version was downloaded. The unmodified Source Serif font and its SIL Open Font License are bundled locally, with generated advance metrics; see `assets/social/README.md`. Image-route file tracing includes the local assets for deployment packaging.
