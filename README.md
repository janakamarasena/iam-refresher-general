# IAM Refresher · General Edition

A reference library for identity and access management standards. Browse topics
by priority or area, explore five interactive use cases, and follow emerging
work in Frontier. Find **All resources** and **Changelog** in the footer.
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

Publish the contents of `dist/` to any static host. The site has no server,
sign-in requirement or database. Progress and notes stay in each browser.
Use **Export progress** and **Import** when moving between browsers or URLs.

The MIT license covers the original site code and original learning material
in this repository. Linked specifications, papers, documentation and any
third-party excerpts remain under their respective terms.
