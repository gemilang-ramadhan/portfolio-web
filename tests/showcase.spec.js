const { test, expect } = require('@playwright/test');

test.use({ launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
});

test('reduced motion shows the poster on entry and reload without fetching the movie', async ({ page, isMobile }) => {
  const media = [];
  page.on('request', req => {
    if (req.url().includes('/showcase.')) media.push(req.url());
  });
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('video')).toHaveJSProperty('paused', true);
  await expect(dialog.getByRole('button', { name: 'Play introduction' })).toBeVisible();
  expect(media).toHaveLength(1);
  expect(media[0]).toMatch(/showcase\.jpg$/);
  await expect(dialog.getByRole('button', { name: 'Close introduction' })).toHaveCount(0);
  const frame = await page.locator('#showcase video').boundingBox();
  const { width, height } = page.viewportSize();
  expect(Math.abs(frame.y + frame.height / 2 - height / 2)).toBeLessThan(1);
  expect(frame.y).toBeGreaterThanOrEqual(44);
  if (isMobile) await page.touchscreen.tap(width / 2, frame.y / 2);
  else await page.mouse.click(width / 2, frame.y / 2);
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  await page.reload();
  await expect(dialog).toBeVisible();
  await expect(page.locator('video')).toHaveJSProperty('paused', true);
  expect(media.every(url => url.endsWith('/showcase.jpg'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the intro plays on return and refresh even with the old seen flag', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => localStorage.setItem('portfolio.introSeen', '1'));
  const dialog = page.getByRole('dialog');
  const video = page.locator('video');
  await page.goto('/');
  await expect(dialog).toBeVisible();
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(dialog).toBeVisible();
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
});

test('links to sections bypass the player', async ({ page }) => {
  await page.goto('/#work');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('video')).not.toHaveAttribute('src');
  await expect(page.locator('#work h2')).toBeInViewport();
});

test('the first visit plays with audio and respects the mute button', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const video = page.locator('video');
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await expect(video).toHaveJSProperty('muted', false);
  await page.getByRole('button', { name: 'Mute', exact: true }).click();
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('paused', false);
  await page.keyboard.press('Escape');
  await page.locator('.film-replay').click();
  await expect(video).toHaveJSProperty('muted', false);
  await expect(page.locator('.film-audio')).toHaveAccessibleName('Mute');
});

test('blocked storage and autoplay leave manual play and dismissal usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Private'); } });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (navigator.userActivation.isActive) return play.call(this);
      return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'));
    };
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Play introduction' }).click();
  await expect(page.locator('video')).toHaveJSProperty('muted', false);
  await expect.poll(() => page.locator('video').evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await page.mouse.click(2, 2);
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('video')).toHaveJSProperty('paused', true);
});

test('a media error immediately reveals the portfolio', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/showcase.mp4', route => route.abort());
  const failed = page.waitForEvent('requestfailed', req => req.url().endsWith('showcase.mp4'));
  await page.goto('/');
  await failed;
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('link', {name: 'View projects'})).toBeInViewport();
});

async function visitWithSoundBlocked(page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.muted || navigator.userActivation.isActive) return play.call(this);
      return Promise.reject(new DOMException('Sound blocked', 'NotAllowedError'));
    };
  });
  await page.goto('/');
}

