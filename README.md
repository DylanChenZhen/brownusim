# Bruno's Brown · Campus Simulator

**[Open the game](index.html)** in a desktop browser with WebGL 2. Download the file first if you're viewing this page in a code repository. The standalone file includes the entire 3D world, the game engine, music and artwork. Single-player runs offline.

The title page has everything in one place: **Play**, or **Continue** once there is progress, **Customize Bruno**, **Play online**, the leaderboards, the tour, settings and sound. **Settings → Title screen** brings it back. Add `#green` to the address to skip it.

Start on the Main Green as Bruno. Choose **Tour Brown** or press **G** when you first arrive to see a year on College Hill. You can also open the **Brown University** panel, then **Take a tour**. Pick **Go inside**, **Explore here** or **Play event** at a stop to take over. On a small phone, use **Tour**.

- Walk, bike, drive a cart or glide between 40 campus and Providence landmarks. Open the map with **M** to explore College Hill street by street, or search it for a hall, street, shop or activity.
- Race the clock on seven campus runs, on foot, by bike, cart and glider or swinging. Catch a bus and ride on its roof, or press **X** to see campus through Bruno’s eyes.
- Meet eight fictional students on campus paths. Wave, hear their tips and follow them to their favorite spots.
- Walk into Sayles Hall, the Blue Room, the John Hay Library, the Lindemann, Ladd Observatory or the RISD Museum. Change a stage layout, zoom in on Saturn, set a clock by the stars or sketch a great wooden Buddha.
- Kick a ball around on Stevenson-Pincince Field, home of Brown soccer and lacrosse, and see the baseball, softball, hockey and football fields beside it.
- Ride the shuttle up to Brown Stadium. Climb its stands and kick field goals from 20 to 60 yards.
- Play six traditions from Convocation to Commencement. Steer a WaterFire boat on the Providence River or draw a halftime formation for the Brown Band.
- Find four bear sculptures, try five Open Curriculum field studies, deliver café orders and save postcards or a personalized yearbook page.
- Hunt for 24 crocheted ducks, no two alike, on lawns and rooftops, a tribute to @birbsatbrown. Dress Bruno up in the dressing room and earn 25 honors in the record book.
- Open **Journal → A walk through time** and photograph six landmarks from University Hall to the Lindemann. Choose the lighting and the angle of each shot, then print your own illustrated history of College Hill.

