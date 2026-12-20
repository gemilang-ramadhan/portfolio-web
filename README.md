# Gemilang Ramadhan – Portfolio

A static portfolio for Muhammad Gemilang Ramadhan’s work in network analysis, machine learning, and autonomous navigation.

## Development

Run `npm ci` and `npm run build` to generate the stylesheet. Use `npm run dev` to watch CSS changes. Serve the site locally with `python3 -m http.server 4173 --directory dist` and open http://localhost:4173.

- Edit the deployed page directly in `dist/index.html`.
- Edit styles in `src/input.css`. The build replaces `dist/output.css`.
- Navigation and the Jakarta clock are in `dist/script.js`.
- The site ships from `dist/`. It requires no runtime package installation or external font service.

## Design and content

The introduction uses the local portrait with a monochrome SVG filter. The source image stays in color. The Jakarta clock uses the browser’s time zone database. DM Sans and its SIL Open Font License are bundled in `dist/assets/fonts/`.

Experience entries show roles alongside their descriptions. The LSS-01 tabs share a single illustration area and text row. With JavaScript disabled, the notes appear in sequence. The LSS-01 project links to the simulation plot and thesis, and JejakBatik links to its GitHub repository.

Keep professional details consistent with `dist/assets/portfolio_gemilang.pdf`. Its download filename is `CV-Gemilang.pdf`.

The Huawei mark in the experience list comes from the [official Huawei logo](https://www.huawei.com/-/media/hcomponent-header/1.0.1.20260908162100/component/img/huawei_logo.png) stored in `dist/assets/huawei-logo.png`.

The [Kulkas Babe square logo](https://kulkasbabe.id/images/logo-square.png) is stored in `dist/assets/kulkas-babe-logo.png`.
