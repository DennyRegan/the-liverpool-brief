# Automated check register

[Handbook](README.md) · [Workflow](../../.github/workflows/quality.yml) · [Existing release and recovery checklist](../foundations.md)

Run from the repository root with Node 24 and a clean lockfile install. CI checks pull requests and pushes to main and codex/** branches. It has read-only repository permissions, no production credentials, no scheduled trigger and no publishing step. No paid service or AI call is involved. Required status checks in GitHub branch protection are a separate owner decision.

## Reproduce the workflow

```sh
npm ci
npm run validate
npm test
npm run lint
VERCEL_ENV=production npm run build
npx tsc --noEmit
npx playwright install chromium
bash scripts/check-production.sh
```

Linux CI installs Chromium with --with-deps. The build downloads the existing web fonts. Use identical newsletter settings for build, server and checks. CI exercises the unconfigured build and tests both configuration branches with fixtures. The shell script owns its loopback process, defaults to port 3187 and stops on exit. Override PORT for conflicts. Run the checks below individually against a production-mode server using its actual port.

| Entry point | What it checks | Disposition |
| --- | --- | --- |
| npm ci | Lockfile reproducibility | Stop on installation failure |
| npm run validate — [collection](../../scripts/check-collection.mjs) and [helpers](../../scripts/quality.mjs) | Calls the existing loaders for Markdown, series, season records, league games and maps. Checks strict fields where defined, filename/slug, calls, known player/opponent, person, competition, source and related season references, consecutive seasons, repeated tags, blank fields and duplicate paths | Errors stop. Repeated prose, optional excerpts and incomplete Matchday grouping go to review |
| Same audit, fixtures | Duplicate date and opponent within a dataset, rival IDs, European campaign membership, Liverpool-first scores across league, cup, Europe, maps and live Match Revisited, duplicate reports and early position agreement | Contradictions stop for investigation. Check exceptional dates, half-time figures, missing comparison records and campaign boundaries manually |
| Same audit, reading | Connected pieces in sitemap, evidence destinations, opponent indexing, linked evidence and recommendations | Invalid destinations stop. Missing suggestions or evidence prompts require judgement |
| npm test — [all test files](../../tests) | Node runs every tests/*.test.mjs. Content, publishing, fixtures, series order, London visibility, retention, calls, history connections, evidence, league arithmetic, European aggregates, statistics, managers, timeline, maps, player directory, journeys, search, navigation, homepage, reader state, sharing, social cards, newsletter, robots, sitemap, preparation of blind drafts and QA regression cases | Any failed assertion stops. Inspect the failing named test. Keep historical fixtures independent of the implementation |
| npm run lint | Repository ESLint rules including Next and React | Errors stop |
| npm run build and npx tsc --noEmit | Production compilation, static generation, route and data loading, generated and project types | Either failure stops |
| npm run check:links -- http://127.0.0.1:3187 | [Crawler](../../scripts/check-public-links.mjs) compares exact sitemap URLs to public selectors, checks status, unique canonical, title, description, h1, social image origin and response, internal anchor destinations and supported fragments, including interactive states | Broken targets or metadata stop. Review pages unreachable from home via rendered sitemap links. A client-only path may be intentional |
| BASE_URL=http://127.0.0.1:3187 node scripts/verify-football-observed.mjs | Column navigation, homepage separation, editions, contents targets, article membership and canonical URLs | Assertion failures stop |
| BASE_URL=http://127.0.0.1:3187 npm run check:browser | [Chromium and axe](../../scripts/check-browser.mjs) at 320 and 1440 CSS pixels on home, History and the 1976–77 season. Checks keyboard skip-link order, menu opening, Escape focus return, section count, navigation, Back, page exceptions, headings and horizontal overflow | Functional errors and serious or critical axe violations stop. Review lesser findings in logs |
| npm run validate -- --external | On main pushes only, combines existing citations and rendered web links from the crawler. Deduplicated HEAD requests, manual redirects, 6.5 second timeout per request and a pause between requests. No PR-controlled external probes | Advisory step capped at 18 minutes. Partial output is incomplete. Check 404/410, redirects, timeouts and blocks manually. A successful response cannot establish accuracy |

For a trusted local revision, export QA_EXTERNAL_FILE to a **new** private file path outside the checkout before running the production script and external check in the same shell. Without it the external command checks the citation set only. Append --limit 10 for a sample. Keep reports private. CI streams non-success results to the log as they arrive.

## Boundaries and exceptions

The crawl follows rendered links, with dedicated rules for known interactive fragments. It cannot evaluate every JavaScript state, query string, image right, historical claim, remote redirect or assistive technology combination. A missed suggestion differs from a page that no reader can reach from home. Browser checks sample three templates. Complete the phone, desktop, screen reader, increased type, night mode, map, search, saved reading and recovery checks in foundations before release.

For discrepancies preserve the failing input and expected result. Identify the dataset, match, scope, score convention and original evidence. Date-based comparisons assume a single relevant match per day. Check replays, separate teams, awarded games, delayed seasons and penalties before drawing conclusions. If an exception is genuine, document its scope and evidence privately and add a focused regression case. Never relax a whole rule or edit historical records to obtain a green run. Send historical questions to the Independent Editor & Fact-Checker. The Senior Engineer fixes technical defects and repeats the failed check and full suite before recommending release.

The private preservation command, imports, map generation, development server and draft preparation are operational tools. CI does not invoke them to regenerate records, write drafts or create editions.
