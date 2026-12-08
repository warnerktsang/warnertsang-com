# warnertsang.com

Static Astro project index for Warner Tsang.

## Project Structure

```text
/
├── public/
├── src/
│   ├── content/
│   │   └── projects/
│   ├── content.config.ts
│   ├── layouts/
│   │   └── Layout.astro
│   └── pages/
│       └── index.astro
├── AGENTS.md
└── package.json
```

Project cards are sourced from markdown frontmatter in `src/content/projects/`.

## Commands

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Party arcade (unlisted)

`/games` is a standalone arcade, intentionally absent from the homepage and
marked `noindex, nofollow`. This is discoverability control, not authentication.

Edit **`src/data/games.json`** to add or reorder games. Each entry has a unique
`id`, `title`, `description`, `genre`, `players` label, `category` (`quick`,
`adventure`, `multiplayer`, or `strategy`), `artwork` path under `/games/`, and
numeric `order`. The Astro content schema validates the registry at build time.

- `status: "live"` requires an absolute `liveUrl` and renders a playable link.
- `status: "building"` renders a non-launching “Building now” card; `liveUrl` is
  optional. A building filter and count appear when any game has this status.
- Put artwork in `public/games/`. The supplied illustrations are original SVG
  cover art, not screenshots. Registry changes publish with the next site build.

The menu supports Tab / Enter, arrow-key spatial navigation, Home / End, and
standard-mapping gamepads (D-pad or left stick to select, A to open). Connect a
controller and press a button if Chrome has not exposed it yet. Controller
support inside each individual game is separate. Games open in the same tab;
use browser Back to return. The optional Fullscreen button fills a living-room
display. Filters and controller navigation need JavaScript; all live game links
remain usable without it.
