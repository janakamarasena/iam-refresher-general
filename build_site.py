"""Render the static website and the single-file offline library."""
from pathlib import Path
import argparse
import base64
import hashlib
import html
import json
import os
from shutil import copyfile

PUBLIC_URL = 'https://iam-refresher.byj3k.xyz/'
SHARE_IMAGE = 'iam-refresher-atlas.jpg'
HERO_IMAGE = 'iam-fingerprint.png'
OFFLINE_FILE = 'iam-refresher-general.html'
DIST = Path('dist')
TITLE = 'IAM Refresher · General Edition'
DESCRIPTION = 'Explore identity and access management standards, real-world use cases and emerging protocols.'
IMAGE_ALT = 'IAM Refresher, General Edition. A reference library for IAM standards.'

def share_metadata():
    properties = {
        'og:title': TITLE,
        'og:description': DESCRIPTION,
        'og:url': PUBLIC_URL,
        'og:image': PUBLIC_URL + SHARE_IMAGE,
        'og:type': 'website',
        'og:site_name': 'IAM Refresher',
        'og:image:secure_url': PUBLIC_URL + SHARE_IMAGE,
        'og:image:type': 'image/jpeg',
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': IMAGE_ALT,
    }
    names = {
        'robots': 'max-image-preview:large',
        'twitter:card': 'summary_large_image',
        'twitter:title': TITLE,
        'twitter:description': DESCRIPTION,
        'twitter:image': PUBLIC_URL + SHARE_IMAGE,
        'twitter:image:alt': IMAGE_ALT,
    }
    return '\n'.join(
        [f'<title>{html.escape(TITLE)}</title>',
         f'<meta name="description" content="{html.escape(DESCRIPTION)}">',
         f'<link rel="canonical" href="{PUBLIC_URL}">']
        + [f'<meta property="{key}" content="{html.escape(value)}">' for key, value in properties.items()]
        + [f'<link rel="image_src" href="{PUBLIC_URL + SHARE_IMAGE}">',
           f'<link itemprop="primaryImageOfPage" href="{PUBLIC_URL + SHARE_IMAGE}">',
           f'<meta itemprop="name" content="{html.escape(TITLE)}">']
        + [f'<meta name="{key}" content="{html.escape(value)}">' for key, value in names.items()]
    )


def data_url(mime, path):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def styles():
    fonts = Path('assets/fonts')
    for notice in sorted(fonts.glob('*.txt')):
        yield '/*\n' + notice.read_text() + '\n*/'
    for path in sorted(fonts.glob('*.woff')):
        family, style = path.stem.split('_', 1)
        yield (f'@font-face{{font-display:swap;font-family:{family};font-weight:{style[:3]};'
               f'font-style:{"italic" if "Italic" in style else "normal"};'
               f'src:url({data_url("font/woff", path)}) format("woff")}}')
    for sheet in ('atlas.css', 'topic-enhancements.css', 'use-cases.css', 'responsive.css'):
        yield Path(sheet).read_text()


def asset(extension, contents):
    name = f'library-{hashlib.sha256(contents.encode()).hexdigest()[:12]}.{extension}'
    (DIST / name).write_text(contents, encoding='utf-8')
    return name


