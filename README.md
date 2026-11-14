# Gemilang Ramadhan – Portfolio

A responsive, static portfolio centered on autonomous systems research, applied machine learning, and web development.

## Development

- `dist/index.html`: page content and semantic structure (the deployed HTML source).
- `src/input.css`: design tokens, component styles, and responsive layouts.
- `dist/script.js`: mobile navigation and active section tracking.
- `dist/assets/`: project images, optimized WebP photographs, and résumé.

Run `npm install`, then `npm run build` to regenerate `dist/output.css`. Use `npm run dev` to watch CSS changes. Serve `dist/` using any static HTTP server; for example, `python3 -m http.server 4173 --directory dist`.

## Design

The reading order is introduction, work experience, projects, background, outreach, and contact. Huawei, Kulkas Babe, and Anargya each appear once in the experience timeline; the projects section contains the USV thesis and JejakBatik. A warm paper palette, graphite typography, a restrained vermilion accent, and an editorial index structure create a technical dossier rather than a conventional landing page. The layout adapts at 1050, 800, and 540 pixels, with dedicated mobile navigation and reduced-motion support.

Content and reported project metrics are grounded in the existing portfolio and `dist/assets/portfolio_gemilang.pdf`. Update both sources when professional details change. Original photographs are retained; the page loads optimized WebP copies.


The active experience entry is Huawei, Data Analyst Intern (Sep 2026 – Present), based on `CV-Gemilang.pdf`. The current résumé is served at `dist/assets/portfolio_gemilang.pdf` to preserve the existing asset path; its download filename is `CV-Gemilang.pdf`.

The local Huawei logo at `dist/assets/huawei-logo.png` was sourced from Huawei's official website: https://www.huawei.com/-/media/hcomponent-header/1.0.1.20260908162100/component/img/huawei_logo.png. It is displayed in its original colors and proportions to identify the employer.
