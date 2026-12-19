# AGENTS.md

## What this site is for

IAM Refresher · General Edition is a public reference library for people who already know IAM fundamentals and want to catch up on newer standards, see how they fit into real systems, and know what to read next. It grew out of conference preparation, but serves readers independently of any event or employer. The intended horizon is roughly the last two years, plus older material when needed to understand a newer development. Treat that as an editorial focus rather than a rolling rule that removes useful references.

Optimize for a reader who has limited time: explain the point up front, let them choose how far to drill down, and show where they can verify it. Keep this a library, with optional progress tracking. Avoid lessons, exercises, required study paths, and internal audit language in the interface.

## Product decisions to preserve

- **Topics** is the main view. **P0** is the primary set, P1 adds context, and P2 offers optional depth. Preserve the priority filters, topic blocks with an **All** reset, search, and the P0 completion circle. Changing the taxonomy requires an editorial reason.
- **Use cases** connects standards through concrete flows. Existing journeys cover secure application sessions, credential-backed onboarding, employee provisioning and offboarding, agent delegation across services, and multi-tenant report authorization. Explain who does what, trust boundaries, decisions, and failure paths. Distinguish the chosen path from optional, background, and alternative standards. Link to relevant topics and preserve the reader’s place on return. Prefer a stable, side-by-side diagram and explanation where space allows; stack them on narrow screens. Avoid animated connectors.
- **Frontier** tracks emerging work separately. Show what it is, why it matters, how mature it is, and where to follow it. Keep the block layout and clear status labels. Move a topic into the main reference only when justified; proposals and drafts can be useful without being definitive.
- **All resources** is the full index, separate from the default topic experience. Keep it and **Changelog** in the footer alongside **Download standalone HTML**. Keep **Key reading** badges as editorial signals; there is no fixed quota or separate key-readings menu. Derive counts from the data and verify what each count represents.
- Keep the General Edition palette, light/dark behavior, and responsive layout. NextGen is parked. The experimental Google Chat share route was removed; keep the existing homepage preview metadata unless asked to change it. Do not promise that any chat app will render a preview.
- Cover authorization foundations, decision and enforcement points, and access models at refresher depth. The standalone **Authorization in Depth** idea is separate; do not make it a prerequisite or silently merge its scope into this library.

## Atlas interface

- The GitHub source is the starting point for ongoing work. The Atlas prototype supplied the visual design. This repo owns the library content, renderers, tests and build.
- Keep Topics as one ordered, grouped list. Open entries inline with a shaded surround and a readable central column. Keep multiple entries open, allow direct jumps to a reading or example and restore the prior filters, nested disclosures and reading position on return from a linked use case or brief. Keep completion and bookmarking independent.
- Reuse the six area colours across Topics, Use cases and Frontier in both themes. Use the flat medium-weight person and circular arrow in `brand-icon.svg` for the masthead and favicon. Keep the artwork static.
- Keep the text-only **Frontier** control beside **P0**, **P0 + P1** and **P0 + P1 + P2**. The top navigation also includes **Frontier** with the sparkle vertically centred after the label. The sparkle inherits the text colour in every state.
- Keep Frontier cards in source order. Expanding a card should move only later cards in that column. Verify three, two and one column layouts. Keep the questions, sources, maturity, explanation, evidence guide and venues reachable.
- In Use cases keep Overview, Standards and Failures available for each step. Honour a journey's specification URL override before using the resource default. Preserve the worked examples and the stage associated with each failure.
- Keep progress, import, export, print, group navigation and the browsing guide in the progress dialog. The standalone download contains the public library. Personal state travels separately in the progress export.

## Editorial standard

- Use a concise **Overview** that explains the problem, mechanism, and key distinction. Use expandable examples or **Background notes** for detail; provide a descriptive subtitle where it helps readers decide whether to expand. Add **Related use case** when the link is meaningful. The SD-JWT and SD-JWT VC topic is a useful example of the annotated-reference pattern.
- Under **Read with purpose**, say in one line what each link adds. Where useful, mark a **Targeted** section and what to look for, or give a **Skim** cue. Prefer precise section links over a generic instruction to read an entire spec.
- Check primary sources (e.g. RFC Editor, IETF Datatracker, OpenID Foundation, W3C, NIST, official project/spec pages). Verify links, versions, and status before updating claims. Distinguish published standards, working group drafts, individual proposals, implementation guidance, and archived or replaced material. Record source-check dates only for sources actually checked; a site release date is not a verification date. Keep useful historical context labeled as such.
- Use examples to clarify protocol behavior. Label illustrative assumptions and avoid presenting prototype behavior as normative. Keep public copy independent of internal processes, private material, or conference-specific instructions.

