# The Liverpool Brief — Project Context

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
This file is the single source of project instructions. `AGENTS.md` only points here.

## Product
The Liverpool Brief is Denny Regan’s independent publication and Liverpool history collection. Preserve his signed writing, bylines, article URLs, the red and cream identity, existing illustrations and disclosure policy. Editorial decisions stay with Denny. This contract supersedes retired navigation and architecture instructions. Historical decisions remain in Git.

## Editorial authority
- Explain AI-assisted writing once on About under “How we use AI”. Keep the Looking Back introduction. Do not repeat writing notices on articles, cards, reading views or share images. Preserve illustration labels, source credits and signed work.
- Retain the publication byline and author metadata for assisted writing. Use the existing format rules, including `aiAssisted` for assisted Matchday and Match Revisited pieces and `assistedAnalysis` for assisted Analysis. Keep the Trophy Room reading and keepsake credits as The Liverpool Brief.
- Never research, write or publish articles independently, and never set up automated content production or publishing.
- Publish only articles Denny has developed and explicitly approved. Do not rewrite, summarise or alter published text without approval.
- The automatic History publishing authority of 1 October 2026 is revoked. The three scheduled GitHub workflows are disabled and must stay disabled.

## Navigation
The masthead links home. The five sections are The Magazine (/magazine), The History (/looking-back), The Matches (/matches), The People (/people) and My Liverpool (/my-liverpool). Use lib/navigation.ts for navigation, lib/content/sitemap.ts for indexable pages and next.config.ts for redirects. Keep reader data local. The home cover leads with original writing. About is in the masthead. Site search at /library/research accepts catalogue terms, passages, dates and tools. Keep the existing /library, Finder and results addresses.

Articles provides All, Opinion, Matchday, Features and Football Observed collections, with Analysis also available when published. Football Observed is Denny’s weekly general-football column, reached through The Magazine and Articles category navigation (the category row leaves out its own Football Observed tab on the Football Observed page) at its preserved `/regan-on-football` URL. It uses existing Opinion articles tagged exactly `regan-on-football`, with canonical `/articles/[slug]` URLs. Editions are organised automatically from approved content; there is no automated writing, scheduling or publishing. Occasional opinion pieces also sit on that page, tagged `football-observed-opinion` as well; they are not weekly editions. See `docs/regan-on-football.md` for the publishing contract.

## Architecture
Next.js App Router; local Markdown with YAML frontmatter validated by Zod.
- Articles: `content/articles/liverpool/*.md` → `/articles/[slug]`, `category: Opinion | Analysis | Matchday`. Analysis supports GitHub-flavoured Markdown tables and images/charts under `public/`.
- Team news: factual Liverpool squad updates, injuries, suspensions, availability and pre-match selection news go in the Matchday category (`category: Matchday`, ideally with `matchType` and `fixture` as in `docs/matchday.md`). **There is no Team News category**; the schema rejects it and the build fails if any article uses it. Do not reclassify other existing articles or publish pending drafts without explicit editorial approval.
- Matchday: pieces tied to one fixture use `category: Matchday` with `matchType` (Preview, Report, Opinion on a match) and a `fixture` (opponent, date, competition, venue). `/matchday` groups them by fixture. Opinion is unchanged. See `docs/matchday.md`.
- Retained earlier pieces: `content/archive/liverpool/*.md` → `/archive/[slug]`. They list as Opinion (`editorialMode: opinion`) or History (`editorialMode: factual`).
- Calls: articles may carry an optional `calls` list of predictions, each with `claim` (one sentence quoted word for word from the article; the build fails otherwise, ignoring only bold/italic markers), `status` (`open`, `right` or `wrong`) and an optional one-sentence `note` explaining the verdict. `/calls` collects them automatically, newest article first, and is linked in the footer. Only Denny decides a call's status.
- Player tags: articles and retained Archive pieces use an optional `players` list of slugs for the Liverpool players a piece is mainly about (not every name mentioned). Display names live in `content/players.json`; an unknown slug fails the build. Tag every new article. `/players/[slug]` lists a player's articles newest first and exists only once a player has 3 or more tagged articles; tags show at the foot of each article, linked when the player has a page. This is not the retired History `playerIds` field and has no History pages.
- Continue reading uses lib/content/related.ts. Use existing players and opponents IDs for central subjects only. Reuse season-names.json IDs for the same person. Keep the article-collection threshold and use /players#id only for an existing directory entry. Documentary subjects live in lib/content/series-subject.ts. Preserve multi-season scope where applicable.
- Other retired History relationship fields (`playerIds`, `relatedMatches`, `competitionIds` and so on) are still ignored; do not add validation or features that use them.
- The newsletter (Sender) is shown only when its public configuration is present; see `docs/newsletter-signup.md`.
- Social previews are generated automatically from article metadata/body by the existing image routes. They use a shared 1200 × 630 editorial design and reuse suitable local photographs already approved for article/social publication, with a typography fallback. No per-article social graphic or new frontmatter is required. Preserve image rights and article canonicals; see `docs/social-previews.md`.

