const { defineConfig } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:4174';

module.exports = defineConfig({
  testDir: './tests',
  use: { baseURL, reducedMotion: 'reduce' },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npx --no-install sirv dist --dev --host 127.0.0.1 --port 4174',
    url: baseURL,
    stderr: 'ignore',
  },
});
