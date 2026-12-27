# DSA Compass — Visual QA Report

**Date:** 2026-12-27  
**Screenshots Captured (Playwright Chromium):**
- `home-hero-1440-fixed.png` (1440×900 above-the-fold Midnight hero)
- `home-light-1440-fixed.png` (1440×900 full-page 10-section homepage)
- `problem-workspace-1440.png` (1440×900 `/problems/two-sum` workspace)
- `home-mobile-390-fixed.png` (390×844 mobile hero)

## Defects Caught via Screenshot Inspection & Fixed

1. **Low-contrast secondary button on Midnight hero (`Explore Roadmaps`)**:
   - *Cause:* Tailwind v4 specificity allowed `Button` `variant="outline"` (`bg-[var(--bg-surface)]` = `#FFFFFF`) to override `bg-[#162033]/85` while `text-slate-100` applied, producing near-invisible light text on white.
   - *Fix:* Replaced with explicit dark-surface button styling (`border-[#3f5578] bg-[#162033]/95 text-slate-100 hover:bg-[#1e2c45]`) in `src/app/page.tsx`.
2. **Low-contrast `Step Next` button in Interactive BFS Lab**:
   - *Cause:* Same `Button` `variant="outline"` override inside dark `#101827` panel.
   - *Fix:* Replaced with explicit dark-surface buttons (`bg-[#162033] text-slate-100 border-[#3f5578]`) in `src/components/home/traversal-preview.tsx`.
3. **Mobile hero pill wrapping & graph stroke behind headline**:
   - *Fix:* Shortened eyebrow pill to `Technical Learning Lab` (`whitespace-nowrap`) and reduced canvas opacity on mobile (`opacity-40 sm:opacity-100`) in `src/components/home/algorithm-graph-canvas.tsx`.

## Re-Verification Status

- `Explore Roadmaps`, `Start Practising →`, `Study Guide`, `Step Next`, `Reset`, and `Try Code Notebook` all render with crisp, readable contrast in post-fix screenshots.
- Problem detail workspace renders cleanly with Newsreader title, accessible `EASY` badge, Signal Blue CTA, 3 graduated examples, and balanced side-by-side `ProblemSolver` + `CodeNotebook` dock below the deep-navy code editor.
