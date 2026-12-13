# Exhibition content contract · 1976–77

The exhibition accepts one private editorial package. An operator can prepare the index around existing manuscripts. No writing needs to be repeated. Keep originals, editorial discussions, rights evidence and rejected items outside the website checkout. Only the publication fields below enter the candidate.

## Intake

Use Node 22.18 or later with the repository dependencies installed. ZIP input also uses Python 3 with its standard library. Run from the repository root. The destination must be a **new** directory in an existing private parent outside the checkout.

```sh
node scripts/import-exhibition.mjs ~/Downloads/Liverpool-1976-77-Final-Editorial-Pack.zip ../private/review-01
```

A directory with pack.json works instead of a ZIP. The ZIP can have one enclosing directory. ZIP import rejects repeated paths, links, encrypted entries and unsafe paths, with limits of 5,000 files and 1 GiB uncompressed. Supply a checked directory for larger collections. No remote files are fetched. Nothing is installed, published or scheduled by the importer.

A successful run creates report.json with manifest, manuscript and media SHA-256 fingerprints, held IDs, missing categories, fixtures without their own entry and evidence warnings. With at least one eligible entry it also writes candidate.json and copies just the referenced cleared media. Missing optional items do not block the rest. Invalid records stop intake with a non-zero exit and an error. Correct the index or obtain a decision, then rerun into a fresh directory. An error does not authorise a correction to the original text.

## Package shape

A UTF-8 JSON object in pack.json. This mechanical example contains only a held ID and creates no candidate.

```json
{
  "season": "1976-77",
  "entries": [{"id": "chapter-01", "status": "review"}],
  "sources": [],
  "clearedMedia": {}
}
```

All IDs use lower-case ASCII letters, digits and single separating hyphens. Reserve the prefix `lb-` for existing site material. Keep IDs stable across revisions. IDs must be unique within their collection. Use JSON numbers for counts and fixture numbers. Dates are calendar dates in YYYY-MM-DD. Never infer an event date from a publication date.

### Entry fields

| Field | Requirements |
| --- | --- |
| id, status | Every entry needs an ID. Status is draft, review, held or approved. Omission means draft. Only approved items enter the private candidate. Unapproved records can consist of ID and status alone. |
| kind | One of introduction, chapter, fixture, event, profile, object, city, perspective or press. Chapter order follows the manifest array. No chapter count is prescribed. One optional introduction is linked directly from the cover. |
| title | Required non-empty original heading. |
| body or bodyFile | Exactly one. Use the original Markdown string, or a relative path to a UTF-8 .md file inside the package. Supply body-only files without frontmatter. Whitespace, punctuation and line endings are preserved. Keep title and metadata in the manifest. Optional bodySha256 checks the exact UTF-8 body against a lower-case SHA-256 hex digest. |
| intro, byline, published | Optional supplied introduction, exact public credit and actual publication date. No default author. A future publication date is rejected. Omit for an unpublished manuscript. |
| date, location, category | Optional historical date, place and reader-facing type, such as the object class or staff role. An event requires a date. Leave uncertain dates out of date fields. Event and fixture dates must be within July to June of the selected campaign. Future historical dates fail validation. |
| games | Existing season-map fixture numbers as an array. In 1976–77 these run from 1 to 62. A fixture entry must link to exactly one game. A supplied fixture date must match that game. Use one entry per fixture. |
| people | Existing person IDs in an array. A profile requires exactly one ID. One profile per person. An unknown person requires identity review against the register. Do not create a guessed alternate spelling. |
| related | Array of other approved entry IDs in this package. No self-links or dangling relationships. The reader finds reverse links. |
| sources | Array of source IDs. Required for every object, press item, fixture, event and numerical player record. Missing references elsewhere trigger a review warning. |
| canonical | Optional existing site path beginning with / and checked against the public sitemap. Link to the original work. No query string, fragment or new URL. |
| position, appearances, goals | Optional verified position text and non-negative whole counts. Use the season scope. Omit unknown values instead of entering zero. Totals are profile-only. Appearances cannot exceed the fixture count. Goals must agree with listed scorers and cannot exceed the season leader. |
| creator, institution, provenance | Optional public catalogue text. Missing holding institution or provenance on an object triggers a review warning. |
| images, audio | Optional approved media as specified below. Omit images for text-only objects. |

Arrays default to empty. Unknown fields on eligible records fail validation. Use Markdown paragraphs, headings, lists, quotations and GitHub-style tables. Heading links use the heading’s one-based source line, such as `#section-12`. Keep published section links under review after a manuscript revision. Link using standard Markdown to HTTPS sources or existing public paths. Optional inline indicators use `[1](#source-ID)`, `[label](#entry-ID)` or `[label](#image-1)`. List the corresponding ID in sources or related. Image numbers begin at one. Embedded Markdown images and raw HTML are rejected.

### Evidence and rights

Each source has **id**, **label** and an HTTPS **url** without credentials. Optional fields are **publication**, **date**, **archive** and **correction**. Retain page, issue and collection identifiers in archive. Only supply a correction approved for readers. The importer omits sources that no eligible entry cites. Human review must check that each citation supports its claim.

An object always needs supplied descriptive text and a reference, even with no display rights. In that case supply no image file or media record. If an asset is cleared, put its exact bytes under media/ in the package. Use a lower-case filename of letters, digits and hyphens, with one extension. Each image in the images array needs src, alt, view, rights and credit. Give every view a distinct label. The single optional audio object needs src, transcript, rights and credit.

Use local src paths such as `/exhibitions/1976-77/item-front.webp`. Accepted image suffixes are jpg, jpeg, png, webp and avif. Audio suffixes are mp3, ogg and m4a. The clearedMedia object maps each complete src path to the lower-case SHA-256 digest of the exact cleared file. No remote embeds. The checksum is an integrity check. A human must independently verify permission, content, credit, accessibility and original-format safety before using a file. Keep licence documents and private contact details separately.

## Review and release separation

1. Compare the private report, exact text and sources to the editorial originals. Keep a dated copy of the candidate and report. Resolve all unknown identities and disputed claims with the editor. Check sensitive subjects by name.
2. After explicit approval from Denny for the exact content, a maintainer may manually select candidate.json as content/exhibitions/1976-77/approved.json. Recheck media fingerprints and place only the cleared files at their corresponding public/exhibitions/1976-77 paths in a private checkout. Public assets are served independently of page visibility. Never place restricted or pending files there.
3. A separate human action creates release.json beside approved.json. It has exactly season, approvedBy (Denny Regan), approvedOn (actual decision date) and sha256 (candidateSha256 from the report). The importer never creates this file. The candidate includes mediaSha256 for the referenced display files. The loader verifies these bytes and rejects changed or linked files. This is an editorial record, not a cryptographic identity signature. Missing release.json produces an empty supplementary collection. A mismatched hash or season, invalid schema or future approval date fails closed.
4. Repeat validation, tests, link and device checks. A reviewed release file alone does not make the exhibition public. Deployment still requires separate explicit authority. No scheduled publisher exists.

Use lib/exhibition/model.ts for reader-facing types and lib/exhibition/pack.ts for the validated release. For a later season supply its own season-map register, existing canonical record, verified IDs, media directory and evidence. Reuse the manifest shape and select an appropriate design separately. Competition rule checks and tables stay separate from prose. Do not add a season just by copying an exhibition folder.
