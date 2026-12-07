"""Render the editable public curriculum as a self-contained static site."""
from pathlib import Path
import html, json
from urllib.parse import quote
from shutil import copyfile

PUBLIC_URL = 'https://janakamarasena.github.io/iam-refresher-general/'
SHARE_IMAGE = 'iam-refresher-preview.jpg'
TITLE = 'IAM Refresher · General Edition'
DESCRIPTION = 'Catch up on recent IAM standards, see where they fit in practice, and find the specifications worth reading.'
IMAGE_ALT = 'IAM Refresher, General Edition. A reference library for IAM standards.'

def share_metadata(path='', image=SHARE_IMAGE, image_type='image/jpeg'):
    properties = {
        'og:type': 'website',
        'og:title': TITLE,
        'og:description': DESCRIPTION,
        'og:url': PUBLIC_URL + path,
        'og:image': PUBLIC_URL + image,
        'og:image:type': image_type,
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': IMAGE_ALT,
    }
    names = {
        'description': DESCRIPTION,
        'twitter:card': 'summary_large_image',
        'twitter:title': TITLE,
        'twitter:description': DESCRIPTION,
        'twitter:image': PUBLIC_URL + image,
        'twitter:image:alt': IMAGE_ALT,
    }
    return '\n'.join(
        ['<title>' + html.escape(TITLE) + '</title>']
        + [f'<meta property="{key}" content="{html.escape(value)}">' for key, value in properties.items()]
        + [f'<meta name="{key}" content="{html.escape(value)}">' for key, value in names.items()]
    )


def render(data):
    template=Path('template.html').read_text()
    script='\n'.join(Path(name).read_text() for name in ['general-ui.js','source-ui.js','general-theme.js','general-review.js','frontier-ui.js','general-views.js','use-cases-ui.js','topic-enhancements-ui.js'])
    script+='\n$("resource-total").textContent=learningResources.length;\n$("theme-toggle").onclick=()=>applyTheme(document.documentElement.dataset.theme==="light"?"dark":"light");\napplyTheme(document.documentElement.dataset.theme||"light",false);\nif(!storageOK)toast("Storage is unavailable. Export progress to keep your notes.");\n'
    blocks=''.join('<button data-topic="'+t['id']+'" aria-pressed="false"><strong>'+html.escape(t['title'])+'</strong><span>'+html.escape(t['description'])+'</span></button>' for t in data['topics'])
    nav='<button data-topic="all" aria-pressed="true">All topics</button>'+''.join('<button data-topic="'+t['id']+'" aria-pressed="false">'+html.escape(t['title'])+'</button>' for t in data['topics'])
    icon=Path('brand-icon.svg').read_text().strip()
    favicon=icon.replace('>', '><style>svg{color:#283446}.brand-orbit{stroke:#2f7965}@media(prefers-color-scheme:dark){svg{color:#e2e7f1}.brand-orbit{stroke:#89cdbf}}</style>',1)
    favicon='data:image/svg+xml,'+quote(favicon,safe='')
    content=json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</','<\\/')
    template=template.replace('__JOURNEY_STYLES__',Path('use-cases.css').read_text()+'\n'+Path('topic-enhancements.css').read_text())
    result=template.replace('__SHARE_METADATA__',share_metadata()).replace('__BRAND_ICON__',icon).replace('__FAVICON__',favicon).replace('__CURRICULUM__',content).replace('__APP_SCRIPT__',script).replace('__TOPIC_BLOCKS__',blocks).replace('__TOPIC_NAV__',nav).replace('__UPDATED__',data['edition']['updated'])
    result=result.replace('__P0_TOTAL__',str(len(data['p0']))).replace('__RESOURCE_TOTAL__',str(len(data['resources'])))
    assert all(marker not in result for marker in ('__SHARE_METADATA__','__P0_TOTAL__','__RESOURCE_TOTAL__','__JOURNEY_STYLES__','__BRAND_ICON__','__FAVICON__','__CURRICULUM__','__APP_SCRIPT__','__TOPIC_BLOCKS__','__TOPIC_NAV__','__UPDATED__'))
    Path('dist').mkdir(exist_ok=True)
    copyfile(Path('assets') / SHARE_IMAGE, Path('dist') / SHARE_IMAGE)
    Path('dist/index.html').write_text(result)
    share = Path('dist/share')
    share.mkdir(exist_ok=True)
    card = Path('share.html').read_text()
    card = card.replace('__SHARE_URL__', PUBLIC_URL + 'share/')
    card = card.replace('__SHARE_METADATA__', share_metadata('share/', 'share/preview.png', 'image/png'))
    (share / 'index.html').write_text(card)
    copyfile(Path('assets/iam-refresher-share.png'), share / 'preview.png')
    print('General Edition built:',Path('dist/index.html').stat().st_size,'bytes')


if __name__ == '__main__':
    render(json.loads(Path('curriculum.json').read_text(encoding='utf-8')))
