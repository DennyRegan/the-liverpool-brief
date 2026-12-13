# Season exhibitions

## Running this private build

Start at the repository root on Node 22.18 or newer. Use the normal project dependencies. The build and the server need the same environment. Stop other Next builds in this checkout before rebuilding, since they share .next.

```sh
export EXHIBITION_PREVIEW=private VERCEL_ENV=production
npm run build
npm run start -- --hostname 127.0.0.1 --port 3414
```

Open [the cover](http://127.0.0.1:3414/looking-back/seasons/1976-77/exhibition) or enter through the season page. Bind only to this computer. Never expose this server through a tunnel. VERCEL_ENV selects published archive content. A VERCEL deployment or missing preview flag disables the exhibition. The invitation is compiled into the season page at build time. The route is excluded from the sitemap and marked noindex. These controls are safeguards for local development. They do not provide authentication. The separate public build must run without EXHIBITION_PREVIEW.

## Decisions for maintainers

- Treat the original season, season map, results archive, European ties and published articles as the records of authority. lib/exhibition/season.ts checks the league sequence and joins those records for display. The existing biography and player directory stay in charge of identity links. Keep the original writing at its canonical URL. There is no duplicate editorial store for existing work.
- The reader, object viewer, evidence links and progress controls take data. The private route chooses which manuscript to send. It sends the index elsewhere, with only the featured gallery media for the collection or city. When reviewed chapters exist they determine the order. Until then the reading path uses existing work. Positions use the existing browser preferences and the exact chapter address. Clearing browser storage removes local progress.
- Use ordinary links for sharing and history. The view query chooses a room, id selects the work, match, date or person. The fixture index stores filter values in the URL. The map and league graph keep their existing fragment navigation. For chronological mode the server explicitly lists allowed fields and slices before sending anything. No article index, illustrations, rival scenarios or retrospective links travel with that request. An explicit exit returns to unrestricted history.
- Chart.tsx uses the same projected locations and base geography as the existing map. Arcs only connect venues. They do not represent actual travel routes or historical political boundaries. The textual list and the full season map provide alternatives. The race has its own [rules and limitations](race.md).
- [Intake contract](exhibition-contract.md) and [editorial handover](exhibition-handover.md) cover the separate candidate and manual release steps. Keep original packages, rights evidence, approved media, decision records and checksum manifests backed up independently. Confirm backups by restoring to a private checkout and running validation. Preserve source Markdown and data even if the rendering framework changes.

## Applying the work to another season

Start with a verified season and its numbered games, register of people, source IDs and competition returns. Compare the league sequence and review era-specific rules. Keep fixture numbering stable. Do not attach articles to a new campaign by date alone when there is any ambiguity. Reconcile the opponents, dates, explicit map links and article scope.

Keep the reader, Plate viewer, release checks and historical record components. Give each year a separate presentation and data adapter. The current gate, season title, European selection and article associations, cover month range, chart framing, city selection and May calendar are deliberate 1976–77 choices. Replace those at the boundary before enabling any other year. A season without a European campaign should omit those rooms. Check that a selected game number always leads to the same historical event. Give every added season independent tests of totals, eligibility, content preservation, spoiler boundaries and missing evidence.

## Before a future public release

Obtain separate approval for both content and deployment. Recheck actual media at high zoom on phones, transcripts, contrast, screen reader output, table semantics and archive licences. Remove development diagnostics and test shapes, review pending sections, configure public routing and canonical policy explicitly, then repeat the public crawl, metadata comparison and private checks. No deployment job or automatic publication has been introduced.
