# Gemilang Ramadhan’s portfolio

## Purpose and visual identity

Recruiters and technical reviewers should be able to identify Gemilang’s current role, scan his experience, inspect project evidence, and open the résumé or contact him from any screen. Keep the portfolio’s own layout and typography. Its bounded text columns and touch controls fit the [Fluent 2 layout guidance](https://fluent2.microsoft.design/layout), used here as a review reference. The breakpoints come from the space the portrait, navigation and project previews need.

[Static HTML](dist/index.html), [vanilla JavaScript](dist/script.js) and [Tailwind CSS 3](tailwind.config.js) provide the page. There is no UI component library. Three.js enhances the SVG replay. Preserve local DM Sans, the blue mark and punctuation, white background, monochrome portrait, employer marks and real project visuals. Keep professional claims consistent with the [résumé](dist/assets/portfolio_gemilang.pdf).

## Layout

The centered `.wrap` caps at 1160 CSS px. All widths below are viewport widths in CSS px. Use the browser’s default safe viewport insets. Keep the header sticky with matching anchor clearance. The open navigation list can scroll vertically within the remaining dynamic viewport height.

| Width | Outer edge / header | Grid and reading order |
| --- | --- | --- |
| 1101+ | 7vw, capped at 104 / 80 | Centered desktop navigation. Hero copy 64%, gap 6%, portrait 30%. Experience label 40%, gap 6%, details fill. Projects, profile and workshops use two equal tracks with a shared 32–56 gutter. Credentials use 18%, 35%, remainder with 24 gaps. |
| 901–1100 | 5vw / 80 | Hero 64% + 4% + 32%. Keep both project columns. Stack workshop caption actions below the title. |
| 801–900 | 5vw / 80 | Stack projects, LSS-01 first. Keep experience and profile paired. Hide the clock until the mobile portrait layout. |
| 681–800 | 5vw / 68 | Switch to the menu button. Stack each job, education before skills, and credential date, title and notes. Workshop photos stay paired with a 24 gutter. |
| 371–680 | max(20, 5vw) / 68 | One main track. Small portrait and location above role and name. Stack skill labels and workshop photos. Two contact columns. |
| 320–370 | 16 / 68 | Compact hero actions, single contact column. Keep all actions accessible. |

The simulator uses a container query at 465px to put its key below the mode buttons. Viewport widths through 530px enlarge map labels. The copyright panel selects QR widths of 180, 210 and 284 at container heights below 236, from 236 and from 298. Keep source image crops, chart coordinates, QR sampling and vessel geometry local to their media.

## Shared tokens and composition

[Tokens](src/tokens.css) are imported by [the authored stylesheet](src/input.css). Change the named role at the source, then regenerate [the deployed CSS](dist/output.css). Tailwind supplies the reset. Use the same tokens across components.

- Use `--ink`, `--body`, `--muted`, `--blue`, `--blue-hover`, `--paper`, `--wash` and `--line` for headings, prose, metadata, actions, interaction, surfaces and separators. The dark simulator and red Android gallery are confined to their project media.
- Set text with `--sans` and telemetry with `--mono`. Use `--text-name`, `--text-section`, `--text-subhead`, `--text-project`, `--text-job`, `--text-intro`, `--text-lead`, `--text-body`, `--text-ui`, `--text-meta` and `--text-caption`. The name is bold, headings semibold, actions medium, paragraphs regular. Use the corresponding `--weight-*`, `--leading-*` and `--tracking-*` values. Scale the name and headings with width, keep prose at 16 or larger and allow long labels to wrap.
- Use the `--s-*` steps in the token file for padding and gaps. Parents set sibling spacing. Group paragraph lines with 12, place headings closer to their content than to the preceding section, and separate sections with `--space` (64–96, or 52 on mobile). Use `--page-width`, `--edge`, `--header`, `--gutter` and `--prose-width` for shared bounds. Align section titles, job marks and project starts to the left edge. Align paired previews, tabs and links with subgrid.
- Use `--radius-control`, `--radius-media`, `--radius-project` and `--radius-portrait`. Use `--rule` for dividers and `--focus-width` with `--focus-gap` for keyboard focus. Center icons in `--target` (44px minimum) controls using `--icon-sm`, `--icon` and `--icon-lg`. Use one filled View projects action, an outlined Resume and secondary text links. Pair the active navigation color with an underline.
- Keep the project data and controls readable when motion is reduced. Keep the replay paused initially in that mode. Without JavaScript, show the original plot and stacked notes. On narrow screens use a static header with wrapping section links in place of the menu button. Cropping is intentional inside the phone frames, marks and portraits.

## Homepage film

Open the introduction on every homepage load and refresh. Center the video in a native dialog on a dimmed backdrop. Leave at least one `--target` above and below the picture for dismissal. Click or tap the backdrop or press Escape to close. Fit the 16∶9 video and controls within the dynamic viewport up to `--film-width`. Keep the animated palette and Anton display lettering inside the film. Use the 960×540 encode through the 680px hero breakpoint and 1600×900 above it. Use the shared paper, ink, blue, control and focus tokens for playback. Start with sound on each opening, including replay. If the browser blocks autoplay with sound, retry muted once. During muted autoplay, the first tap or click on the picture fades sound in over 0.8 seconds while playback continues. Preserve manual mute on later taps. Keep a white audio button centered below the video even when the inline controls fade. Label it Sound on when muted or at zero volume and Mute when audio is enabled. Keep its size and keyboard focus stable as the label changes. The audio button follows the video’s audio state. It fades audio in over 0.8 seconds and mutes immediately without changing playback. If both attempts are blocked, leave Play ready with sound. Show the poster until Play for reduced motion or data saving. Inside the frame, show only play or pause, elapsed time and the timeline over a transparent bottom gradient. Fade the controls on idle playback and show them when paused or using the keyboard. After dismissal or completion, keep the blue replay button in the lower right, clear of the footer link. When the gutter is too narrow, hide the disc on downward scroll and bring it back on upward scroll, at the footer or on keyboard focus. Only rotate the label when motion is allowed. Direct section links bypass the introduction.

## Interaction details

Direct links and history restoration land immediately. Use native smooth scrolling for section clicks when motion is allowed. On tall screens where Community and Contact share a destination, highlight the selected link. Keep the mobile menu within the viewport and contain its scrolling.

The video dismissal hint sits above the picture. On short screens move the replay disc beside or above the portrait when it would obscure the introduction. Use a compact play icon at the minimum touch size above the portrait and next to the 80px portrait through 370px. Keep the replay clear of project controls when scrolling up. Suspend the map while the film covers it and preserve the visitor’s play or pause choice. Reserve the full time label width and use three stable telemetry columns.

Serve the portrait at 288 or 696px from the original color PNG, retaining the monochrome filter. The Anargya mark uses a 192px WebP copy. Preserve the source files.

## Verification

Run `npm run build`, then `npm run preview`. With the local frontend-design skill installed, run the following from the project root.

```sh
scripts="${CODEX_HOME:-$HOME/.codex}/skills/frontend-design/scripts"
node "$scripts/tokens.cjs" src/tokens.css src/input.css
evidence=$(mktemp -d)
node "$scripts/capture.cjs" http://127.0.0.1:4173/#home "$evidence/home"
```

Check `/?intro` for playback, pause, sound, seeking, backdrop taps and clicks, Escape and completion. Dismiss the film and reload `/` to verify it reopens. Inspect full pages and detail crops at 320×740, 390×844, 768×1024, 844×390 and 1440×900, plus both sides of changed breakpoints. Review literal measurements in context, especially media geometry. Check overflow, blocked controls, focus, heading clearance, column alignment and label wrapping. Exercise the mobile menu and Escape, each section link, résumé actions, LSS-01 keyboard tabs, replay and sandbox, both JejakBatik views, contact and return to top. Compare reduced motion and fallback states. Keep screenshots outside the repository.
