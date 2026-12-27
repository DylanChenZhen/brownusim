"""Build the portable game. Only Python's standard library is needed."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile

import leaderboard

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding='utf-8')

def bundle():
    # Wrap the vendored, already minified three.js ESM build for file:// browsers.
    body, exports = read('vendor/three.module.min.js').rsplit('export{', 1)
    entries = exports.split('}')[0].split(',')
    odd = [entry for entry in entries if not re.fullmatch(r'[\w$]+( as [\w$]+)?', entry)]
    assert not odd, 'Unexpected three.js export entries: %r' % odd[:3]
    props = [re.sub(r'^([\w$]+) as ([\w$]+)$', r'\2:\1', entry) for entry in entries]
    lib = '/*\n' + read('vendor/LICENSE') + '\n*/\nconst THREE=(()=>{' + body + '\nreturn {' + ','.join(props) + '}})();\n'
    # A string for JSON.parse loads much faster than the same data as code.
    data = 'const campusData=JSON.parse(' + json.dumps(read('src/campus.json'), ensure_ascii=False).replace('</', '<\\/') + ');\n'
    # The table of leaderboards is the server's own.
    data += 'const boardTable=JSON.parse(' + json.dumps(json.dumps(leaderboard.table(), ensure_ascii=False), ensure_ascii=False) + ');\n'
    source = data + '\n'.join(read('src/' + file + '.js') for file in
                       'engine print ink terrain passages campus architecture ground blocks skyline facades halls landmarks showpieces stairs pembroke northSide westSide downtown southSide engineering athletics quarter fields libraries classrooms lifeSciences fences dorms looks townLooks risd prospectSide benefitStreet houses crowns nature grounds thayer folk bear furniture clothes actors neighborhood providence studentLife classmates crowd traffic sky environment icons places statues directory atlas map celebration graduation interiors commons lindemann deci ladd museum eyepiece astronomy challenge recital boards traditions waterfire stadium band tour navigation culture studies josiahs journal yearbook friends online relay audio postcards album runs birbs bus wardrobe honors interface swing webs start play'.split())
    # Let the loading screen paint before the heavy synchronous setup, and
    # replace it with a recovery option if startup or the first frame throws.
    failed = ("{const failed=()=>{const l=document.getElementById('loading');"
              "if(l&&!l.hidden&&l.textContent.includes('Opening the gates')){"
              "l.innerHTML='<b>Something went wrong</b><span>The campus could not open. Saved progress may be damaged.</span>"
              "<button class=\"sub\" id=\"resetSave\">Reset saved data and reload</button>';"
              "l.querySelector('button').onclick=()=>{try{localStorage.removeItem('brunos-brown-v1')}catch{}location.reload()}}};\n"
              "addEventListener('error',failed,{once:true});\n")
    script = (failed + 'requestAnimationFrame(()=>setTimeout(()=>{try{\n' + lib +
              "\n(()=>{\n'use strict';\n" + source + '\n})();\n}catch(e){failed();throw e}}))}')
    # Browsers hash the text the HTML parser sees, which has its newlines normalized.
    script, style = (text.replace('\r\n', '\n').replace('\r', '\n') for text in (script, stylesheet()))
    assert '</script' not in script.lower() and '<!--' not in script, 'Text in the script would end it early'
    assert '</style' not in style.lower(), 'Text in the style would end it early'
    # Only the exact script and style built here may run, so injected markup can't execute or restyle the page.
    policy = ("default-src 'none'; script-src 'sha256-%s'; style-src 'sha256-%s'; img-src data: blob:; font-src data:; "
              "connect-src 'self'; base-uri 'none'; form-action 'none'") % (digest(script), digest(style))
    page, charset = read('src/page.html'), '<meta charset="utf-8">'
    assert all(page.count(mark) == 1 for mark in (charset, '/* GAME */', '/* STYLE */'))
    page = page.replace(charset, charset + '\n<meta http-equiv="Content-Security-Policy" content="' + policy + '">', 1)
    # The script goes in first: the style's placeholder in <head> still comes before anything the script contains.
    return page.replace('/* GAME */', script, 1).replace('/* STYLE */', style, 1)

def stylesheet():
    # League Spartan travels inside the page, cut to Latin letters. Its license lets it, with this notice.
    notice = read('vendor/LeagueSpartan-OFL.txt').split('\n\n')[0]
    font = base64.b64encode((root / 'vendor/LeagueSpartan.woff2').read_bytes()).decode()
    return ('/* League Spartan: ' + ' '.join(notice.split()) + ' SIL Open Font License 1.1, https://openfontlicense.org */\n'
            + read('src/style.css').replace('LeagueSpartan.woff2', 'data:font/woff2;base64,' + font, 1) + read('src/strokes.css'))

def digest(text):
    return base64.b64encode(hashlib.sha256(text.encode('utf-8')).digest()).decode()

def write(html, path=root / 'index.html'):
    """Replace the page in one step, so a browser or server never reads half of it."""
    fd, temp = tempfile.mkstemp(dir=path.parent, prefix='.index-', suffix='.tmp')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8', newline='') as f:
            f.write(html)
        os.chmod(temp, path.stat().st_mode & 0o777 if path.exists() else 0o644)
        os.replace(temp, path)
    except BaseException:
        os.unlink(temp)
        raise

if __name__ == '__main__':
    write(bundle())