test('the only audio button stays below the picture and tracks mute and volume', async ({ page, isMobile }) => {
  await visitWithSoundBlocked(page);
  const video = page.locator('video');
  await expect(page.locator('.film-controls button')).toHaveCount(1);
  await expect(page.locator('.film-controls button')).toHaveClass('film-toggle');
  const action = page.locator('.film-audio');
  await expect(action).toHaveAccessibleName('Sound on');
  await expect(page.locator('.film-controls')).toHaveCSS('opacity', '0');
  await expect(action).toBeInViewport({ ratio: 1 });
  const frame = await video.boundingBox();
  const button = await action.boundingBox();
  expect(button.y).toBeGreaterThan(frame.y + frame.height);
  expect(button.height).toBeGreaterThanOrEqual(44);
  const elapsed = await video.evaluate(v => v.currentTime);
  if (isMobile) await action.tap();
  else await action.click();
  await expect(action).toHaveAccessibleName('Mute');
  expect(await action.boundingBox()).toEqual(button);
  await expect(video).toHaveJSProperty('muted', false);
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(elapsed);
  expect(await video.boundingBox()).toEqual(frame);

  if (isMobile) await action.tap();
  else await action.click();
  await expect(action).toHaveAccessibleName('Sound on');
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('paused', false);
  await page.locator('.film-toggle').click();
  await action.press('Enter');
  await expect(action).toHaveAccessibleName('Mute');
  await expect(action).toBeFocused();
  await action.press('Space');
  await expect(action).toHaveAccessibleName('Sound on');
  await expect(action).toBeFocused();
  await action.click();
  await expect(action).toHaveAccessibleName('Mute');
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate(v => { v.volume = 0; });
  await expect(action).toHaveAccessibleName('Sound on');
  await action.click();
  await expect(action).toHaveAccessibleName('Mute');
  await expect(video).toHaveJSProperty('volume', 1);
});

test('first picture tap fades in blocked audio without pausing and later taps respect manual mute', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    const createGain = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function () {
      const node = createGain.call(this);
      window.introGain = node.gain;
      return node;
    };
  });
  await visitWithSoundBlocked(page);
  const video = page.locator('video');
  const tap = () => isMobile ? video.tap() : video.click();
  await expect(video).toHaveJSProperty('muted', true);
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  if (isMobile) await expect(page.locator('.film-controls')).toHaveCSS('opacity', '0');
  const start = await video.evaluate(v => v.currentTime);
  await tap();
  await expect(video).toHaveJSProperty('paused', false);
  await expect(video).toHaveJSProperty('muted', false);
  await expect(page.locator('.film-audio')).toHaveAccessibleName('Mute');
  await page.waitForFunction(() => window.introGain?.value > 0 && window.introGain.value < 1, null, { timeout: 2000 });
  await expect.poll(() => page.evaluate(() => window.introGain.value)).toBe(1);
  expect(await video.evaluate(v => v.currentTime)).toBeGreaterThan(start);
  await page.locator('.film-audio').click();
  await tap();
  await expect(video).toHaveJSProperty('paused', true);
  await tap();
  await expect(video).toHaveJSProperty('paused', false);
  await expect(video).toHaveJSProperty('muted', true);
});

test('muted inline playback, sound, pause, seeking and automatic close', async ({ page, isMobile }) => {
  await visitWithSoundBlocked(page);
  const video = page.locator('video');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(video).toHaveJSProperty('videoWidth', isMobile ? 960 : 1600);
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('playsInline', true);
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await page.getByRole('button', {name: 'Pause introduction'}).click();
  await expect(video).toHaveJSProperty('paused', true);
  await page.getByRole('button', {name: 'Sound on'}).click();
  await expect(video).toHaveJSProperty('muted', false);
  const slider = page.getByRole('slider', {name: 'Introduction timeline'});
  await slider.press('End');
  await slider.press('ArrowLeft');
  await expect(slider).toHaveValue('23.8');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('23.9');
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeCloseTo(23.9);
  await page.getByRole('button', {name: 'Play introduction'}).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(video).not.toHaveAttribute('src');
  await expect(page.locator('.film-replay')).toBeInViewport();
});

test('controls overlay the picture, fade during playback and return on interaction', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const video = page.locator('#showcase video');
  const controls = page.locator('.film-controls');
  const picture = await video.boundingBox();
  const bar = await controls.boundingBox();
  expect(bar.y + bar.height).toBeLessThanOrEqual(picture.y + picture.height + 1);
  await expect(controls).toHaveCSS('opacity', '0');
  if (isMobile) await video.tap();
  else await video.hover();
  await expect(controls).toHaveCSS('opacity', '1');
  await expect(video).toHaveJSProperty('paused', false);
  await controls.getByRole('button', { name: 'Pause introduction' }).click();
  await expect(video).toHaveJSProperty('paused', true);
  await expect(controls).toHaveCSS('opacity', '1');
});