## Headlines
All headlines (`title` fields) are sentence case: capitalise only the first word of each sentence and proper nouns (player, club, competition and place names, plus nicknames such as "Big Ron" or "Reds" and abbreviations such as "FSG"). When correcting a headline, change the `title` field only, never the slug or URL.

## Verification
Use Node 22.18+ or 24 and npm ci. Run npm run validate, npm test, npm run lint, npm run build and npx tsc --noEmit. Start the production build on loopback and run npm run check:links -- http://127.0.0.1:3000 and BASE_URL=http://127.0.0.1:3000 node scripts/verify-football-observed.mjs. See docs/foundations.md for preservation, citation checks and the review checklist.

## Working agreement
Explain important architecture choices. Do not deploy to production without Denny's explicit approval. About copy is provisional for Denny's review; do not rewrite it unprompted.

Prior publication approvals cover only the named releases. Preserve the scope of sensitive-topic approvals. Obtain Denny’s approval by name for new coverage of Hillsborough or Heysel. Scheduled workflows stay disabled.

## On This Day
- `date` is the anniversary of the event in the current year; the week it falls in goes live together on the Monday. There is no quota; days without a strong story have nothing.
- Pieces are approved once a week, a week in advance. Approved pieces go in `content/looking-back/[slug].md`; merging the pull request is Denny's approval. Each file is validated by the strict `LookingBackSchema` (no sources field; attribution stays in the prose).
- A piece goes live by itself at midnight Europe/London on the Monday of the Monday–Sunday week its `date` (its anniversary) falls in, so the whole week appears together on the Monday (changed 5 November 2026 at Denny's request; before that each piece waited for its own date), and stays on the site permanently. No new deploy is needed: the collection pages, image route and sitemap revalidate hourly. Individual On This Day stories check visibility per request so an earlier 404 cannot leave a newly live story marked noindex. On production, pieces not yet live appear nowhere (list, page, image or sitemap) and their URLs return 404. On previews and locally they show with a "Scheduled for [the Monday its week goes live]" banner for review.
- This date-gated display of already-approved files is the only scheduled publishing on the site. Do not add workflows, cron jobs, AI writing or any other automated publishing.
- Unapproved drafts live in `docs/looking-back-drafts/`, which the site never reads.

Keepsakes carry the byline "The Liverpool Brief", never Denny's name. The AI disclosure lives on the About page only; never add it to keepsakes, their template or their image.

## The History
- Biographies: `content/biographies/[slug].md` → `/looking-back/biographies` (index grouped by decade, oldest first) and `/looking-back/biographies/[slug]`. Strict `BiographySchema`: `title`, `slug`, `date` (publication date), `historicalPeriod` (the years, e.g. "1938–1961"), `decade` (e.g. "1950s"), `excerpt`, optional `role` (shown in the header dateline) and body. Keep attribution inline. Additional record links are separate from frontmatter.
- Series: `content/series/series.json` lists each series (`slug`, `title`, `totalParts`; the first is "Klopp's Liverpool", 13 parts); each part is `content/series/[seriesSlug]/[slug].md` with strict `SeriesPartSchema` (`seriesSlug`, `partNumber`, `title`, `slug`, `date`, `excerpt`, body). Pages are generated from the files: `/looking-back/series`, `/looking-back/series/[series]`, `/looking-back/series/[series]/[slug]`. Use the total from the definition, and resolve references through lib/content/references.ts.
- Going live uses the Looking Back rule, in one shared module (`lib/content/go-live.ts`): a piece goes live at midnight Europe/London on the Monday of its week and stays visible. On production, pieces not yet live appear nowhere (indexes, pages, sitemap); previews and local show them with a "Scheduled for" banner. Pages revalidate hourly. This is the only timing in History; nothing publishes on a timer.
- The scheduled History publishers (the three GitHub workflows) stay disabled. Do not add workflows, cron jobs, AI writing or automated publishing to History.
- Content is only what Denny pastes and approves. Never invent a biography or series part or add placeholder content. Test data lives in `tests/fixtures/history/` and is never read by the site.
- Public sections, shortcuts and utilities live in lib/navigation.ts. Retain every published article address.
- **On This Day** is the reader-facing name of the short weekly pieces (renamed from "Keepsakes" on 7 November 2026; content stays in `content/looking-back/`). `/looking-back/on-this-day` shows only pieces whose `date` (the anniversary) falls in the current Monday–Sunday week, Europe/London, in date order, with "Previous weeks →" to `/looking-back/on-this-day/previous` (every earlier week, newest week first). Previews and local also list later weeks under "Coming up (preview only)". `/looking-back/keepsakes` 301s to `/looking-back/on-this-day`. Individual pieces keep `/looking-back/[slug]`; their slugs may not be `on-this-day`, `keepsakes`, `biographies`, `series` or `features`.
- Old `/history`, `/history/biographies[/slug]` and `/history/series[/series[/slug]]` URLs 301 to their `/looking-back/...` equivalents; any other `/history/*` goes to the hub, except the removed old sub-sections, which still go home.
- The series length lives in one place: `totalParts` in `content/series/series.json` (Klopp's Liverpool: 13). Every "Part N of X" label reads it.

## History article template — 7 November 2026

At Denny's request every Looking Back piece uses one shared template, `HistoryArticle` (`app/components/HistoryArticle.tsx` with `history-article.css`): On This Day pieces (`/looking-back/[slug]`), Biographies, Series parts and the factual Archive pieces (Features, at `/archive/[slug]`; Archive opinion pieces keep the modern article layout). Football Observed, Opinion and every current-day article keep the modern style and never use it.

- **Typefaces (7 November 2026, at Denny's request):** every Looking Back page, from the hub through the index pages to each piece, uses The Back Pages fonts: Old Standard TT bold for headlines, IM Fell English for text and its true small caps for labels (`app/components/history-fonts.ts`). They load only on Looking Back: through `app/looking-back/layout.tsx` and `HistoryArticle` (for Features at `/archive/[slug]`). The site header, Football Observed and every current-day article keep Source Serif and Geist.
- Preserve the current light and night palettes in app/globals.css, app/edition.css and the article styles. Check both modes at enlarged text size. Load the historical typefaces on demand.
- Top to bottom, in a centred 640px column: back link between hairlines ("Back to this week's On This Day →", "Back to Biographies →", "Back to [series] →", "Back to Features →"); red kicker; centred serif headline; On This Day scoreline when present; the excerpt as an italic standfirst; byline where one already existed ("By The Liverpool Brief" on On This Day, "By Denny Regan" on Features); dateline between hairlines (event date where one exists · type · read time at 225 words a minute); left-aligned body, no hyphenation, old-style numerals, one red three-line drop cap on the first paragraph and no other ornaments.
- Kickers come from existing frontmatter (`lib/content/history-article.ts`): On This Day, the competition from the end of `dateline` up to the first comma, plus the `eventDate` year; Biography, "Biography · `decade`"; Series, "[title] · Part N of X"; Features, `decade` (the Archive schema reads it).
- Foot: a hairline, then On This Day "← Previous" / "Next →" (by anniversary date) and "Previous weeks →"; Series "← Part N" / "Part N →" (hidden when absent) and "All parts →"; Biographies and Features a link back to their list. The share button, Features player tags and the On This Day "Download image" link stay.
- Change the look in the template only; never style these pages file by file.


## Match Revisited — 9 November 2026

Match Revisited uses the strict schema in lib/content/types.ts, the usual approval and visibility rules, and /looking-back/match-revisited/[slug]. Follow docs/match-revisited.md. The planning list never appears on the site. Keep the editorial headline visible. Browser titles include the opponent, event year and competition.

## Seasons
Store one validated record per season in content/looking-back/seasons/YYYY-YY.json. Use lib/content/seasons.ts and content/looking-back/season-names.json. Public claims resolve to sourceIds. Never render researchNotes. Derive reverse links from published records. A missing full season must not create a page. Keep early summaries until the full season displaces them. The retired content/history system remains retired. Its legacy redirects are maintained in next.config.ts.

## Season map — 12 November 2026

At Denny's request a season can have an interactive map at `/looking-back/seasons/[season]/map`: every game a pin on a vintage printed map, with the journey drawn game to game in date order. The first is 1976–77 (62 games, 8 key games). Built from Denny's brief and files in `docs/seasons/` (the brief, the season data and the key-game write-ups; the site never reads that folder).

- A season has a map only when `content/looking-back/season-maps/[season]/` exists: `games.json` (Denny's season data file, unchanged), `map.json` (which games are key and what each opens) and `write-ups/*.md` (one file per piece). `lib/content/season-map.ts` validates them.
- The existing map contains five write-ups already served in the approved baseline. Preserve them verbatim. Their original draft designation does not authorise any new copy. Obtain Denny’s explicit review before changing or adding text.
- **Internal notes never show:** the figure list and check notes at the bottom of the write-ups file, the `flags`, referee and half-time fields, and any attendance whose flag says "unresolved". The build fails if a write-up file contains the figure list.
- A key game links to its Match Revisited piece only once that piece is visible under the normal go-live rule.
- No map library or tile service: the base map is drawn once from Natural Earth data by `scripts/build-season-map.mjs` into `lib/season-map/base.json`. One season per page; no season-map index, accounts, comments, sound or autoplay.

See `docs/season-map.md`.

### How Liverpool Played

Keep the four retained Archive files unchanged. Only approved factual staff studies use content/how-liverpool-played/[slug].md and the shared /archive/[slug] reader. Use ArchiveFeatureSchema with strand "How Liverpool Played", editorialMode "factual", title (the football question), historicalPeriod, one-sentence excerpt, London publication date, slug and one to three distinct reading paths to published biographies or Match Revisited articles. Check both directions before publication. Only use existing player IDs. Supply season for a single campaign and omit it for a cross-era study. Omit historicalEventDate unless one event is the subject. Keep future drafts outside the site. Staff credit follows the strand, with writing disclosure on About.