def render(data, web=False):
    scripts = ['atlas-art', 'general-ui', 'source-ui', 'general-theme', 'general-review',
               'frontier-ui', 'general-views', 'use-cases-ui', 'topic-enhancements-ui', 'atlas-ui']
    css = '\n'.join(styles())
    code = '\n'.join(Path(name + '.js').read_text() for name in scripts)
    curriculum = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<',r'\u003c')
    # Both renderings use the same markup, data, styles and application code.
    inline = (
        f'<script id="curriculum" type="application/json">{curriculum}</script>\n'
        "<script>\n'use strict';\nconst DATA=JSON.parse(document.getElementById('curriculum').textContent);\n"
        f'{code}\n</script>'
    )
    values = {
        'SHARE_METADATA': share_metadata(),
        'BRAND_ICON': Path('brand-icon.svg').read_text().strip(),
        'FAVICON': data_url('image/svg+xml', Path('brand-icon.svg')),
        'STYLES': f'<style>\n{css}\n</style>',
        'LIBRARY': inline,
        'HERO_ART': '',
        'NO_SCRIPT': '',
        'DOWNLOAD': '',
        'UPDATED': html.escape(data['edition']['updated']),
        'RESOURCE_TOTAL': len(data['resources']),
        'CASES': len(data['journeys']),
        'TOTAL': sum(len(data[k]) for k in ('p0','overlays','depth')),
        'P0_TOTAL': len(data['p0']),
        'P1_TOTAL': len(data['overlays']),
        'P2_TOTAL': len(data['depth']),
        'TOPIC_DESCRIPTIONS': ''.join(
            '<p><strong>' + html.escape(t['title']) + '</strong> ' + html.escape(t['description']) + '</p>'
            for t in data['topics']),
    }
    template = Path('template.html').read_text()

    def page():
        result = template
        for key, value in values.items():
            token = '__' + key + '__'
            assert token in result, token
            result = result.replace(token, str(value))
        return result

    DIST.mkdir(exist_ok=True)
    # Retain the previous image URL for messages that cached the old metadata.
    for filename in (SHARE_IMAGE, 'iam-refresher-preview.jpg', 'favicon.ico'):
        copyfile(Path('assets') / filename, DIST / filename)

    offline = page()
    if web:
        (DIST / OFFLINE_FILE).write_text(offline, encoding='utf-8')
        copyfile(Path('assets') / HERO_IMAGE, DIST / HERO_IMAGE)
        # Serve the deployed homepage itself, including production-only analytics.
        # Normalize the trailing slash so relative asset URLs resolve at the root.
        (DIST / '_redirects').write_text('/library / 200\n/library/ /library 301\n', encoding='utf-8')
        # Give crawlers one canonical page, even when the library is mirrored.
        (DIST / 'sitemap.xml').write_text(
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
            f'  <url><loc>{PUBLIC_URL}</loc>\n'
            f'    <image:image><image:loc>{PUBLIC_URL}{SHARE_IMAGE}</image:loc></image:image>\n'
            f'    <image:image><image:loc>{PUBLIC_URL}{HERO_IMAGE}</image:loc></image:image>\n'
            '  </url>\n</urlset>\n', encoding='utf-8')
        (DIST / 'robots.txt').write_text(f'Sitemap: {PUBLIC_URL}sitemap.xml\n', encoding='utf-8')
        sheet = asset('css', css)
        script = asset('js', f"'use strict';\nconst DATA={curriculum};\n{code}")
        values.update(
            STYLES=f'<link rel="stylesheet" href="{sheet}">',
            LIBRARY=f'<script src="{script}"></script>',
            FAVICON='favicon.ico',
            DOWNLOAD=f' data-file="{OFFLINE_FILE}"',
            # Some preview services select an actual page image instead of og:image.
            HERO_ART=(
                f'<img class="art" src="{HERO_IMAGE}" width="1240" height="530" '
                'alt="A blue fingerprint over a stack of identity credentials">'
            ),
            NO_SCRIPT='<noscript><p>Enable JavaScript to explore the IAM standards library.</p></noscript>',
        )
    (DIST / 'index.html').write_text(page() if web else offline, encoding='utf-8')
    print('General Edition built:', (DIST / 'index.html').stat().st_size, 'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--web', action='store_true', help='Build the hosted page and standalone download')
    args = parser.parse_args()
    hosted = args.web or bool(os.getenv('WORKERS_CI_COMMIT_SHA')) or os.getenv('GITHUB_ACTIONS') == 'true'
    render(json.loads(Path('curriculum.json').read_text(encoding='utf-8')), hosted)
