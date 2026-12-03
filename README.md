# SpotiTrac
A website where you can see if your friends actually listened to the playlists and songs you recommended. Finally find out who's vibing with your music 🎶

## Run it

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt -r requirements-dev.txt
FLASK_DEBUG=1 .venv/bin/python auth_app.py      # API on :5000, seeds the dev account
cd spotitrac && npm install && npm start        # app on :3000 (open http://127.0.0.1:3000)
```

Dev account (debug only): `dev@spotitrac.local` / `metrocard123`, or the **Dev login** button on the login screen.

## Tests

```bash
.venv/bin/pytest -q                                   # API unit tests
cd spotitrac && npm run test:unit                     # React unit tests (Jest)
cd spotitrac && npx playwright install chromium && npm run test:e2e   # end-to-end (real API, mocked Spotify)
SCREENSHOTS=1 npm run test:e2e -- screens             # screenshots to compare with design/figma/exports
```

## Deploying

The API refuses to start outside debug mode without a signing key. Locally it reads `.env`
(git-ignored; copy `.env.example`). On a server, set these as environment variables:

| Variable | What it does |
| --- | --- |
| `SECRET_KEY` | Signs session tokens. Required, at least 32 characters: `python -c "import secrets; print(secrets.token_hex(32))"` |
| `SPOTITRAC_ORIGINS` | Comma-separated origins of the React app allowed by CORS, e.g. `https://spotitrac.app` |
| `TRUSTED_PROXIES` | Number of reverse proxies in front of the API (usually `1`), so rate limits see the real client IP. Leave unset if there are none. |
| `SESSION_COOKIE_SECURE` | `1` to always mark the session cookie Secure (HTTPS only). It is already Secure on any request that arrives over HTTPS. |
| `RATELIMIT_STORAGE_URI` | Shared store for rate-limit counts when running several workers, e.g. `redis://localhost:6379` |

Rate limits per IP: login 10/min, sign-up 5/min, writes 60/min, everything else 300/min.

Sessions are an HttpOnly, SameSite=Lax cookie, so the React app and the API must be served from
the same site (e.g. `app.example.com` and `api.example.com`, or one domain). Requests that change
data must send `X-Requested-With: SpotiTrac`; the app does this for you.

The frontend is built with Vite (`npm start`, `npm run build` → `spotitrac/build/`). Build-time
settings keep their `REACT_APP_` names: `REACT_APP_API_URL`, `REACT_APP_SPOTIFY_CLIENT_ID`,
`REACT_APP_SPOTIFY_REDIRECT_URI`.
