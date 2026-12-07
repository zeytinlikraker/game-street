# Game Street

**Play it: https://zeytinlikraker.github.io/game-street/**

A walkable pixel-art street that links to my games. Phaser 3.60 (CDN), vanilla ES modules, no build step.
All art and audio are generated in code (canvas textures + Web Audio).

## Run

```
python -m http.server 8765      # or any static server
# open http://localhost:8765
npm test                        # node --test, pure logic only
```

## What's inside

- Walk with drag, arrow keys or A/D. Tap a shop (or ENTER) to open the game in the same tab.
- Real-clock day/night, hashed-per-hour rain, street lamps, passersby (umbrellas when it rains, a crossing cat).
- Generative lofi music, rain ambience and SFX. TR/EN switch (passed to games as `?lang=`).
- Settings are stored in localStorage (`game_street_settings`).

## Structure

- `src/art/` pixel painters, facades, people, weather textures
- `src/objects/` live scene objects (Alien, shop life, Rain, Lamps, Passersby, Hud)
- `src/systems/` pure, tested logic (walk, world, weather, rain, lamps, passersby, music...)
- `src/audio/` synth, voices, lofi engine, ambience, sfx
- `src/data/games.js` the game list; `src/i18n/` texts
- `games/<id>/` bundled copies of the games (each runs standalone from its own `index.html`)
- `shared/back.js` the small corner button every game uses to return to the street

## Add a game

0. Copy the game into `games/<id>/` (own `index.html`, `src/`, `style.css`) and add `<script type="module" src="../../shared/back.js"></script>` before `</body>`.
1. Add an entry to `src/data/games.js` (`url: 'games/<id>/'`, relative).
2. Add a facade in `src/art/facades/` and register it in `facades/index.js` (replace the "coming soon" lot or enlarge `WORLD_WIDTH`).
3. Add texts to `src/i18n/en.js` and `tr.js`; run `npm test`.

## GitHub Pages

Live at https://zeytinlikraker.github.io/game-street/ (repo `zeytinlikraker/game-street`).
Settings > Pages > deploy from `main` / root. All paths are relative, so the sub-path works without changes.