test('replay starts fresh, preserves scroll and releases media on every close', async ({ page }) => {
  await page.goto('/');
  const replay = page.getByRole('button', { name: 'Play intro video' });
  const dialog = page.getByRole('dialog');
  const video = page.locator('#showcase video');
  await expect(replay).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(replay).toBeInViewport();
  await expect(replay.locator('svg')).toHaveCSS('animation-name', 'none');
  await page.locator('footer').evaluate(el => el.scrollIntoView());
  const scroll = await page.evaluate(() => scrollY);
  for (const key of ['Enter', 'Space']) {
    await replay.press(key);
    await expect(dialog).toBeVisible();
    await expect(replay).toBeHidden();
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
    expect(await video.evaluate(v => v.currentTime)).toBeLessThan(5);
    await expect(video).toHaveJSProperty('muted', false);
    await page.getByRole('button', { name: 'Mute', exact: true }).click();
    await expect(video).toHaveJSProperty('muted', true);
    await video.evaluate(v => { v.currentTime = 12; });
    await page.keyboard.press('Escape');
    await expect(replay).toBeFocused();
    await expect(video).not.toHaveAttribute('src');
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
  }
  await page.reload();
  await expect(dialog).toBeVisible();
  await expect(video).toHaveJSProperty('paused', true);
  await page.keyboard.press('Escape');
  await expect(video).not.toHaveAttribute('src');
  await expect(replay).toBeInViewport();
});

test('the replay button clears the job copy and the footer link', async ({ page, isMobile }) => {
  await page.goto('/#home');
  await page.evaluate(() => document.fonts.ready);
  const replay = page.locator('.film-replay');
  const button = await replay.boundingBox();
  const copy = await page.locator('.job-copy').first().boundingBox();
  expect(button.x >= copy.x + copy.width || button.y + button.height <= copy.y).toBeTruthy();
  await page.locator('#work').evaluate(el => el.scrollIntoView());
  await expect(replay).toHaveCSS('opacity', isMobile ? '0' : '1');
  await page.evaluate(() => window.scrollBy(0, -100));
  await expect(replay).toHaveCSS('opacity', '1');
  await page.locator('footer').evaluate(el => el.scrollIntoView());
  await expect(replay).toHaveCSS('opacity', '1');
  const link = await page.locator('footer a').boundingBox();
  expect(link.x + link.width).toBeLessThan(button.x);
});

test('the replay button leaves Email and simulation controls clickable on short and narrow screens', async ({ page }) => {
  // A Playwright click can auto-scroll an obstructed control out from under the disc.
  const reachable = locator => locator.evaluate(el => {
    const box = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/#home');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.film-replay')).toBeInViewport({ ratio: 1 });
  expect(await reachable(page.locator('.socials [aria-label="Email"]'))).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  const replay = page.locator('.film-replay');
  await page.locator('.sim').evaluate(el => el.scrollIntoView());
  await expect(replay).toHaveCSS('opacity', '0');
  await page.setViewportSize({ width: 390, height: 744 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  await expect(replay).toHaveCSS('opacity', '0');
  for (const selector of ['.rate', '.reset']) {
    const control = page.locator(selector);
    // Scroll up until the button is exactly under the normal disc position.
    await control.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await control.evaluate(el => {
      const disc = document.querySelector('.film-replay').getBoundingClientRect();
      const box = el.getBoundingClientRect();
      window.scrollBy(0, box.y + box.height / 2 - disc.y - disc.height / 2);
    });
    await expect.poll(() => reachable(control)).toBe(true);
  }
});

test('LSS-01 freezes under the film and resumes only if playing', async ({ page }) => {
  await page.goto('/#work');
  const replay = page.locator('.film-replay');
  const video = page.locator('#showcase video');
  const elapsed = page.locator('.elapsed');
  await page.getByRole('button', { name: 'Play run' }).click();
  for (const playing of [true, false]) {
    if (!playing) await page.getByRole('button', { name: 'Pause run' }).click();
    await replay.press('Enter');
    await expect(page.locator('#showcase')).toBeVisible();
    const before = await elapsed.textContent();
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0.25);
    expect(await elapsed.textContent()).toBe(before);
    await page.keyboard.press('Escape');
    if (playing) await expect(elapsed).not.toHaveText(before);
    else await expect(page.getByRole('button', { name: 'Play run' })).toBeVisible();
  }
});
