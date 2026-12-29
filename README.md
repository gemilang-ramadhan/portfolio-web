# Gemilang Ramadhan – Portfolio

A static portfolio for Muhammad Gemilang Ramadhan’s work in network analysis, machine learning, and autonomous navigation.

## Development

Run `npm ci` and `npm run build` to generate the stylesheet and project scripts. Use `npm run dev` to watch CSS changes. Serve the site locally with `npm run preview` and open http://localhost:4173.

- Edit the deployed page directly in `dist/index.html`.
- Edit shared design tokens in `src/tokens.css` and component styles in `src/input.css`. The build replaces `dist/output.css`.
- Navigation, project tabs, the JejakBatik gallery and the Jakarta clock are in `dist/script.js`.
- Run `npm run build:projects` to rebuild `dist/simulation.js` and `dist/vessel.js` from `src/`.
- The site ships from `dist/`. It requires no runtime package installation or external font service.

## Verification

From the repository root use Node 22 and npm. After `npm ci`, install the Playwright browser once with `npx --no-install playwright install --only-shell chromium`. Run `npm run build` and then `npm test`. The tests serve the current `dist/` on loopback port 4174 and stop the server on exit. Leave that port free.

[Playwright checks](tests/portfolio.spec.js) cover navigation, résumé links, LSS-01, JejakBatik and JavaScript-disabled access in mobile and desktop Chromium. Use `npm test -- --project=mobile` for one viewport. For page edits also follow the visual checks in [DESIGN.md](DESIGN.md). GitHub Actions checks for changes in `dist/` after rebuilding a clean checkout, so include regenerated bundles with source changes.

### First-visit introduction

The [player](dist/script.js) loads the [showcase](dist/assets/showcase.mp4) on a first home visit. It remembers the visit using `portfolio.introSeen` in local storage. The floating Play intro video button opens the film from the start without leaving the current section. Use `/?intro` to preview first entry or `/#home` to go straight to the page. The static host must support MP4 byte ranges for seeking. Use `npm run preview` for local playback.

The [editable animation](reel/README.md) has its own dependencies. The normal site build leaves the rendered video and poster intact. Run `npm test -- tests/showcase.spec.js` for the [player checks](tests/showcase.spec.js).

## Design and content

The introduction uses the local portrait with a monochrome SVG filter. The source image stays in color. The Jakarta clock uses the browser’s time zone database. DM Sans and its SIL Open Font License are bundled in `dist/assets/fonts/`.

Experience entries show roles alongside their descriptions. The LSS-01 tabs share a single map area and text row. With JavaScript disabled, the source plot and project notes appear in sequence.

Keep professional details consistent with `dist/assets/portfolio_gemilang.pdf`. Its download filename is `CV-Gemilang.pdf`. Use the first eight SHA-256 hex digits of the PDF as the `?v=` value on all three résumé links.

The Huawei mark in the experience list comes from the [official Huawei logo](https://www.huawei.com/-/media/hcomponent-header/1.0.1.20260908162100/component/img/huawei_logo.png) stored in `dist/assets/huawei-logo.png`.

The [Kulkas Babe square logo](https://kulkasbabe.id/images/logo-square.png) is stored in `dist/assets/kulkas-babe-logo.png`.

## Selected projects

The [JejakBatik team repository](https://github.com/akhmdrdlo/JejakBatik-Capstone) provides the [Android scan screens](https://github.com/user-attachments/assets/49c7ecef-5092-4edf-acae-e75855206baa) and [training curves](https://github.com/user-attachments/assets/2a592829-49f4-44c3-a4dc-bca71552b46d). The 85% validation accuracy comes from the CV. The repository also shows a separate evaluation with 82.39% validation accuracy.

### LSS-01

`src/trajectory.json` contains all 446 position pairs from the USV project’s `evaluation/ddpg_lazytheta_ddpg_sapf_trajectory.csv`, rounded to five decimal places in metres. This is the run shown in `dist/assets/Figure_1.png`. It covers 51.2 m in 44.5 s. The separate fixed-parameter comparison uses other runs.

`src/simulation.js` interpolates the 10 Hz samples and derives speed and direction from positions. Fixed obstacle locations, the 8 m, 100° sensor footprint, and the initial positions and velocities of both moving obstacles follow `sim_params.py`. The sensor fan illustrates the forward field of view. The icon is enlarged for visibility. No DDPG model runs in the browser.

Scrub the timeline, restart or cycle through 1×, 2× and 4× playback. Sandbox mode uses an independent grid search with line-of-sight shortcuts in `src/navigation.js`. Tap the grid to plan around the six fixed obstacles or focus it and press Enter to navigate across the map. The original plot remains available without JavaScript.

The map loads `src/vessel.js` as it approaches the viewport. It uses [Three.js](dist/assets/three-license.txt) for a simplified model based on the LSS-01 photos and a wake tied to distance traveled. The SVG map includes a fallback boat for browsers without WebGL 2. Visitors who prefer reduced motion start with the replay paused.
