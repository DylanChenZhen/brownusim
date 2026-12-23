"""Put the game, and nothing else from this repository, in public/ for the web. Vercel runs this on every deployment."""
from pathlib import Path

import build

HEAD = '<head><meta name="campus-online" content="/api/campus"><meta name="campus-boards" content="/api/scores">'


def site_page(html):
    # As in serve.py, only <head> gains tags: the inline script, and so its CSP hash, stays as built.
    return html.replace('<head>', HEAD, 1)


if __name__ == '__main__':
    out = build.root / 'public'
    out.mkdir(exist_ok=True)
    (out / 'index.html').write_text(site_page(build.bundle()), encoding='utf-8')
    print('public/index.html is ready')
