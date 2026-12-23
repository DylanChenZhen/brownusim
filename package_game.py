"""Build the self-contained page and a shareable game and source archive."""
from pathlib import Path
import os
import tempfile
import zipfile

import build


def package():
    game=build.bundle()
    page=build.root/'index.html'
    if not page.is_file() or page.read_text(encoding='utf-8')!=game:
        build.write(game,page)
    # Keep local configuration, collaboration notes and the separate movie out.
    includes=['index.html','README.md','GUIDE.md','preview.png','build.py','package_game.py',
              'serve.py','online.py','leaderboard.py','store.py','package_site.py','requirements.txt','requirements-dev.txt','vercel.json','api/*.py','vendor/LICENSE','vendor/three.module.min.js','vendor/LeagueSpartan.woff2','vendor/LeagueSpartan-OFL.txt',
              'src/*.js','src/campus.json','src/*.css','src/page.html','tools/*.py','tests/*.py','trailer/*.js','trailer/*.py']
    files=[p for pattern in includes for p in sorted(build.root.glob(pattern))]
    assert all((build.root/name).is_file() for name in includes if '*' not in name)
    out=build.root/'Brunos-Brown.zip'
    with tempfile.TemporaryDirectory(dir=build.root) as tmp:
        staging=Path(tmp)/out.name
        with zipfile.ZipFile(staging,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            for p in files:
                archive.write(p,Path('Brunos-Brown')/p.relative_to(build.root))
        with zipfile.ZipFile(staging) as z:
            assert z.testzip() is None
            assert z.read('Brunos-Brown/index.html').decode('utf-8')==game
        os.replace(staging,out)
    print(f'{out.name} · {len(files)} files · {out.stat().st_size:,} bytes')


if __name__=='__main__':
    package()
