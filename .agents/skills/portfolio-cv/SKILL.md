---
name: portfolio-cv
description: "Refresh Gemilang’s portfolio from a supplied CV, reconcile résumé claims with dist/index.html, or diagnose stale preview and download links. Use for the portfolio’s PDF workflow, excluding general page styling or standalone résumé writing."
---

# Update the portfolio CV

Example request — “Replace the downloadable CV with this PDF and update my experience.”

Work from the repository root containing [package.json](../../../package.json). Follow [verification setup](../../../README.md#verification) and use Poppler’s `pdftotext` for evidence. For page edits use `$frontend-design` and [DESIGN.md](../../../DESIGN.md).

1. Check `git status --short`. Confirm which supplied PDF is intended for publication. Compare `pdftotext -layout "$source" -` with `pdftotext -layout dist/assets/portfolio_gemilang.pdf -`, setting `source` to the supplied file. If extraction is empty, inspect the pages visually. Resolve conflicting versions before replacing anything.
2. For a requested replacement, copy the approved PDF to `dist/assets/portfolio_gemilang.pdf` and run `cmp "$source" dist/assets/portfolio_gemilang.pdf`. Run `sha256sum dist/assets/portfolio_gemilang.pdf`. Use the first eight hex digits after `?v=` on the header preview and the About and Contact downloads in [dist/index.html](../../../dist/index.html). Keep both download names `CV-Gemilang.pdf`.
3. For content updates compare metadata, hero, experience, projects and About against the evidence. Keep distinct evaluations separate as documented in [Selected projects](../../../README.md#selected-projects). Flag unsupported claims for review.
4. Run `npm run build` then `npm test -- --grep resume`. Both viewports should pass. A URL mismatch identifies an outdated version or link. For a download mismatch compare the served file with the approved source again. Open the preview manually and review changed states per DESIGN.md. The tests verify links and bytes. Accuracy still needs human review.

Keep source copies, extracted text and screenshots outside the project. The runner closes its server automatically.
