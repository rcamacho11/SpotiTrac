// jest-dom adds matchers like toBeInTheDocument().
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';
import { webcrypto } from 'crypto';

// Older jsdom versions lack these; react-router 7 and the PKCE code use them.
if (!global.TextEncoder) global.TextEncoder = TextEncoder;
if (!global.TextDecoder) global.TextDecoder = TextDecoder;
if (!global.crypto?.subtle) {
  Object.defineProperty(global, 'crypto', { value: webcrypto, configurable: true });
}

beforeEach(() => {
  localStorage.clear();
});