## Source and compatibility

- In this GitHub repo, edit `curriculum.json` for topics, resources, phases, Frontier, journeys, topic enhancements, and release notes. The main lists are `p0`, `overlays` (P1), and `depth` (P2). Reuse canonical IDs in `resources` and cross-references; review topic IDs, priorities, phase placement, and journey links together.
- `template.html` defines the page shell. `atlas.css` and `responsive.css` provide the layout, theme colours and responsive rules. `atlas-art.js` supplies inline icons and artwork. `atlas-ui.js` renders Topics, shared controls, saved topics and the progress dialog. `general-ui.js` handles navigation, filtering, resources and progress. `general-theme.js` applies the theme.
- `topic-enhancements-ui.js`, `use-cases-ui.js`, `frontier-ui.js` and their associated styles own their respective views. `build_site.py` embeds the data, styles, scripts and local fonts with their licence notices into `dist/index.html`. Hosted builds use the same renderer with separate hashed JS and CSS assets and a prebuilt standalone download. Keep the hosted HTML compact and the Open Graph fields near the top. Edit the source and rebuild.
- Preserve persistent IDs and the browser storage contracts (`iam-refresher-general-v1`, `iam-refresher-theme-v1`). Keep completion, notes, imports/exports, legacy progress compatibility, and topic/journey return state working. Saved progress is origin-specific; use export/import when switching hosts. Bookmarks use a separate key, `iam-refresher-saved-v1`, and an optional `saved` field in schema 1 exports. Import merges positive flags, fills empty notes and keeps existing local text on conflict. A schema or ID change needs an explicit migration.
- Retain a public, static, framework-free site: no login, server, database, analytics, or new runtime dependencies by default. The main HTML should work offline; external readings require a connection. Keep URLs compatible with the GitHub Pages project subpath. Escape rendered content, keep secrets and private artifacts out of this public repo, and respect source licensing.

## Preserve library content

For UI changes, compare both the structured data and what readers can reach in the rendered site. A matching count alone can hide a dropped explanation, a missing question or a link that points at a different document. Treat any unexplained omission as a release blocker.

For the Atlas migration run `node test_preservation.cjs` from a checkout containing commit `f0fcfffd7322ab6f9f22d1567b8a9c01aec924b3`. The test compares the original published HTML with the local build, including content inside disclosures and tabs. See the README for the alternative file argument. The comparison is pinned to v1.33. Future approved editorial updates can change that inventory. Document the intended changes, compare against the then-current base and review the differences before updating any baseline. Never regenerate the expected content from the candidate alone.

## Verify and publish

1. Start from the latest `main` and check for concurrent or local changes. Keep changes scoped. Preview locally before publishing when useful; pushing `main` starts the Pages deployment.
2. From the repo root, run `python3 build_site.py` and `node test_general.cjs` for site changes. Commit the rebuilt `dist/` with its source when the output changes. For a user-facing change, update `edition` and the changelog when appropriate and validate affected counts, navigation, links, and reading labels.
3. For UI changes, check mobile and desktop, both themes, keyboard and focus behavior, filter reset, and relevant return navigation. For data changes, check resource/topic references and legacy progress compatibility. Recheck standalone HTML and import/export when changing build or storage behavior. Report what was tested and any limitations.
4. Share https://iam-refresher.byj3k.xyz/ (Cloudflare Workers, automatic builds from main). GitHub Pages remains a live mirror at https://janakamarasena.github.io/iam-refresher-general/. The workflow in `.github/workflows/deploy-pages.yml` rebuilds, tests, and deploys `dist/`. After an authorized push, verify the workflow and live result before claiming publication. Keep Janak as primary commit author and append the exact trailer `Co-authored-by: Codex <noreply@openai.com>` for agent contributions.
5. During the Atlas review, continue work on `atlas-redesign` and use its single pull request to `main`. Recheck any concurrent updates to `main` before merging. A push to the branch does not deploy Pages. Once merged, resume from the latest `main`.
6. A separate ChatGPT Sites build has also been maintained in Work Mode. A GitHub push does not update that mirror. If explicitly syncing from a Sites checkout, run its preservation validation and `export_public_source.py` when available. Review the export against GitHub and preserve newer changes, this guide and the deployment workflow. Avoid replacing the repository with an older snapshot.
