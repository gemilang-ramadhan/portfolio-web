const { test, expect } = require('@playwright/test');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route =>
    new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort());
  // Exercise the portfolio after a first-time visitor dismisses the film.
  await page.goto('/');
  const intro = page.locator('#showcase');
  if (await intro.isVisible()) await page.keyboard.press('Escape');
});

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('navigation reaches every section and restores keyboard focus', async ({ page, isMobile }) => {
  const toggle = page.locator('#menu-toggle');
  const menu = page.locator('#mobile-menu');
  const links = page.locator(isMobile ? '#mobile-menu' : '.desktop-nav');
  if (isMobile) {
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await menu.getByText('Projects').press('Escape');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
  }
  for (const id of ['experience', 'work', 'profile', 'community', 'contact']) {
    if (isMobile) await toggle.tap();
    await links.locator('a[href="#' + id + '"]').click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL('/#' + id);
    const heading = page.locator('#' + id + ' h2');
    await expect(heading).toBeInViewport();
    const header = await page.locator('.site-header').boundingBox();
    expect((await heading.boundingBox()).y).toBeGreaterThanOrEqual(header.y + header.height - 1);
  }
  await page.getByText('Back to top').click();
  await expect(page.locator('h1')).toBeInViewport();
});

test('resume preview and both downloads serve the versioned PDF', async ({ page }) => {
  const pdf = readFileSync('dist/assets/portfolio_gemilang.pdf');
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  const version = createHash('sha256').update(pdf).digest('hex').slice(0, 8);
  const href = './assets/portfolio_gemilang.pdf?v=' + version;
  const preview = page.locator('.nav-resume');
  await expect(preview).toHaveAttribute('href', href);
  await expect(preview).toHaveAttribute('target', '_blank');
  await expect(preview).toBeVisible();
  for (const section of ['#profile', '#contact']) {
    const link = page.locator(section + ' a[download]');
    await expect(link).toHaveAttribute('href', href);
    const pending = page.waitForEvent('download');
    await link.click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe('CV-Gemilang.pdf');
    expect(readFileSync(await download.path()).equals(pdf)).toBe(true);
  }
});

test('LSS-01 keyboard tabs switch the visible notes and media together', async ({ page }) => {
  await page.locator('#overview-tab').focus();
  for (const [key, id] of [['ArrowRight', 'simulation'], ['End', 'copyright'], ['ArrowRight', 'overview']]) {
    await page.keyboard.press(key);
    const tab = page.locator('#' + id + '-tab');
    await expect(tab).toBeFocused();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveAttribute('id', id);
    await expect(page.locator('.thesis [data-panel]:visible')).toHaveAttribute('data-panel', id);
  }
});

test('LSS-01 reduced motion, replay telemetry and keyboard sandbox routing', async ({ page }) => {
  const slider = page.getByRole('slider');
  const elapsed = page.locator('.elapsed');
  await slider.scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: 'Play run' })).toBeVisible();
  await slider.press('End');
  await expect(elapsed).toHaveText('44.5 / 44.5 s');
  await expect(page.locator('.readout span').first()).toHaveText('51.2 m');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(slider).toHaveValue('0');

  await page.getByRole('button', { name: 'Sandbox' }).click();
  await expect(slider).toBeHidden();
  const grid = page.getByRole('button', { name: /Set a waypoint/ });
  // The start is an invalid destination. Convert map coordinates to CSS pixels.
  const start = await grid.evaluate(svg => {
    const { x, y } = new DOMPoint(1, 25).matrixTransform(svg.getScreenCTM());
    return { x, y };
  });
  await page.mouse.click(start.x, start.y);
  await expect(page.locator('.instruction')).toContainText('Select another point');
  await grid.press('Enter');
  await expect(page.locator('.instruction')).toContainText('Routing');
  await expect.poll(async () => parseFloat(await elapsed.innerText())).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Replay' }).click();
  await expect(slider).toHaveValue('0');
});

test('LSS-01 keeps its slider and readouts still as the digits change', async ({ page }) => {
  const slider = page.locator('.playback input');
  const positions = () => page.locator('.playback input, .readout span').evaluateAll(nodes =>
    nodes.map(node => {
      const { x, width } = node.getBoundingClientRect();
      return [x, width];
    }));
  await page.evaluate(() => document.fonts.ready);
  await slider.press('Home');
  const start = await positions();
  await slider.press('End');
  expect(await positions()).toEqual(start);
});

test('Community and Contact can share the last screen without losing the selected link', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 1366 });
  for (const id of ['community', 'contact', 'community']) {
    const link = page.locator('.desktop-nav a[href="#' + id + '"]');
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'location');
  }
});

test('LSS-01 replay starts even when the first frame timestamp predates Play', async ({ page }) => {
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.getByRole('button', { name: 'Play run' }).evaluate(button => {
    // A busy browser can deliver an already timestamped frame after Play.
    const request = window.requestAnimationFrame;
    const earlier = performance.now() - 16;
    window.requestAnimationFrame = callback => request.call(window, () => callback(earlier));
    try {
      button.click();
    } finally {
      window.requestAnimationFrame = request;
    }
  });
  await expect.poll(async () => parseFloat(await page.locator('.elapsed').innerText())).toBeGreaterThan(0);
});

test('JejakBatik gallery changes both media and caption', async ({ page }) => {
  for (const [name, image, caption] of [
    ['Training curves', '.curves', 'Loss and accuracy'],
    ['Android scan', '.screens', 'Ondel-Ondel'],
  ]) {
    const button = page.getByRole('button', { name });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.phones a:visible')).toHaveCount(1);
    await expect(page.locator('.phones ' + image)).toBeVisible();
    await expect(page.locator('.capstone figcaption')).toContainText(caption);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('section links, source plot, project notes and training link remain accessible', async ({ page }) => {
    await expect(page.locator('#menu-toggle')).toBeHidden();
    await page.locator('.desktop-nav a[href="#work"]').click();
    await expect(page.locator('#work h2')).toBeInViewport();
    await expect(page.locator('.fallback img')).toBeVisible();
    await expect(page.locator('.panels > div:visible')).toHaveCount(3);
    // Playwright text searches skip the contents of noscript.
    const training = page.locator('.capstone noscript a');
    await expect(training).toBeVisible();
    await expect(training).toHaveText('View training curves');
    await expect(training).toHaveAttribute('href', './assets/jejakbatik-training.jpg');
  });
});

test.describe('with motion enabled', () => {
  test.use({ reducedMotion: 'no-preference' });
  test('direct project links land without animating through earlier sections', async ({ page }) => {
    await page.goto('/?direct#work');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const heading = await page.locator('#work h2').boundingBox();
    expect(heading.y).toBeLessThan(page.viewportSize().height / 2);
  });

  test('LSS-01 plays with the SVG boat when the optional vessel bundle fails', async ({ page }) => {
    const blocked = page.waitForEvent('requestfailed', req => req.url().endsWith('/vessel.js'));
    await page.route('**/vessel.js', route => route.abort());
    await page.locator('.sim').scrollIntoViewIfNeeded();
    await blocked;
    await expect(page.locator('.plot-map .hull')).toBeVisible();
    await expect.poll(async () => parseFloat(await page.locator('.elapsed').innerText())).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Pause run' }).click();
    await expect(page.getByRole('button', { name: 'Play run' })).toBeVisible();
    for (const speed of ['4×', '1×', '2×']) {
      await page.locator('.rate').click();
      await expect(page.locator('.rate')).toHaveText(speed);
    }
  });
});
