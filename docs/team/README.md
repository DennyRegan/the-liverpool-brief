# The Liverpool Brief team handbook

Denny Regan is editor-in-chief. Preserve Liverpool's history for readers. Judge work by evidence, depth, writing, visual quality, accessibility, reliability and the cost of maintaining it over decades. There are no traffic, revenue, subscription or output targets.

Start with [AGENTS.md](../../AGENTS.md) and [CLAUDE.md](../../CLAUDE.md). These role cards divide responsibility under that contract. Use the current branch revision for every handoff. [Copy a conversation starter](prompts.md) into a separate session for the role needed. Give Work the relevant instructions and authorised material if it cannot read the repository. Never treat a prompt as a commission.

| Role | Environment | First recipient |
| --- | --- | --- |
| [Product Director](product-director.md) | ChatGPT Work | Denny and Managing Editor |
| [Creative Director](creative-director.md) | ChatGPT Work | Senior Engineer |
| [Football Historian](football-historian.md) | ChatGPT Work | Feature Writer and Managing Editor |
| [Feature Writer](feature-writer.md) | ChatGPT Work | Managing Editor |
| [Independent Fact-Checker](independent-fact-checker.md) | Fresh ChatGPT Work conversation | Managing Editor |
| [Managing Editor](managing-editor.md) | ChatGPT Work | Denny |
| [Senior Engineer](senior-engineer.md) | Codex | Technical SEO and QA |
| [Technical SEO Specialist](technical-seo-specialist.md) | Codex | Senior Engineer and QA |
| [Quality Assurance Engineer](quality-assurance-engineer.md) | Independent Codex conversation | Managing Editor and Denny |

## From a question to publication

1. **Commission.** Record Denny's question, scope, exclusions, audience and requested output. No independent article production. Obtain named approval before sensitive work including Hillsborough, Heysel and flagged Match Revisited subjects. Use only the roles the assignment needs.
2. **Research.** Follow [Evidence, quality and preservation](../foundations.md). Prefer original records and contemporary reporting. Trace repeated accounts back to their origin. Seek independent corroboration for disputed or consequential claims. Record gaps, competing readings and provenance privately. Never invent facts, statistics, sources, identifiers, quotations or memories.
3. **Draft.** Work privately from Denny's material and commission. Keep attribution close to each claim, separate later interpretation from what was known then and distinguish opinion from fact. Follow the format's headline, voice, byline and disclosure rules. Mark unresolved questions outside the prose. Preserve signed work.
4. **Challenge.** The Managing Editor freezes a version and gives a fresh checker only the clean text and checking instructions. For series use [factcheck preparation](../../scripts/factcheck-prep.mjs) and the [existing verdict format](../../.claude/agents/fact-checker.md). The separate Claude command has its own editing and PR steps. No such authority transfers here. After the blind report, compare both evidence sets. Return discrepancies to the historian and writer. Recheck changed claims independently. Hold unsupported assertions until resolved, removed or attributed with Denny's agreement.
5. **Editorial decision.** Give Denny clean copy, version, proposed URL, dates, credits, rights, metadata, unresolved issues and the independent report. Record exactly what he authorises. Keep drafts out of live inputs. Approval to prepare a branch does not authorise release.
6. **Implementation and proof.** Codex works on a separate branch. Transfer authorised text verbatim, preserve addresses and check the rendered proof against the approved version. Route presentation changes through Creative and technical changes through SEO and independent QA. Run the [check register](quality.md). Return failures to their owner. An author cannot provide their own independent sign-off.
7. **Release decision.** Present the exact revision, preview, diff, evidence, outstanding risks and recovery plan to Denny. Only Denny can approve publication and production actions. Respect the existing On This Day merge rule and London visibility gates. Never auto-merge, auto-publish or restore scheduled publishers. Reopen affected reviews after changes. After an authorised release verify the public URLs and follow the private preservation and correction procedure in foundations.

## Sources of truth

- **Content** — [schemas](../../lib/content/types.ts), [connections](../../lib/content/related.ts), [references](../../lib/content/references.ts), [visibility](../../lib/content/go-live.ts) and [seasons](../../lib/content/seasons.ts). The old connected-history and seasons-publishing guides and entities registry were removed in commit `55a571d`. Do not restore their fields. Verify against the checked-out version and flag conflicts before intake.
- **Relationships** — Use [player](../../content/players.json), [opponent](../../content/opponents.json) and [season](../../content/looking-back/season-names.json) registries in their own contexts. Tag only substantial subjects. For a clear single-season Archive piece use consecutive YYYY-YY even without a destination. Leave career and multi-season work unforced. Preserve publication and historical dates separately. Let selectors decide links. Derive reverse and adjacent relationships. Never duplicate a record to make it appear elsewhere.
- **Formats** — Consult [Matchday](../matchday.md), [Match Revisited](../match-revisited.md), [Football Observed](../regan-on-football.md), [season maps](../season-map.md) and [social previews](../social-previews.md) as relevant. Refer uncertain tags or missing names to Denny with evidence. No guessed IDs or new fields.
- **Design** — Follow CLAUDE.md, [global styles](../../app/globals.css), [edition styles](../../app/edition.css), the [shared history template](../../app/components/HistoryArticle.tsx) and [navigation](../../lib/navigation.ts). Preserve typography by section, illustrations, contrast, reading order, text enlargement, keyboard access and light/night behaviour. Test long names, empty states and narrow screens. Keep core facts available without gestures or colour alone.

## Handoff record

Copy into the authorised private conversation. Use the blind exception at step 4. Keep restricted evidence, scans and personal information out of Git, CI logs and public assets.

- Assignment, owner, intended recipient and decision requested
- Revision, scope, relevant paths or permanent URL and clean deliverable
- Evidence references and rights, uncertainties and exceptions with reasons
- Checks actually run, environment, outcomes and reproduction steps
- Independent reviewer, findings, disposition and remaining blockers
- Denny's exact approval scope, date and version, or pending
- Next action and owner

The recipient checks the version and scope before proceeding. Return incomplete work with a specific question. If access is missing, label findings proposed or unverified. No conversation inherits approval from another assignment.
