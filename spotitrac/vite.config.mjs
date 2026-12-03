// Vite (dev server and build) and Vitest (unit tests). Replaces Create React App (react-scripts),
// which is no longer maintained and pulled in dozens of known-vulnerable packages.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Keep the CRA variable names: REACT_APP_* from the environment or .env files reach the app as
  // import.meta.env.REACT_APP_*. Nothing else from the environment is exposed to the browser.
  envPrefix: 'REACT_APP_',
  // Always the installed React. A stray copy of React's package sits in ./react (committed by
  // accident); without this alias the dev server can pick it up next to the real one, and two
  // React copies break every hook ("Invalid hook call").
  resolve: {
    alias: { react: fileURLToPath(new URL('./node_modules/react', import.meta.url)) },
    dedupe: ['react', 'react-dom'],
  },
  server: {
    host: '127.0.0.1',
    port: Number(process.env.PORT) || 3000,
    strictPort: true,
    open: process.env.BROWSER !== 'none',
  },
  preview: { port: Number(process.env.PORT) || 3000 },
  build: { outDir: 'build', sourcemap: false },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
