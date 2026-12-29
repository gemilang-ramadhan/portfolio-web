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
    command: 'python3 -m http.server 4174 --bind 127.0.0.1 --directory dist',
    url: baseURL,
    stderr: 'ignore',
  },
});
