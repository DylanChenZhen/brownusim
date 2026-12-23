"""Look at the leaderboards and take rows off them. It needs the address of their Redis database, which stays out of the
repository:  vercel env pull .env.boards && export "$(grep '^REDIS_URL=' .env.boards)" && rm .env.boards

    python3 tools/scores.py                          the boards and how many rows each has
    python3 tools/scores.py run2-lecture             the first fifty rows, for all time (add --week for this week)
    python3 tools/scores.py remove PLAYER            every row of the player with that code, from the last column
    python3 tools/scores.py remove PLAYER GAME       only the one for that game
    python3 tools/scores.py clear GAME               the whole board

Add --trial for the boards of preview deployments.
"""
from datetime import datetime, timezone
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from leaderboard import GAMES, Boards
from store import NAMES, Redis, Unreachable, address


def main(args, store=None):
    trial, week = "--trial" in args, "--week" in args
    args = [a for a in args if not a.startswith("--")]
    if store is None:
        url = address()
        if not url:
            return "Set " + ", ".join(NAMES[:-1]) + " or " + NAMES[-1] + " to the address of the database first."
        store = Redis(url)
    boards = Boards(store, "tool", prefix="brown:trial:" if trial else "brown:board:")
    known = lambda board: board in boards.games
    if not args:
        for board, g in boards.games.items():
            sizes = store([["ZCARD", k] for k in boards.keys(board, boards.clock())])
            print("%-16s %-26s %5d of all time %5d this week" % (board, g["title"], *sizes))
    elif len(args) == 1 and known(args[0]):
        g = GAMES[args[0]]
        for rank, player, name, value, minute in boards.listing(args[0], week):
            print("%4d  %s  %8g  %s  %s" % (rank, name, value / g["scale"], datetime.fromtimestamp(minute * 60, timezone.utc).strftime("%Y-%m-%d %H:%M"), player))
    elif args[0] == "remove" and len(args) in (2, 3) and re.fullmatch("[0-9a-f]{24}", args[1]) and all(map(known, args[2:])):
        print("Rows removed:", boards.strike(args[1], *args[2:]))
    elif args[0] == "clear" and len(args) == 2 and known(args[1]):
        keys = [k for key in boards.keys(args[1], boards.clock(), 1) for k in (key, key + ":who")]
        print("Lists removed:", sum(store([["DEL", k] for k in keys])))
    else:
        return __doc__


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except Unreachable as e:
        sys.exit("The database doesn't answer: %s" % e)
