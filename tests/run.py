"""Run every check against a freshly built index.html. Exits non-zero on the first failure."""
import sys
from pathlib import Path

tests = Path(__file__).resolve().parent
sys.path.insert(0, str(tests.parent))
sys.path.insert(0, str(tests))
import build

def main():
    fresh = build.bundle()
    index = tests.parent / 'index.html'
    if index.read_text(encoding='utf-8') != fresh:
        build.write(fresh, index)  # Atomically, for a page or server reading it now.
        print('Rebuilt index.html from src/')
    import album, astronomy, band, boards, browser, budget, bus, campus_life, campus_map, challenge, check, classmates, collect, controls, crowd, csp, directory, fences, friends, graduation, halls, hill, layout, look, navigation, online_play, pacing, passages, people, postcards, relay, risd, runs, server, skyline, stage, start, swing, tour, traffic, view, visits, waterfire
    from preview import sync_playwright
    from sim import test_page
    from serve import Campus
    friends.check(Campus())
    people.check()
    relay.check()
    online_play.check()
    csp.check(fresh)
    boards.check()
    server.run()
    with sync_playwright() as p:
        # Chromium runs single-process here, so each suite gets its own browser.
        def fresh_browser(test):
            b = browser.browser(p)
            try:
                test(b)
            finally:
                b.close()
        fresh_browser(start.buttons)
        fresh_browser(start.saved)
        fresh_browser(start.keys)
        fresh_browser(start.touch)
        fresh_browser(start.sizes)
        fresh_browser(start.skip)
        fresh_browser(lambda b: start.bear(*test_page(b,1280,720,csp=True,title=True)))
        fresh_browser(lambda b: check.run(*test_page(b)))
        fresh_browser(lambda b: campus_life.run(*test_page(b)))
        fresh_browser(lambda b: challenge.run(*test_page(b)))
        fresh_browser(lambda b: postcards.run(*test_page(b,csp=True)))
        fresh_browser(lambda b: album.run(*test_page(b,csp=True)))
        fresh_browser(album.phone)
        fresh_browser(lambda b: classmates.run(*test_page(b,csp=True)))
        fresh_browser(lambda b: crowd.run(*test_page(b,csp=True)))
        fresh_browser(lambda b: traffic.run(*test_page(b,csp=True)))
        fresh_browser(lambda b: view.run(*test_page(b)))
        fresh_browser(online_play.run)
        fresh_browser(lambda b: bus.run(*test_page(b,csp=True)))
        fresh_browser(lambda b: navigation.run(*test_page(b)))
        fresh_browser(lambda b: runs.run(*test_page(b,csp=True)))
        fresh_browser(runs.phone)
        fresh_browser(lambda b: boards.alone(*test_page(b,csp=True)))
        fresh_browser(boards.online)
        fresh_browser(boards.unset)
        fresh_browser(boards.reach)
        fresh_browser(lambda b: boards.played(*test_page(b)))
        fresh_browser(lambda b: collect.run(*test_page(b,csp=True)))
        fresh_browser(lambda b: collect.eyes(*test_page(b,csp=True)))
        fresh_browser(collect.phone)
        fresh_browser(lambda b: hill.run(*test_page(b,csp=True)))
        fresh_browser(lambda b: skyline.run(*test_page(b)))
        fresh_browser(lambda b: halls.run(*test_page(b)))
        fresh_browser(lambda b: swing.run(*test_page(b)))
        fresh_browser(swing.controls)
        fresh_browser(lambda b: directory.run(*test_page(b)))
        fresh_browser(lambda b: fences.run(*test_page(b)))
        fresh_browser(lambda b: passages.run(*test_page(b)))
        fresh_browser(lambda b: risd.run(*test_page(b)))
        fresh_browser(lambda b: campus_map.run(*test_page(b,csp=True)))
        fresh_browser(campus_map.phone)
        fresh_browser(lambda b: look.run(*test_page(b)))
        fresh_browser(look.words)
        fresh_browser(look.printed)
        fresh_browser(layout.reach)
        fresh_browser(layout.landscape)
        fresh_browser(layout.phone)
        fresh_browser(layout.desktop)
        fresh_browser(lambda b: visits.run(*test_page(b)))
        fresh_browser(visits.phone)
        fresh_browser(lambda b: astronomy.run(*test_page(b,csp=True)))
        fresh_browser(astronomy.phone)
        fresh_browser(lambda b: stage.run(*test_page(b)))
        fresh_browser(lambda b: tour.run(*test_page(b)))
        fresh_browser(tour.phone)
        fresh_browser(lambda b: controls.run(*test_page(b)))
        fresh_browser(controls.touch)
        fresh_browser(lambda b: graduation.run(*test_page(b,csp=True)))
        fresh_browser(graduation.phone)
        fresh_browser(lambda b: waterfire.run(*test_page(b)))
        fresh_browser(waterfire.phone)
        fresh_browser(lambda b: band.run(*test_page(b,csp=True)))
        fresh_browser(band.phone)
        fresh_browser(browser.startup)
        fresh_browser(browser.smoke)
        fresh_browser(friends.run)
        fresh_browser(friends.limits)
        fresh_browser(lambda b: people.looks(*test_page(b)))
        fresh_browser(lambda b: people.room(*test_page(b,csp=True)))
        fresh_browser(people.phones)
        fresh_browser(lambda b: people.crowd(*test_page(b)))
        fresh_browser(relay.run)
        fresh_browser(csp.run)
        fresh_browser(csp.scenes)
        fresh_browser(lambda b: budget.calls(*test_page(b)))
        fresh_browser(lambda b: budget.detail(*test_page(b)))
        fresh_browser(lambda b: budget.leaks(*test_page(b)))
        fresh_browser(lambda b: pacing.run(*test_page(b)))
        fresh_browser(lambda b: pacing.settle(*test_page(b)))
        fresh_browser(lambda b: pacing.warm(*test_page(b)))
        fresh_browser(pacing.live)
    print('All test suites passed')

if __name__ == '__main__':
    try:
        main()
    except Exception:
        import traceback
        traceback.print_exc()
        sys.exit(1)
