# IAM Refresher · General Edition

[IAM Refresher](https://iam-refresher.byj3k.xyz/) is a reference library for identity and access management standards. Browse topics
by priority or area, explore eleven interactive use cases, and follow emerging
work in Frontier. Open any topic in place, save it for later or mark it reviewed.
The progress circle opens notes and progress tools, group navigation and a guide
to the priority levels. Find **All resources** and **Changelog** in the footer.
Open `dist/index.html` to use it offline. External readings still need an
internet connection.

## Edit and build

- Edit `curriculum.json` for topics, readings, examples, journeys and the changelog.
- The interface uses plain JavaScript and CSS. The build uses Python 3's standard
  library and produces a self-contained `dist/index.html`.

```sh
python3 build_site.py
node test_general.cjs
```

For a hosted build run `python3 build_site.py --web`, then `node test_general.cjs`.
Cloudflare Workers and GitHub Actions select this mode automatically. The
homepage puts preview metadata first and loads the same code and styles from
local assets. The separate `iam-refresher-general.html` download is self-contained.
Use the default build for the committed `dist/` files.

The canonical URL is https://iam-refresher.byj3k.xyz/. Keep the GitHub Pages
mirror compatible with its project path. The hosted build uses `brand-icon.svg`
for the SVG favicon. Keep its 32 px favicon, 180 px Apple touch icon and 192
and 512 px manifest icons in `assets/` in sync with the brand mark.
The link card uses the 1200 × 630
JPEG rendered from `assets/preview.html` and the existing Atlas artwork.
The hosted hero also uses a regular image for readers that select artwork
from the page. When changing `art()` in `atlas-art.js`, export it at 1240 × 530
on a transparent background as `assets/iam-fingerprint.png`. The offline
download continues to draw the same SVG without network requests.
Keep old preview image URLs available for cached links.

Publish the contents of `dist/` to any static host. The site has no server,
sign-in requirement or database. Progress and notes stay in each browser.
Use **Export progress** and **Import** when moving between browsers or origins.
Exports include bookmarks. Import accepts original schema 1 backups and
keeps existing local notes when the backup differs. Keep the backup if you
want to compare the two versions. **Download standalone HTML** saves the
public library without personal progress.

## Review the Atlas migration

Open the rebuilt `dist/index.html` directly in a browser. See [AGENTS.md](AGENTS.md)
for the design decisions, source layout and browser checks.

The following comparison is specific to the Atlas migration through v1.35. It expects the frozen v1.33 curriculum. The v2.0 standards refresh adds topics, references and journeys and updates draft status, so use the migration check on the earlier revision only.

```sh
node test_preservation.cjs
```

For a shallow checkout, obtain the original `dist/index.html` from
[the v1.33 baseline](https://github.com/janakamarasena/iam-refresher-general/blob/f0fcfffd7322ab6f9f22d1567b8a9c01aec924b3/dist/index.html)
and pass its file path as the first argument. The script checks the file's
SHA-256 before running either build.

The comparison checks the curriculum, topic order, text, link destinations
and key controls within each rendered section. It allows a new release entry
and updated edition metadata. It does not test external site availability.
Use this pinned check to review the migration. For later editorial changes,
review intended differences against the latest accepted content.

## Licences

The MIT license covers the original site code and original learning material
in this repository. Linked specifications, papers, documentation and any
third-party excerpts remain under their respective terms. DM Sans, DM Mono
and Lora are distributed under the SIL Open Font License. Their notices are
in [assets/fonts](assets/fonts/) and embedded in the standalone page.
