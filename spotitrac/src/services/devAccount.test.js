import { DEV_ACCOUNT, devLoginEnabled, loginAsDevRider } from './devAccount';

describe('devLoginEnabled', () => {
  test('on in development', () => {
    expect(devLoginEnabled({ NODE_ENV: 'development' })).toBe(true);
  });
  test('off in production unless REACT_APP_DEV_LOGIN=1', () => {
    expect(devLoginEnabled({ NODE_ENV: 'production' })).toBe(false);
    expect(devLoginEnabled({ NODE_ENV: 'production', REACT_APP_DEV_LOGIN: '1' })).toBe(true);
  });
  test('REACT_APP_DEV_LOGIN=0 turns it off in development', () => {
    expect(devLoginEnabled({ NODE_ENV: 'development', REACT_APP_DEV_LOGIN: '0' })).toBe(false);
  });
});

test('loginAsDevRider logs in with the seeded account', async () => {
  localStorage.clear();
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ user: { username: 'trackrider' } }),
  });
  await loginAsDevRider();
  const [url, init] = global.fetch.mock.calls[0];
  expect(url).toMatch(/\/auth\/login$/);
  expect(JSON.parse(init.body)).toEqual({ email: DEV_ACCOUNT.email, password: DEV_ACCOUNT.password });
  expect(localStorage.getItem('signed_in')).toBe('1');
});
