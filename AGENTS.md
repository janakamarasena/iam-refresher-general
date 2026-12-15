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

## Editorial standard

- Use a concise **Overview** that explains the problem, mechanism, and key distinction. Use expandable examples or **Background notes** for detail; provide a descriptive subtitle where it helps readers decide whether to expand. Add **Related use case** when the link is meaningful. The SD-JWT and SD-JWT VC topic is a useful example of the annotated-reference pattern.
- Under **Read with purpose**, say in one line what each link adds. Where useful, mark a **Targeted** section and what to look for, or give a **Skim** cue. Prefer precise section links over a generic instruction to read an entire spec.
- Check primary sources (e.g. RFC Editor, IETF Datatracker, OpenID Foundation, W3C, NIST, official project/spec pages). Verify links, versions, and status before updating claims. Distinguish published standards, working group drafts, individual proposals, implementation guidance, and archived or replaced material. Record source-check dates only for sources actually checked; a site release date is not a verification date. Keep useful historical context labeled as such.
- Use examples to clarify protocol behavior. Label illustrative assumptions and avoid presenting prototype behavior as normative. Keep public copy independent of internal processes, private material, or conference-specific instructions.

## Source and compatibility

- In this GitHub repo, edit `curriculum.json` for topics, resources, phases, Frontier, journeys, topic enhancements, and release notes. The main lists are `p0`, `overlays` (P1), and `depth` (P2). Reuse canonical IDs in `resources` and cross-references; review topic IDs, priorities, phase placement, and journey links together.
- `template.html` owns layout and shared styling; `general-ui.js` handles navigation, filtering, resources, and progress. `topic-enhancements-ui.js`, `use-cases-ui.js`, `frontier-ui.js`, and their associated styles own their respective views. `build_site.py` builds `dist/`; edit source and rebuild rather than hand-editing generated output.
- Preserve persistent IDs and the browser storage contracts (`iam-refresher-general-v1`, `iam-refresher-theme-v1`). Keep completion, notes, imports/exports, legacy progress compatibility, and topic/journey return state working. Saved progress is origin-specific; use export/import when switching hosts. A schema or ID change needs an explicit migration.
- Retain a public, static, framework-free site: no login, server, database, analytics, or new runtime dependencies by default. The main HTML should work offline; external readings require a connection. Keep URLs compatible with the GitHub Pages project subpath. Escape rendered content, keep secrets and private artifacts out of this public repo, and respect source licensing.

## Verify and publish

1. Start from the latest `main` and check for concurrent or local changes. Keep changes scoped. Preview locally before publishing when useful; pushing `main` starts the Pages deployment.
2. From the repo root, run `python3 build_site.py` and `node test_general.cjs` for site changes. Commit the rebuilt `dist/` with its source when the output changes. For a user-facing change, update `edition` and the changelog when appropriate and validate affected counts, navigation, links, and reading labels.
3. For UI changes, check mobile and desktop, both themes, keyboard and focus behavior, filter reset, and relevant return navigation. For data changes, check resource/topic references and legacy progress compatibility. Recheck standalone HTML and import/export when changing build or storage behavior. Report what was tested and any limitations.
4. GitHub Pages is the public share URL: https://janakamarasena.github.io/iam-refresher-general/. The workflow in `.github/workflows/deploy-pages.yml` rebuilds, tests, and deploys `dist/`. After an authorized push, verify the workflow and live result before claiming publication. Keep Janak as primary commit author and append the exact trailer `Co-authored-by: Codex <noreply@openai.com>` for agent contributions.
5. A separate ChatGPT Sites build has also been maintained in Work Mode. If working there, its generators and source audits produce the public snapshot; run that checkout’s preservation validation and use its `export_public_source.py` before syncing. Review the export against newer GitHub changes and preserve GitHub-only files, including this guide and the deployment workflow. A GitHub push does not update the mirror. Do not overwrite one edition with a stale snapshot or assume both hosts need every change.
