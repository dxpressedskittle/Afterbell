# Afterbell Arcade

A static site with ten original browser games. There is no build step, account system, external game embed or game API. Scores, favorites and sound preferences live in the browser's local storage.

## Run locally

In this folder, start a static server.

```sh
python3 -m http.server 3210 --bind 127.0.0.1
```

Open [Afterbell](http://127.0.0.1:3210/). On Windows use `py -m http.server 3210 --bind 127.0.0.1` if needed.

For hosting, serve the contents of this folder together over HTTPS. A subdirectory works. On HTTPS or localhost, a service worker caches the site for offline use after a successful first load. Cache availability depends on browser policy and available storage. Follow the host network's rules. Site access hasn't been tested on any school network.

## Play

Press **/** to search. Open a game to see its controls. **P** pauses or resumes. **Esc** exits fullscreen or closes the game. Sound starts off. On small screens, try landscape orientation.

| Game | Goal |
| --- | --- |
| Neon Drift | Dodge traffic and set a distance record. |
| Jungle Snake | Collect apples without hitting the boundary or your tail. |
| Star Strike | Pilot a ship through an asteroid field with three lives. |
| Cube Crush | Maximize group scores over 25 moves. |
| Moon Hop | Jump up the floating platforms. |
| Prism Break | Destroy all 50 bricks with three balls. |
| Star Pairs | Find eight matching pairs with minimal misses. |
| Sunset Hoops | Time ten shots at a moving target. |
| Pulse Duel | Beat the CPU or a second local player to seven points. |
| Honey Rush | Gather flowers for 45 seconds while avoiding wasps. |

## Add a game

1. Register its name, category, artwork and controls in `library.js`.
2. Assign a factory in `games/` to `factories[id]`. It returns a `draw()` method and optional `update(seconds)`, `key(code)`, `down`, `move`, `up` and `release` handlers. Pointer positions are in 800 × 480 canvas coordinates. The shared player provides `points(n)`, `finish(message)`, pause, audio and restart.
3. Load new scripts in `index.html` and add every new asset to `sw.js`. Change its cache version with each release. Close existing tabs to let a new worker activate.

All game code is included here. The cover illustrations were generated for this project. The local Outfit and Racing Sans One fonts were sourced through Fontsource and include their SIL Open Font License files in `assets/`.
