# Matchday

Matchday is an article category for pieces tied to a single fixture. Opinion is unchanged and stays for pieces not tied to one game. Matchday pieces are ordinary files in `content/articles/liverpool/` at `/articles/[slug]`, and they also appear in Articles > All. The Matchday page (`/matchday`, in the Articles category row next to Opinion) groups them by fixture, newest fixture first.

## Matchday editorial rule

Before matchday, collect verified facts only. Do not write a preview, even as an unpublished draft. Write and publish a preview only on the fixture’s own calendar day in Europe/London, before verified kick-off. Recheck the fixture and the latest press conferences first. Use verified remarks from either manager where useful. Never backfill a preview. Never write or publish a report until full time is confirmed. Preserve Denny’s own writing and byline.

For a confirmed cup week without a fixed date, use `weekCommencing` (Monday) and `round`. Leave `date` and `kickoff` absent until confirmed, then remove the week and retain the same ID. Mark provisional league slots with `provisional` until confirmed. Recheck all changes against the club and competition. The homepage retains the fixture throughout its London matchday and links separately to the latest published report when it covers another game.

## Adding a piece

Use one entry in `content/fixtures.json` for each verified competitive first-team game. Keep its ID and `/matches/[id]` URL even when a game moves. Use the exact league opponent name where available. Omit unknown dates, grounds or times. Kick-off requires an ISO timestamp with offset matching the London date. Neutral is a distinct venue. When postponed, remove the kick-off and mark `postponed` until rescheduled.

For new writing, use `category: Matchday`, `fixtureId` and the applicable `matchType`. Keep publication dates separate. Set `aiAssisted: true` on assisted previews and reports for the publication byline and author metadata. Keep the writing disclosure on About under “How we use AI”. Keep drafts outside the site. Check the fixture again before publication. Never first publish a preview after kick-off. Leave a published preview available at its own URL. Only mark `completed: true` after verified full time. Only then add a checked report. For the approved homepage result and completed Match Centre, use the optional `finalScore` on that completed fixture only after verifying full time against the official result. Use home–away order with an en dash. Keep results out of previews. Without a verified score the link remains available without a score. The report leads automatically. No scheduled publishing.

Existing inline fixtures remain supported:

```yaml
category: "Matchday"
matchType: "Preview"        # Preview | Report | Opinion on a match
fixture:
  opponent: "Arsenal"
  date: "2026-11-01"        # the match date, not the publication date
  competition: "Premier League"
  venue: "Home"             # Home | Away
```

`date` stays the publication date. For unregistered fixtures, pieces with the same opponent on the same fixture date group together; within a group they run Preview, Report, Opinion on a match. The heading is built from the fixture, home side first ("Liverpool v Arsenal, Premier League, 1 November 2026"; away games read "Arsenal v Liverpool, ...").

## Behaviour notes

- `matchType` and `fixture` are optional. A Matchday piece without a fixture appears under "Other Matchday pieces"; without a type it simply shows no type label.
- A misspelt `matchType`, an incomplete `fixture` or a `venue` other than Home/Away fails the build, like any other invalid frontmatter.
- The homepage keeps its editorial lead. A separate Match Centre invitation follows it.
- Team news (squad updates, injuries, availability) also goes in Matchday; there is no separate Team News category. Such a piece needs no `fixture` or `matchType` and then appears under "Other Matchday pieces".
