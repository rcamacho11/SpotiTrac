// End-to-end tests: the real Flask API (on a throwaway SQLite file) and the React dev server.
// Spotify's servers are mocked in the tests (e2e/fixtures.js), so no Spotify account is needed.
//
//   npm run test:e2e            (needs ../.venv: python3 -m venv .venv && .venv/bin/pip install -r requirements.txt)
const { defineConfig, devices } = require('@playwright/test');
const os = require('os');
const path = require('path');
const fs = require('fs');

const API_PORT = 5055;
const WEB_PORT = 3100;
const dbFile = path.join(os.tmpdir(), 'spotitrac-e2e.db');
// Start from an empty database. Workers load this file too, after the API is up: only the main
// process may delete it.
if (!process.env.TEST_WORKER_INDEX && fs.existsSync(dbFile)) fs.unlinkSync(dbFile);
const python = process.env.PYTHON || path.join(__dirname, '..', '.venv', 'bin', 'python');

module.exports = defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    viewport: { width: 1440, height: 1024 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1024 } } }],
  webServer: [
    {
      command: `"${python}" -c "import auth_app as a; a.initialize_db(); a.app.run(port=${API_PORT})"`,
      cwd: path.join(__dirname, '..'),
      url: `http://localhost:${API_PORT}/health`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        DATABASE_URL: `sqlite:///${dbFile}`,
        SECRET_KEY: 'e2e-secret-key-that-is-long-enough-for-hs256',
        SPOTITRAC_DEV_ACCOUNT: '1',
        RATELIMIT_ENABLED: '0', // the suite logs in far more often than a person would
        SPOTITRAC_ORIGINS: `http://localhost:${WEB_PORT},http://127.0.0.1:${WEB_PORT}`,
      },
    },
    {
      command: 'npm start',
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: {
        PORT: String(WEB_PORT),
        BROWSER: 'none',
        REACT_APP_API_URL: `http://localhost:${API_PORT}`, // same site as the page, for the cookie
        REACT_APP_SPOTIFY_REDIRECT_URI: `http://localhost:${WEB_PORT}/home`,
        REACT_APP_DEV_LOGIN: '1',
      },
    },
  ],
});