See the **[play guide](GUIDE.md)** for controls, a first walk, the rewards and the Brown sources behind the scenes. This is an unofficial interpretation of campus at true scale, with stylized buildings, fictional students and original games. Use Brown’s [campus map](https://admission.brown.edu/sites/default/files/2023-12/ADM_Campus%20Map.pdf) for campus directions.

[![Bruno looking across the Main Green toward Sayles Hall in autumn](preview.png)](index.html)

## Build

```sh
python3 build.py        # bundles vendor/three.js + src/*.js + style into index.html
```

Only Python's standard library is needed to build. Edit the files in `src/` and rerun the build after each change. The generated `index.html` also includes [Three.js](vendor/three.module.min.js) and its [MIT license](vendor/LICENSE), and [League Spartan](vendor/LeagueSpartan.woff2), cut to Latin letters, under the [SIL Open Font License](vendor/LeagueSpartan-OFL.txt). `python3 tools/make_strokes.py` redraws the pen strokes of the interface in `src/strokes.css`. A static host can serve just this file for solo play.

Run `python3 package_game.py` to create `Brunos-Brown.zip` with the playable page, source, guide, optional LAN server and tests. Extract the archive before opening `index.html`. The separate 42-second video preview is optional.

## Map data

The streets, paths, buildings, parks and trees come from [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors. The world, the campus map and the walking routes are all drawn from one file, [`src/campus.json`](src/campus.json). That file is a database derived from OpenStreetMap, so it is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/), as are the outlines of Brown's grounds in [`src/atlas.js`](src/atlas.js). If you share a changed version of the data, keep the credit and the same license.

The hills follow 3DEP elevation data courtesy of the U.S. Geological Survey, read from Mapzen's Terrain Tiles on AWS. `tools/make_map.py` and `tools/campus_grounds.py` turn the downloads into the files above. Building and playing the game need neither script.

## Browser requirements

Use a recent browser with WebGL 2 and hardware acceleration. The test suite runs in Chromium. Additional Playwright WebKit checks covered the 16-stop tour, formation editor, six-photo album and poster export. The tests simulate touch and controller input. Physical phones, controllers, the Safari app and Firefox remain unverified.

For gamepads, open `index.html` directly or use `localhost` or HTTPS. Many browsers block gamepad access on a plain HTTP network address.

## Play online

On [brownusim.vercel.app](https://brownusim.vercel.app/), choose **Play online** on the campus or press **T**. You join whoever is there. A campus holds eight bears, and the next one opens when it is full. A downloaded copy opens the site first, where progress starts fresh.

- Other players see a coloured bear, its outfit, position, travel mode and wave. There are no names, accounts or chat. Three initials appear on the leaderboards, if a player chooses to post.
- The server keeps positions in memory only. It uses the network address to limit connections, and forgets it when the last one closes.
- Building visits, events and the journal stay personal. Bear Relay is for local groups only.

A push to `main` deploys the site. `vercel.json` publishes the page made by `package_site.py`, without the rest of the repository. `api/campus.py` runs the online campus, with its rules in `online.py`. Vercel ends each connection after five minutes at most, and the game reconnects by itself.

Vercel may start a second copy of the server when it is busy. To let players on different copies meet, add a Redis database from the Vercel Marketplace to the project, so that `REDIS_URL` is set, and redeploy.

## Leaderboards

**Journal → Leaderboards** has a board for each game with a fair result: the seven runs, the six traditions, WaterFire, disc catch, Read Bruno’s mind, the sketching class at the RISD Museum and three field studies. Without a server the boards show your own best five results on this device. That is also what a downloaded copy does, and it never sends a request.

On the site they are shared by everyone, for this week and for all time. That needs a database, which has to be set up once:

1. In the Vercel dashboard, open the project’s **Storage** tab, choose **Create Database** and pick **Upstash for Redis**. Connect it to this project without a custom prefix. (`vercel integration add upstash/upstash-kv` does the same.)
2. Check under **Settings → Environment Variables** that `REDIS_URL` or `KV_URL` is there for Production.
3. Redeploy.
4. Open `https://brownusim.vercel.app/api/scores`. It answers `{"boards":"ready"}`. Before that it says that no store is configured, and the game keeps to boards on the device.

The online campus uses the same database to join players on different servers. If Preview deployments get the address too, their boards stay separate.

**How it is put together.** `leaderboard.py` holds the table of games and every rule, `store.py` talks to Redis, `api/scores.py` connects them on Vercel, and `src/boards.js` draws the boards. `build.py` copies the table into the game. To add a board, add a line to the table, have the game call `boardStart(id)` as it begins, and put `${boardLine(id, result, tie)}` on its result. The id is the name of the record in the save. When a game’s rules change, raise its `rules` number: that starts an empty board and refuses results from pages with the old rules.

**What is kept.** A row has three letters, the colour of a bear, the result and when it came, under a hash of a secret that stays in the player’s browser. Nothing is posted until the player agrees, and **Settings → Leaderboards** turns it off or removes the rows. A network address is kept as a keyed hash for ten minutes at most, to limit requests. A board holds 1,000 rows, and a weekly one expires a day after its week.

**Cheating.** Scores come from the player’s own browser, so this can’t be prevented, only made dull. The server refuses results that are impossible by the game’s rules, results that come sooner than they take to play, second rows and floods of requests. A patient person who writes their own requests can still post a perfect result that they never played. To look at a board and take a row off it:

```sh
vercel env pull .env.boards && export "$(grep '^REDIS_URL=' .env.boards)" && rm .env.boards
python3 tools/scores.py run2-lecture      # rows, with each player's code at the end
python3 tools/scores.py remove PLAYER     # every row of that player; add a game's id for one row
```

Offensive triples are listed in `leaderboard.py`. One added later is hidden from rows already there.

## Play together on a local network

```sh
python3 serve.py                      # http://127.0.0.1:8176, this computer only
python3 serve.py --lan                # also reachable from devices on the same trusted Wi-Fi
python3 serve.py --host 192.168.1.20  # listen on one network interface only
```

Open the server address on each device. In **Settings → Explore together**, choose **Join campus**. Use the bear list to meet another player and wave with **R**. Up to eight people share free roam. Building visits, campus events and journal progress are individual. Stop the server with Ctrl+C.

The group has leaderboards of its own, with one for Bear Relay. They last until the server stops, or longer with `--scores FILE`.

For a cooperative challenge, choose **Join Bear Relay** in the group panel. Two to eight players take turns waving at the four sculptures. [Follow the relay](GUIDE.md#play-a-bear-relay-with-friends) and save a team photo with your finish time.

### Security notes

The server is meant for a trusted local network, such as a home Wi-Fi or your own Tailscale network.

- Anyone who can reach the port can open the page, join the group and see every player's in-game
  position, travel mode and waves. There are no accounts or passwords.
- Traffic is plain, unencrypted HTTP.
- Only loopback, private (10.x, 172.16–31.x, 192.168.x and IPv6 unique local), link-local and
  Tailscale (100.64.0.0/10) addresses can connect. Others are refused.
- A single remote address can hold up to three of the eight places. Loopback connections on the host are exempt.
- `--lan` listens on every network interface. To listen on one only, pass its address with `--host`.
- The page’s Content Security Policy allows the script and stylesheet hashed by `build.py`. Set styles and event handlers with JavaScript properties. Inline HTML style and event attributes are blocked.

## Test

```sh
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
.venv/bin/playwright install chromium
.venv/bin/python tests/run.py
```

The runner refreshes a stale build, then checks the simulation, routes, student walks, doors, camera, controls, saves, recovery, souvenirs, room activities, the performance hall, Ladd’s telescope and time service, postcards, photo walks and poster exports, the 16-stop tour, WaterFire, Brown Band, campus runs, bus rides, birbs, honors, the dressing room, the first-person view, phone layouts, multiplayer, online play, Bear Relay, leaderboards, content policy, frame pacing and shader warm-up.

Run a suite separately with `.venv/bin/python tests/tour.py`, for example. Build first when running individual suites. The HTTP checks in `tests/server.py` use the standard library. If the environment forbids binding a loopback port, they exercise the HTTP client and handler through in-memory streams and print a notice. The leaderboard checks need no Redis: `tests/boards.py` answers its protocol itself on a loopback port. The two-player test uses two browser pages and the relay's actual state logic with intercepted requests.

On macOS the tests try the GPU (ANGLE over Metal) and switch to Chromium’s software renderer, SwiftShader, if Metal is unavailable. Other systems use SwiftShader by default. Set `BROWN_TEST_GL=swiftshader` or `BROWN_TEST_GL=gpu` to choose. To use a specific Chromium executable, set `BROWN_TEST_BROWSER` to its absolute path. `tests/performance.py` reports frame time, the main and shadow passes' CPU time, draw calls and shader programs at ten places and events, for both renderers or the one named (`gpu` or `swiftshader`).

## Render the preview

After installing the [test dependencies](#test), run the following from the project folder.

```sh
.venv/bin/python trailer/render.py
```

The renderer rebuilds the game and records 15 scenes with an original stereo score. It uses Chromium’s WebCodecs support to encode a 42-second, 1280 × 720 WebM at 24 frames per second. It checks seeking and plays the video all the way through before replacing `Brunos-Brown.webm`. Rendering can take several minutes on a software renderer. The ZIP includes the scene and score scripts. The finished videos and example poster are separate from the ZIP.

