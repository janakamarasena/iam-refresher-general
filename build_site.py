"""Render the editable public curriculum as a self-contained static site."""
from pathlib import Path
import base64, html, json
from shutil import copyfile

PUBLIC_URL = 'https://janakamarasena.github.io/iam-refresher-general/'
SHARE_IMAGE = 'iam-refresher-preview.jpg'
TITLE = 'IAM Refresher · General Edition'
DESCRIPTION = 'Catch up on recent IAM standards, see where they fit in practice, and find the specifications worth reading.'
IMAGE_ALT = 'IAM Refresher, General Edition. A reference library for IAM standards.'

def share_metadata():
    properties = {
        'og:type': 'website',
        'og:title': TITLE,
        'og:description': DESCRIPTION,
        'og:url': PUBLIC_URL,
        'og:image': PUBLIC_URL + SHARE_IMAGE,
        'og:image:type': 'image/jpeg',
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': IMAGE_ALT,
    }
    names = {
        'description': DESCRIPTION,
        'twitter:card': 'summary_large_image',
        'twitter:title': TITLE,
        'twitter:description': DESCRIPTION,
        'twitter:image': PUBLIC_URL + SHARE_IMAGE,
        'twitter:image:alt': IMAGE_ALT,
    }
    return '\n'.join(
        ['<title>' + html.escape(TITLE) + '</title>']
        + [f'<meta property="{key}" content="{html.escape(value)}">' for key, value in properties.items()]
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


def render(data):
    scripts = ['atlas-art', 'general-ui', 'source-ui', 'general-theme', 'general-review',
               'frontier-ui', 'general-views', 'use-cases-ui', 'topic-enhancements-ui', 'atlas-ui']
    values = {
        'SHARE_METADATA': share_metadata(),
        'BRAND_ICON': Path('brand-icon.svg').read_text().strip(),
        'FAVICON': data_url('image/svg+xml', Path('brand-icon.svg')),
        'STYLES': '\n'.join(styles()),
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
        'APP_SCRIPT': "'use strict';\n" + '\n'.join(Path(name + '.js').read_text() for name in scripts),
        'CURRICULUM': json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<',r'\u003c'),
    }
    result = Path('template.html').read_text()
    for key, value in values.items():
        token = '__' + key + '__'
        assert token in result, token
        result = result.replace(token, str(value))
    Path('dist').mkdir(exist_ok=True)
    copyfile(Path('assets') / SHARE_IMAGE, Path('dist') / SHARE_IMAGE)
    Path('dist/index.html').write_text(result)
    print('General Edition built:',Path('dist/index.html').stat().st_size,'bytes')


if __name__ == '__main__':
    render(json.loads(Path('curriculum.json').read_text(encoding='utf-8')))
