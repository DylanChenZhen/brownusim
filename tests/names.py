"""All modules share one scope, where a second function of the same name silently replaces the first."""
import re
from pathlib import Path


def check():
    seen, twice = {}, []
    for path in sorted((Path(__file__).resolve().parent.parent / 'src').glob('*.js')):
        for name in re.findall(r'^(?:async )?(?:function\*? |const |let |var |class )(\w+)', path.read_text(encoding='utf-8'), re.M):
            if name in seen:
                twice.append((name, seen[name], path.name))
            seen[name] = path.name
    assert not twice, twice
    print('Names at the top of the modules:', len(seen), 'all different')


if __name__ == '__main__':
    check()
