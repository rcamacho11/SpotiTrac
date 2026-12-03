// The dev test account (seeded by auth_app.py when FLASK_DEBUG=1 or SPOTITRAC_DEV_ACCOUNT=1).
// The login screen offers it only in development, or when REACT_APP_DEV_LOGIN=1 is set.
// It logs in for real, so the journal works, unlike the old fake "demo" token.
import { login } from './api';

export const DEV_ACCOUNT = {
  // The defaults are left out of production builds, so the bundle never carries a password.
  email: import.meta.env.REACT_APP_DEV_EMAIL || (import.meta.env.DEV ? 'dev@spotitrac.local' : ''),
  password: import.meta.env.REACT_APP_DEV_PASSWORD || (import.meta.env.DEV ? 'metrocard123' : ''),
};

// `env` is shaped like the old CRA process.env: NODE_ENV plus REACT_APP_* values.
export function devLoginEnabled(env = { ...import.meta.env, NODE_ENV: import.meta.env.MODE }) {
  if (env.REACT_APP_DEV_LOGIN === '0') return false;
  return env.NODE_ENV === 'development' || env.REACT_APP_DEV_LOGIN === '1';
}

export function loginAsDevRider() {
  return login(DEV_ACCOUNT.email, DEV_ACCOUNT.password);
}
