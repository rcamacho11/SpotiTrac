<div align="center">

<img src="docs/assets/readme/app-icon.png" alt="SpotiTrac app icon: a yellow arrow bullet on a black subway sign" width="112">

# SpotiTrac

**A music journal for your Spotify playlists, styled like the New York subway.<br>Every song is a stop and every entry is a ticket. Share a playlist and find out who's actually vibing with your music.**<br>
React · Vite · Flask · SQLite · Spotify Web API

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Flask 3](https://img.shields.io/badge/Flask-3-000000?logo=flask&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-SQLite-003B57?logo=sqlite&logoColor=white)
![Spotify](https://img.shields.io/badge/Spotify-OAuth%20PKCE-1ED760?logo=spotify&logoColor=black)
![Tests](https://img.shields.io/badge/tests-35%20API%20%C2%B7%2056%20unit%20%C2%B7%2016%20e2e-3A8F36)
![Playwright](https://img.shields.io/badge/e2e-Playwright-2EAD33?logo=playwright&logoColor=white)
![Figma](https://img.shields.io/badge/designed%20in-Figma-F24E1E?logo=figma&logoColor=white)

[Overview](#overview) · [Screens](#screens) · [How it works](#how-it-works) · [Data model](#data-model) · [Design](#design) · [Quick start](#quick-start) · [Testing](#testing) · [Design notes](#design-notes-and-limitations) · [Roadmap](#roadmap)

</div>

<p align="center">
  <img src="docs/assets/readme/screens/home.png" alt="SpotiTrac home screen: a yellow MetroCard rider card with stats on the left, a black Top 3 most journaled songs board with subway line bullets, and the rider's playlists below" width="100%">
</p>

---

## Overview

You send a friend a playlist. They say they'll listen. Did they? SpotiTrac starts with your side of that conversation: connect Spotify, open any playlist, and write a line about each song as you listen. Your entries build up along the playlist like stops on a line, the home board ranks the songs you keep coming back to, and a **ride pass** shares a playlist with the entries you pick.

| | |
|---|---|
| **What it is** | A web app that keeps a journal for every song on your Spotify playlists |
| **Who it's for** | People who make playlists for friends and want to know they landed |
| **Spotify** | Sign in with Authorization Code + PKCE in the browser. Read only: nothing is posted to Spotify. |
| **Backend** | Flask API for accounts and the journal, SQLite through SQLAlchemy |
| **Sessions** | Signed JWT in an HttpOnly, SameSite=Lax cookie, plus a CSRF header on every write |
| **Look** | Modern NYC transit: Helvetica signage on ink, real subway line colours, MetroCard yellow for the one main action |
| **Tested** | 35 API tests (pytest), 56 unit tests (Vitest), 16 end-to-end tests (Playwright, real API, mocked Spotify) |

## Features

| Feature | Status |
|---|---|
| Sign up and log in with email, or **Continue with Spotify** | Done |
| Connect Spotify with PKCE and a `state` check, then link the Spotify ID to your account | Done |
| **Playlists** from your Spotify library, each with its own subway line bullet and colour | Done |
| **Journal entries per song**, shown as a timeline of stops under each track | Done |
| Spotify embed player that loads only when you press play | Done |
| **Home board**: top 3 most journaled songs, your playlists, and a time-of-day greeting | Done |
| **Rider card** (MetroCard sidebar): playlists, entries, songs journaled, top playlist | Done |
| **Profile**: stats, day streak, recent entries and top playlist | Done |
| **Share a playlist** as a ride pass with a quote from your journal, and copy its link | Done |
| Settings that persist, and disconnect Spotify at any time | Done |
| Rate limits, CSRF header, security headers, timing-safe login | Done |
| **See which friends listened** to a playlist you shared | Next |
| Friends can read the entries you chose to share | Planned |

## Screens

Real screenshots of the running app, captured by the Playwright suite against the Flask API with a mocked Spotify (`SCREENSHOTS=1 npm run test:e2e -- screens`).

<table>
  <tr>
    <td width="50%"><img src="docs/assets/readme/screens/login.png" alt="Login: a white ticket on a dark subway tile wall with a yellow mosaic trim, Log in and Continue with Spotify buttons"></td>
    <td width="50%"><img src="docs/assets/readme/screens/connect-spotify.png" alt="Connect Spotify: a black station sign reading Connect Spotify to SpotiTrac over the tile wall, with a list of what SpotiTrac can do"></td>
  </tr>
  <tr>
    <td align="center"><b>Log in.</b> The login form is a ticket on the station wall.</td>
    <td align="center"><b>Connect Spotify.</b> Says exactly what the app can and can't do.</td>
  </tr>
  <tr>
    <td><img src="docs/assets/readme/screens/playlist.png" alt="Playlist page: Late Night Commute header with an L bullet, then each song as a dark bar with play and Spotify buttons and its journal entries as a timeline of stops"></td>
    <td><img src="docs/assets/readme/screens/share-playlist.png" alt="Share a playlist: playlist list on the left and a black ride pass on the right with an L bullet, a quote and a yellow Copy link button"></td>
  </tr>
  <tr>
    <td align="center"><b>Playlist.</b> Each song is a stop. Entries line up under it.</td>
    <td align="center"><b>Share.</b> A ride pass with the link and a line from your journal.</td>
  </tr>
  <tr>
    <td><img src="docs/assets/readme/screens/profile.png" alt="Profile: a rider ticket with playlists, entries, songs and day streak tiles, recent entries and top playlist"></td>
    <td><img src="docs/assets/readme/screens/all-playlists.png" alt="All playlists: every Spotify playlist as a card with its line bullet, song count and journal entry count"></td>
  </tr>
  <tr>
    <td align="center"><b>Profile.</b> Stats, day streak and recent entries.</td>
    <td align="center"><b>All playlists.</b> Song and entry counts for each one.</td>
  </tr>
</table>

<details>
<summary><b>More screens</b>: sign up and settings</summary>

<br>

<img src="docs/assets/readme/screens/sign-up.png" alt="Sign up: a ticket form with username, email and password on the station wall">

<img src="docs/assets/readme/screens/settings.png" alt="Settings: toggles and the Spotify connection">

</details>

## How it works

### Architecture

The browser talks to two services. Spotify owns the music: playlists and tracks come straight from the Spotify Web API with the user's own access token. The Flask API owns the people and the words: accounts, sessions and journal entries. The two meet on `track_id` and `playlist_id`.

```mermaid
flowchart LR
    subgraph Browser["React app (Vite)"]
        UI["Screens<br/>Home · Playlist · Profile · Share · Settings"]
        LIB["LibraryContext<br/>profile, playlists, journal summary"]
        SA["spotifyAuth.js<br/>PKCE + Web API"]
        JS["journalService.js"]
        API["api.js<br/>cookies + CSRF header"]
        UI --> LIB
        LIB --> SA
        LIB --> JS --> API
        UI --> JS
    end

    subgraph Spotify["Spotify"]
        ACC["accounts.spotify.com<br/>authorize + token"]
        WEB["api.spotify.com<br/>/me · playlists · tracks"]
        EMB["open.spotify.com<br/>embed player"]
    end

    subgraph Server["Flask API (auth_app.py)"]
        AUTH["/auth/*<br/>register · login · link-spotify"]
        JOUR["/journal/*<br/>entries · summary · top-tracks"]
        GUARD["CSRF check · rate limits<br/>security headers"]
        DB[("SQLite<br/>SQLAlchemy")]
        GUARD --> AUTH --> DB
        GUARD --> JOUR --> DB
    end

    SA -- "PKCE redirect" --> ACC
    SA -- "Bearer access token" --> WEB
    UI -. "iframe on play" .-> EMB
    API -- "HttpOnly session cookie<br/>X-Requested-With: SpotiTrac" --> GUARD
    SA -- "POST /auth/link-spotify" --> API
```

### Connecting Spotify

The browser does the whole OAuth flow itself with PKCE, so there is no client secret anywhere. A random `state` is checked on the way back, and the one-time `code` is removed from the address bar so a reload can't reuse it.

```mermaid
sequenceDiagram
    actor R as Rider
    participant App as React app
    participant Acc as accounts.spotify.com
    participant Web as api.spotify.com
    participant API as Flask API

    R->>App: Continue (Connect Spotify)
    App->>App: make code_verifier, SHA-256 challenge, random state
    App->>Acc: redirect /authorize (client_id, challenge, state, scopes)
    Acc-->>R: Spotify consent screen
    R->>Acc: Agree
    Acc-->>App: redirect /home?code=…&state=…
    App->>App: state matches? strip ?code from the URL
    App->>Acc: POST /api/token (code, code_verifier)
    Acc-->>App: access_token, refresh_token, expires_in
    App->>Web: GET /me, GET /me/playlists
    Web-->>App: profile, playlists
    App->>API: POST /auth/link-spotify { spotify_id }
    API-->>App: 200 linked (409 if another account owns it)
```

React StrictMode runs effects twice in development, and a code can only be exchanged once, so `getAccessToken` shares one promise per code.

### Writing a journal entry

```mermaid
sequenceDiagram
    actor R as Rider
    participant P as Playlist screen
    participant API as Flask API
    participant DB as SQLite

    P->>API: GET /journal/entries?track_ids=a,b,c (one request per playlist)
    API->>DB: entries for this user and these tracks, oldest first
    DB-->>P: entries, grouped under each song
    R->>P: type a line, press WRITE
    P->>API: POST /journal/entry { text, track_id, playlist_id, track_name, track_image }
    API->>API: session cookie valid? CSRF header? text ≤ 2000 chars? image https?
    alt invalid
        API-->>P: 400 / 401 / 403 / 429 with a readable message
    else ok
        API->>DB: INSERT journal_entry
        API-->>P: 201 { entry }
        P-->>R: new stop on the timeline, toast "Entry saved"
    end
```

The home screen, rider card and profile all come from one call, `GET /journal/summary`: totals, entries per playlist, top 3 songs, the five most recent entries, and the day streak.

### Who sees what

```mermaid
stateDiagram-v2
    [*] --> SignedOut
    SignedOut --> SignedIn: log in / sign up (cookie set)
    SignedOut --> SpotifyCallback: Continue with Spotify
    SpotifyCallback --> Ready: code exchanged
    SignedIn --> NeedsSpotify: no Spotify session
    NeedsSpotify --> SpotifyCallback: Connect Spotify
    SignedIn --> Ready: Spotify session present
    Ready --> SignedIn: disconnect Spotify (Settings)
    Ready --> SignedOut: log out / session expired (401)
    SignedIn --> SignedOut: log out
```

`/profile` and `/settings` work without Spotify. `/home`, `/playlists` and `/share-playlist` sit behind `SpotifyGate`, which shows the Connect Spotify screen until there is a Spotify session.

### Front end classes

```mermaid
classDiagram
    direction LR
    class App {
        +AppRoutes()
        +isSignedIn() bool
    }
    class SignedInShell {
        +Toolbar
        +Outlet
    }
    class SpotifyGate {
        +children
        +shows ConnectSpotify until ready
    }
    class LibraryProvider {
        +spotify status
        +profile
        +playlists[]
        +summary
        +rider
        +entriesFor(playlistId)
        +reload()
    }
    class spotifyAuth {
        +redirectToAuthCodeFlow()
        +getAccessToken(code, state)
        +fetchSpotifyProfile()
        +fetchUserPlaylists()
        +linkSpotifyWithBackend(id)
        +logout()
    }
    class journalService {
        +addJournalEntry(entry)
        +getJournalEntriesForTracks(ids)
        +getJournalSummary()
        +getTopJournaledTracks()
    }
    class api {
        +apiFetch(path, options)
        +login(email, password)
        +register(username, email, password)
        +fetchCurrentUser()
        +hasSession() bool
    }
    class ApiError {
        +message
        +status
    }
    App --> SignedInShell
    SignedInShell --> LibraryProvider
    SignedInShell --> SpotifyGate
    LibraryProvider --> spotifyAuth
    LibraryProvider --> journalService
    journalService --> api
    spotifyAuth --> api
    api ..> ApiError : throws
```

<details>
<summary><b>REST API</b>: the routes in <code>auth_app.py</code></summary>

<br>

Every route except register, login, logout and health needs the `spotitrac_session` cookie. Every `POST`, `PUT`, `PATCH` and `DELETE` needs `X-Requested-With: SpotiTrac`, or it gets a 403.

| Method | Route | What it does | Limit |
|---|---|---|---|
| `POST` | `/auth/register` | Create an account, set the session cookie | 5/min, 20/h |
| `POST` | `/auth/login` | Log in with email and password | 10/min, 50/h |
| `POST` | `/auth/logout` | Clear the session cookie | |
| `GET` | `/auth/user` | The signed-in user | |
| `POST` | `/auth/link-spotify` | Link a Spotify ID (409 if another account has it) | 60/min |
| `POST` | `/journal/entry` | Save an entry for a track on a playlist | 60/min |
| `GET` | `/journal/entries/<track_id>` | Entries for one track | |
| `GET` | `/journal/entries?track_ids=a,b,c` | Entries for up to 500 tracks in one call | |
| `GET` | `/journal/top-tracks` | Top 5 most journaled tracks | |
| `GET` | `/journal/summary` | Totals, per playlist counts, top 3, recent 5, day streak | |
| `GET` | `/health` | Liveness check | |

Everything else is limited to 300 requests a minute per IP. Errors are always `{ "message": "…" }`, written for people, and never include exception text.

</details>

## Data model

The API stores only what Spotify can't: who you are and what you wrote. Playlists and tracks are referenced by their Spotify IDs, with the track name and cover copied onto each entry so the profile and home screens can draw without asking Spotify.

```mermaid
erDiagram
    USER ||--o{ JOURNAL_ENTRY : writes
    SPOTIFY_PLAYLIST ||--o{ JOURNAL_ENTRY : "playlist_id"
    SPOTIFY_TRACK ||--o{ JOURNAL_ENTRY : "track_id"
    SPOTIFY_PLAYLIST }o--o{ SPOTIFY_TRACK : contains

    USER {
        int id PK
        string username UK "3-32 chars"
        string email UK "lower-cased"
        string password_hash "werkzeug"
        string spotify_id UK "nullable"
        datetime created_at
    }
    JOURNAL_ENTRY {
        int id PK
        int user_id FK
        string track_id "Spotify ID"
        string playlist_id "Spotify ID"
        text text "1-2000 chars"
        string track_name "copied for display"
        string track_image "https only"
        datetime timestamp "UTC"
    }
    SPOTIFY_PLAYLIST {
        string id PK "lives in Spotify"
        string name
        int tracks_total
    }
    SPOTIFY_TRACK {
        string id PK "lives in Spotify"
        string name
        string artists
        int duration_ms
    }
```

`USER` and `JOURNAL_ENTRY` are the two tables in SQLite. The `SPOTIFY_*` entities are never stored; they come from the Web API on each visit.

## Design

Every screen was designed in Figma first. The design system and a clickable prototype are built **from code** by the scripts in [`design/figma/`](design/figma/README.md), through [figma-agent-bridge](https://github.com/rcamacho11/figma-agent-bridge). The CSS tokens in [`spotitrac/src/index.css`](spotitrac/src/index.css) mirror the Figma variables one to one.

<p align="center">
  <img src="docs/assets/readme/design/spotitrac.png" alt="Design system cover: the SpotiTrac wordmark on a black station sign over a tile wall, with S and T line bullets and the tagline Your music journal. Every song is a stop; every entry is a ticket." width="100%">
</p>

**Design cues: modern NYC transit.**

- **Signage on ink.** Headings and panels look like station signs: Helvetica Neue Bold, white on near-black `#141414`, with a thin rule across the top.
- **Line bullets.** Each playlist gets a round bullet with a letter, in a real subway line colour. Songs on a playlist use the same bullet language.
- **One yellow button.** MetroCard yellow `#FCCC0A` marks the single main action on a screen (Log in, Copy link). Spotify green is used only for Spotify actions.
- **Tickets for forms.** Login, sign up, the profile card and the share pass are tickets: notched sides, a dashed tear line, a barcode strip and `<<<<<<<<`.
- **Entries as stops.** Journal entries hang off a vertical line under each song, like stops on a route map.
- **The station wall.** Signed-out screens sit on flat vector subway tiles with a yellow mosaic trim.
- **Paper for reading.** Long text sits on paper `#F7F5F0` and white cards, never on coloured fills. Nothing is smaller than 12 px.

| Token | Hex | Used for |
|---|---|---|
| Ink | `#141414` | Text, signage panels, dark cards |
| Black | `#0A0A0A` | Toolbar and full-bleed dark screens |
| Paper | `#F7F5F0` | App background |
| MetroCard yellow | `#FCCC0A` | The one main action, the rider card, highlights |
| Express blue | `#0039A6` | Links, focus ring, selected states |
| Line blue · orange · purple | `#1E90D6` · `#FF6319` · `#B933AD` | Bullets, MetroCard stripes, the rider avatar |
| Line red | `#EE352E` | Errors and destructive actions only |
| Line green | `#00933C` | Success |
| Spotify | `#1ED760` | Spotify actions only |

Type is **Inter** for text and **Helvetica Neue Bold** for signs. Radii are 4 / 8 / 12 / 16 / 24 px and pills. Icons share one 24 px grid with 2 px square-ended strokes.

<p align="center">
  <img src="docs/assets/readme/design/colours.png" alt="Colour board: neutrals, brand yellows and the subway line colours, with text pairings that pass WCAG AA" width="100%">
</p>

<details>
<summary><b>More of the design system</b>: type, icons, buttons, cards and the splash screen</summary>

<br>

<img src="docs/assets/readme/design/typography.png" alt="Type scale: Helvetica Neue signage styles and Inter text styles">

<img src="docs/assets/readme/design/icons.png" alt="Icon set on a 24 px grid with 2 px strokes">

<img src="docs/assets/readme/design/buttons.png" alt="Buttons: yellow primary, ink, Spotify green, sign buttons with line bullets, and their hover states">

<img src="docs/assets/readme/design/cards-and-tickets.png" alt="Cards and tickets: playlist cards, song bars, the rider card and the ride pass">

**Splash**, designed in Figma with the train video looping behind it. It isn't built in the app yet.

<img src="docs/assets/readme/design/splash.png" alt="Splash screen: Next stop: your music journal, over a black and white subway car, with a Board now sign button">

</details>

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Front end | React 19, React Router 7, Vite 8 | Fast dev server, plain JSX, no framework lock-in |
| State | One `LibraryContext` for Spotify and journal data | Every signed-in screen needs the same data; load it once |
| Styling | Plain CSS with custom properties per component | Tokens match the Figma variables by name |
| Spotify | Web API + Authorization Code with PKCE, embed player | No client secret, no server-side Spotify calls |
| API | Flask 3, Flask-SQLAlchemy, Flask-CORS, Flask-Limiter, PyJWT | Small, readable, and enough for accounts and a journal |
| Database | SQLite by default, any SQLAlchemy URL through `DATABASE_URL` | Zero setup locally; Postgres in production |
| Tests | pytest, Vitest + Testing Library, Playwright | Each layer tested where it lives, plus the whole app end to end |
| Design | Figma, built by scripts through figma-agent-bridge | The design system is versioned with the code |

## Quick start

### Prerequisites

- Python 3.10+ and Node.js 18+
- A [Spotify app](https://developer.spotify.com/dashboard) with `http://127.0.0.1:3000/home` as a redirect URI (optional: the dev account works without one)

### Run it

```bash
git clone https://github.com/rcamacho11/SpotiTrac.git
cd SpotiTrac

python3 -m venv .venv && .venv/bin/pip install -r requirements.txt -r requirements-dev.txt
FLASK_DEBUG=1 .venv/bin/python auth_app.py      # API on :5000, seeds the dev account

cd spotitrac && npm install && npm start        # app on :3000
```

Open http://127.0.0.1:3000. The dev account (debug only) is `dev@spotitrac.local` / `metrocard123`, or press **Dev login** on the login ticket.

> The session cookie is SameSite=Lax, so the page and the API have to be on the same site. Use `127.0.0.1` for both, or `localhost` for both, not one of each.

### Configuration

The API reads `.env` (git-ignored; copy [`.env.example`](.env.example)). Real environment variables win.

| Variable | What it does |
|---|---|
| `SECRET_KEY` | Signs session tokens. Required outside debug, at least 32 characters: `python -c "import secrets; print(secrets.token_hex(32))"` |
| `SPOTITRAC_ORIGINS` | Comma-separated origins of the React app allowed by CORS, e.g. `https://spotitrac.app` |
| `DATABASE_URL` | Any SQLAlchemy URL. Default `sqlite:///music_app.db` |
| `TRUSTED_PROXIES` | Number of reverse proxies in front of the API (usually `1`), so rate limits see the real client IP. Leave unset if there are none. |
| `SESSION_COOKIE_SECURE` | `1` to always mark the cookie Secure. It already is on any request that arrives over HTTPS. |
| `RATELIMIT_STORAGE_URI` | Shared store for rate-limit counts with several workers, e.g. `redis://localhost:6379` |

Front-end build settings keep their `REACT_APP_` names: `REACT_APP_API_URL`, `REACT_APP_SPOTIFY_CLIENT_ID`, `REACT_APP_SPOTIFY_REDIRECT_URI`. `npm run build` writes to `spotitrac/build/`.

## Testing

```bash
.venv/bin/pytest -q                                   # 35 API tests
cd spotitrac && npm run test:unit                     # 56 unit tests (Vitest)
cd spotitrac && npx playwright install chromium && npm run test:e2e   # 16 end-to-end tests
SCREENSHOTS=1 npm run test:e2e -- screens             # the screenshots in this README
```

- **API (pytest):** sign up and log in, validation and duplicate emails, salted hashes, HttpOnly and Secure cookie flags, forged tokens, CSRF refusal, CORS, rate limits, large bodies, SQL injection as data, private entries, https-only images, the summary and the day streak.
- **Unit (Vitest):** PKCE helpers and the callback, the API client and its errors, the journal service, formatting, preferences, and the main components.
- **End to end (Playwright):** the real Flask API on a throwaway SQLite file and the Vite dev server, with Spotify's servers mocked in [`e2e/fixtures.js`](spotitrac/e2e/fixtures.js). It covers sign up, log in, dev login, forged and expired sessions, the PKCE redirect and a callback with the wrong `state`, writing an entry, the lazy player, profile, share and copy, settings, and the toolbar menus.

## Project layout

```text
SpotiTrac/
├── auth_app.py                 # the Flask API: accounts, sessions, journal, security
├── app.py                      # early prototype schema (playlists, likes, comments), not used
├── tests/test_auth_app.py      # API tests
├── spotitrac/                  # the React app
│   ├── src/
│   │   ├── App.jsx             #   routes, signed-in shell, log out
│   │   ├── context/            #   LibraryContext: Spotify + journal data for every screen
│   │   ├── services/           #   api.js, spotifyAuth.js (PKCE), journalService.js
│   │   ├── components/         #   screens, Toolbar, Sidebar (rider card), ui/ (bullets, icons, toast)
│   │   ├── lib/                #   formatting and preferences
│   │   └── index.css           #   design tokens, mirrored from Figma
│   └── e2e/                    # Playwright tests and the Spotify mock
├── design/figma/               # scripts that build the Figma design system and prototype
└── docs/assets/readme/         # screenshots and design exports used here
```

## Design notes and limitations

What I chose on purpose, and what I'd change next:

- **Spotify stays in the browser.** The app talks to Spotify with the user's own token, so the server never holds Spotify credentials and never proxies music data. The cost is that the server can't verify a `track_id`; it only stores IDs and the text written about them.
- **The session token is in an HttpOnly cookie, not `localStorage`.** A script injected into the page can't read it. Because cookies ride along on cross-site requests, every write also needs the `X-Requested-With` header, which another site can't add without a CORS preflight that only allows `SPOTITRAC_ORIGINS`.
- **The Spotify tokens are in `localStorage`.** PKCE in a single-page app has nowhere safer to put them without a backend token exchange. Moving the exchange and refresh to the API would fix that.
- **Track names and covers are copied onto each entry.** The home board and profile draw without one Spotify call per song. If a track is renamed on Spotify, old entries keep the old name.
- **"Who listened" isn't built yet.** Spotify doesn't let one user read another user's listening history. The plan is for friends to open the shared ride pass and connect Spotify themselves, so SpotiTrac can read their `recently-played` and check it against the playlist.
- **SQLite by default.** Fine for one process. Set `DATABASE_URL` for Postgres and `RATELIMIT_STORAGE_URI` for Redis before running more than one worker.
- **Known gaps:** there are no migrations yet (tables are made with `create_all`), and `app.py` is an unused early prototype.

## Roadmap

| Done | Next | Later |
|---|---|---|
| Accounts, Spotify PKCE, playlists, per-song journal, home board, rider card, profile and streak, share ride pass, settings, security hardening, Figma design system, unit and e2e tests | **See which friends listened** to a shared playlist, a public ride pass page, the splash screen from Figma | Friends reading shared entries, reactions on entries, Alembic migrations, deploy |

## License

Not chosen yet.
