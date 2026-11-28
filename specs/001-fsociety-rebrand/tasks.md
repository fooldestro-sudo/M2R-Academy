# Tasks: FSociety Rebrand + Motion Upgrade

**Spec**: `/specs/001-fsociety-rebrand/spec.md`  
**Decisions**: `/specs/001-fsociety-rebrand/decisions.md`  
**Plan**: `/specs/001-fsociety-rebrand/plan.md`

## Instructions

- Group tasks by user story priority (P1, P2, ...).
- Every acceptance scenario has at least one implementation task and one verification task.
- Final task verifies all acceptance scenarios together.

## P1 — Rebrand the whole project to FSociety

### Acceptance Scenario 1 (visible name on all pages)
- [x] [Impl] Replace `M2R-Academy` / `M2R Academy` / `M2R` display text in all 14 `*.html` files with `FSociety`, keeping canonical/Pages URLs unchanged.
- [x] [Impl] Update `assets/site.js` AR/EN i18n brand, footer, hero, story, WhatsApp and contact strings to FSociety.
- [x] [Impl] Redesign `assets/logo.svg` as a black/green FSociety mark.
- [x] [Verify] Run a case-insensitive grep for visible old-name strings over HTML, `assets/site.js` and SVG; expect zero user-visible matches outside URLs/compat aliases.

### Acceptance Scenario 2 (language toggle)
- [x] [Impl] Ensure both `ar` and `en` dictionaries in `assets/site.js` use `FSociety` for `brand` and all brand-bearing keys.
- [x] [Verify] Open a page, toggle AR/EN, and confirm header/footer/hero show FSociety in both languages.

### Acceptance Scenario 3 (logo)
- [x] [Impl] Set SVG fill/stroke to `#00FF66` on transparent/black-friendly background and add `aria-label="FSociety"` where used.
- [x] [Verify] Inspect rendered header logo in browser; confirm green mark and no broken image.

## P2 — Black and green design system

### Acceptance Scenario 1 (palette variables)
- [x] [Impl] In `assets/styles.css`, set `--bg-primary:#050505`, `--bg-secondary:#0A0F0B`, `--bg-card:#0E140F`, `--accent:#00FF66`, `--accent-hover:#6BFF9E`, text `#E8FFEF`/`#8FB79A`, borders green-tinted; remove sand tokens.
- [x] [Impl] Replace hardcoded old-emerald/sand RGB values across `styles.css` and inline styles in HTML with the new variables.
- [x] [Verify] Read computed CSS custom properties in browser; assert exact hex values.

### Acceptance Scenario 2 (contrast)
- [x] [Impl] Keep body text near-white and use neon green only for accents, borders and glows.
- [x] [Verify] Calculate contrast for body text and primary button; assert ≥4.5:1 / ≥3:1 and visible `:focus-visible` ring.

## P3 — Professional motion and hovers

### Acceptance Scenario 1 (hover feedback)
- [x] [Impl] Add transform/glow hover rules for `.btn-*`, `.site-nav__link`, `.card`, `.chip`, `.site-footer a` with 150–300ms easing; add entrance reveal keyframes.
- [x] [Verify] Hover each control class in browser; observe transform/glow and clean return on mouse-out.

### Acceptance Scenario 2 (reduced motion)
- [x] [Impl] Add `@media (prefers-reduced-motion: reduce)` block disabling animations/transitions and the Three.js loop.
- [x] [Verify] Emulate reduced motion in browser; assert computed animation/transition durations are 0s and content is complete.

## P4 — Three.js hero background

### Acceptance Scenario 1 (scene renders)
- [x] [Impl] Add a pinned dynamic ES module import in `assets/fsociety-ui.js` creating a green particle field behind the hero with the existing CSS gradient fallback.
- [x] [Verify] Load `index.html` in a browser; confirm canvas present and zero uncaught console errors.

### Acceptance Scenario 2 (performance pause)
- [x] [Impl] Cap `devicePixelRatio` at 1.5, pause RAF when `document.hidden` or hero out of view, dispose resources on unload.
- [x] [Verify] Inspect code for the guards; simulate hidden tab and confirm render loop stops.

## P5 — Vue 3 UI widget

### Acceptance Scenario 1 (widget mounts)
- [x] [Impl] Add `assets/fsociety-ui.js` loading Vue 3 global build from pinned CDN and mounting a reactive status panel into `#fsociety-status`; expose `window.FSociety`.
- [x] [Impl] Inject the mount point and script via `assets/site.js` shared footer.
- [x] [Verify] Load a page in browser; confirm status panel renders with live readout.

### Acceptance Scenario 2 (CDN failure)
- [x] [Impl] Guard all Vue usage behind feature detection and try/catch.
- [x] [Verify] Block the Vue CDN in browser/network and confirm all original content and navigation remain usable.

## Final Verification

- [x] Serve the working copy locally and confirm all 14 HTML pages return HTTP 200 with no missing local assets.
- [x] Run the browser console check on `index.html` and an AR/EN toggle check.
- [x] [Verify] Toggle AR/EN while the Vue widget is mounted; confirm the widget stays mounted and its labels update in place.
- [x] [Verify] Simulate bfcache restore; confirm the Three.js canvas is recreated after `pagehide` disposal.
- [x] [Verify] Emulate reduced motion; confirm computed durations are `0s` and the clock does not tick.
- [x] Verify all acceptance scenarios above pass, then push branch `feature/fsociety-rebrand` and open a PR. Published through the authenticated GitHub browser session; PR #1 is open against `main`.

## Verification evidence

- `node --check` on `site.js`, `fsociety-ui.js`, `auth.js`, `firebase.js`: `JS_SYNTAX=PASS`.
- Local static verifier: `PAGES=14 FAILURES=0`, `ASSETS=19 FAILURES=0`; visible old-name grep: `VISIBLE_OLD_NAME_FAILURES=0`.
- Browser reload after restoring pinned Vue CDN: title/brand `FSociety`, tokens `#050505`/`#00FF66`, Vue widget mounted, `window.FSociety` present, `window.M2R/M2RAuth/M2RFirebase` present, canvas `1750x714`, zero console errors.
- AR/EN toggle: same widget host and same Vue instance retained; labels changed between Arabic and English.
- Hover checks: button transform `translateY(-1px)` plus green glow, card transform `translateY(-4px)` plus green glow, nav glow, 200/220 ms transition durations.
- Reduced motion: `0s` animation/transition durations, clock unchanged over 2.2 s, hover glow retained with `transform: none`.
- Hidden-tab simulation: RAF count stayed at 1 after `document.hidden=true`; bfcache simulation recreated canvas after `pagehide`.
- Contrast calculations: body text 19.39:1, primary button 15.04:1, focus ring 15.04:1, muted text 4.81:1.
- CDN failure simulation: localized fallback shown with content/nav intact; pinned CDN restored and final reload showed zero console errors.
- GitHub publication: branch `feature/fsociety-rebrand` created from `main` without force-push or history rewrite; 4 commits pushed; PR #1 opened at `https://github.com/fooldestro-sudo/M2R-Academy/pull/1`.
- PR verification: `PR_STATE=open`, `PR_DRAFT=False`, `BASE=main`, `HEAD=feature/fsociety-rebrand`, `MERGEABLE=True`, `MERGEABLE_STATE=clean`, `CHANGED_FILES=26`, `COMMITS=4`.
- Remote tree comparison: 44 local files checked against the branch tree; `MISMATCHES=0`.
