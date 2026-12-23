from pathlib import Path
from playwright.sync_api import Error, sync_playwright
import os
import sys
import tempfile
root=Path(__file__).resolve().parents[1]
# The address that goes past the title page, straight to the Main Green. tests/start.py is about the page itself.
GREEN='#green'
def launch(p,gpu):
    flags=(['--use-angle=metal'] if sys.platform=='darwin' else []) if gpu else ['--disable-gpu','--enable-unsafe-swiftshader']
    return p.chromium.launch(executable_path=os.environ.get('BROWN_TEST_BROWSER') or None,
                             args=['--single-process','--no-zygote',*flags])

_auto_gpu=None

def browser(p):
    # Prefer Metal on a Mac. Some headless Macs start Chromium but close it
    # on the first page because no GPU is available. Check once in a spare
    # process. Explicit BROWN_TEST_GL choices always test that renderer.
    global _auto_gpu
    mode=os.environ.get('BROWN_TEST_GL','auto').lower()
    if mode not in ('auto','gpu','swiftshader'):
        raise ValueError('BROWN_TEST_GL must be auto, gpu or swiftshader')
    if mode!='auto':
        return launch(p,mode=='gpu')
    if _auto_gpu is None:
        _auto_gpu=False
        if sys.platform=='darwin':
            probe=None
            try:
                probe=launch(p,True)
                _auto_gpu=probe.new_page().evaluate("!!document.createElement('canvas').getContext('webgl2')")
            except Error:
                _auto_gpu=False
            finally:
                if probe and probe.is_connected():probe.close()
            if not _auto_gpu:print('Metal unavailable in Chromium. Using SwiftShader.')
    return launch(p,_auto_gpu)
def load(b,w=1440,h=900,phone=False,init=None):
    page=b.new_page(viewport=dict(width=w,height=h),has_touch=phone,is_mobile=phone)
    if init:page.add_init_script(init)
    page.on("pageerror",lambda err:print('JS ERROR',err,err.stack[:1200]))
    page.on("console",lambda msg:print(msg.type,msg.text[:800]) if msg.type!='warning' or 'GL Driver' not in msg.text else None)
    page.goto((root/'index.html').as_uri()+GREEN,wait_until='load')
    page.wait_for_selector("#loading",state='hidden',timeout=12000)
    return page
if __name__=='__main__':
    with sync_playwright() as p:
        b=browser(p)
        w,h=map(int,sys.argv[1:3] or (1440,900))
        page=load(b,w,h,w<750 or h<500)
        for s in sys.argv[3:]:
            if s.startswith('js:'):print(page.evaluate(s[3:]))
            elif s.startswith('click:'):page.locator(s[6:]).first.click()
            elif s.isnumeric():page.wait_for_timeout(int(s))
            else:page.keyboard.press(s)
        fd,shot=tempfile.mkstemp(prefix='brown-preview-',suffix='.png')
        os.close(fd)
        page.screenshot(path=shot)
        print(shot)
        b.close()
