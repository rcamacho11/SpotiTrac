# SpotiTrac in Figma

Scripts that build the SpotiTrac design system and the clickable prototype in the Figma file
**SpotiTrac**, through the Claude Script Runner plugin (`~/Desktop/projects/figma-agent-bridge-master`).

| File | What it does |
|---|---|
| `gen-assets.js` | Packs the app's SVGs, images and video frames into `assets.gen.js` (generated, not committed). Re-run after changing `spotitrac/src/components/import`. |
| `lib.js` | Tokens (colours, type, spacing, radii, motion), sample content, and drawing helpers. Publishes the colours and numbers as variables in the **SpotiTrac** collection and the type as local text styles. |
| `assets.js` | The **Assets** page: 11 reference boards (logos, colours, type, sizes, icons, buttons, forms, cards, navigation, imagery and motion) and every component. |
| `pages.js` | The **Pages** page: 15 screens built from those components, wired as a prototype. |
| `media/` | Video poster and 12 frames cut from `SpotiTrac.mp4`. (`tile-wall.jpg` is no longer used: the station wall is vector, `stationWall()` in `lib.js`.) |

## Run

Open the SpotiTrac file in Figma desktop and start **Plugins › Development › Claude Script Runner**. Then:

```bash
cd design/figma
node gen-assets.js
R=~/Desktop/projects/figma-agent-bridge-master/run.js
node $R assets.gen.js lib.js assets.js --out exports --timeout 600
node $R assets.gen.js lib.js pages.js  --out exports --timeout 600
```

Run `pages.js` again whenever you run `assets.js`: replacing a component detaches the instances on the screens.
PNGs of every board and screen land in `exports/`.

## Prototype

Press **Play** on the Pages page. Flow **SpotiTrac · full ride**:

Splash (train video loops) → MetroCard → Login ⇄ Sign up → Connect Spotify → Connecting (moves on by itself)
→ Home → All playlists / Playlist → Write → Entry saved (toast, then settles) → Profile, Settings, Share
(from the toolbar menus) → Link copied. Log out goes back to the MetroCard.

- Hover states live on the components (buttons, playlist cards, icon buttons), so new pages get them free.
- Toolbar menus are variants of the Toolbar (`menu = none / settings / profile / share`). Figma only lets a
  component navigate to frames on its own page, so `pages.js` puts a wired copy of the Toolbar set on the Pages page.
- Video: Figma only accepts real video in a file in a paid Pro team (not Drafts). Until then, `Hero/Train` is a
  12-frame flipbook that loops by itself. `video.gen.js` holds the mp4 for when the file moves to a paid team.

## Look

Modern NYC transit: Helvetica Neue Bold signage on ink panels, line bullets in the real subway line colours,
MetroCard yellow for the one main action on a screen, and paper/white surfaces for reading. Inter for text,
nothing below 12 px. Icons share one 24 grid with 2 px square-ended strokes. Tickets, the station sign, buttons,
the rider card (sidebar) and the toolbar are native auto-layout components; only the logo and MetroCard are app SVGs. Auth screens sit on `Background/Station wall` (flat vector subway tiles with a yellow mosaic trim; tone dark is the default, light is kept as an option). The app icon is `Logo/Mark` (the arrow bullet) on an ink sign; `assets.js` exports it as `exports/app-icon-512/192/32.png`.

## Adding a page

Start a new script with `assets.gen.js lib.js` in front of it, call `await setup()`, and build with
`instance('<Component>')`, `tx(text, '<Text style>')`, `fill('<token>')`, `icon('<name>')` and `ticket()`.
Layout constants (`W`, `H`, `TOOLBAR_H`, `CONTAINER_X`, `MAIN_X`, `MAIN_W`) are in `lib.js`, as is the
made-up sample content (`USER`, `PLAYLISTS`, `SONGS`, `ENTRIES`).

Note: Figma forces variable-bound paints to opacity 1, so `fill(token, opacity)` with opacity below 1 uses the
plain hex instead of the variable.
