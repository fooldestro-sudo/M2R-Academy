# Tasks: FSociety Rebrand + Motion Upgrade

**Spec**: `/specs/001-fsociety-rebrand/spec.md`  
**Decisions**: `/specs/001-fsociety-rebrand/decisions.md`  
**Plan**: `/specs/001-fsociety-rebrand/plan.md`

## Instructions

- Group tasks by user story priority (P1, P2, ...).
- Every acceptance scenario has at least one implementation task and one verification task.
- Final task verifies all acceptance scenarios together.
- Palette is strictly black and gray; the earlier green-accent wording is superseded.

## P1 — Rebrand the whole project to FSociety

### Acceptance Scenario 1 (visible name on all pages)
- [x] [Impl] Replace `M2R-Academy` / `M2R Academy` / `M2R` display text in all 14 `*.html` files with `FSociety`, keeping canonical/Pages URLs unchanged.
- [x] [Impl] Update `assets/site.js` AR/EN i18n brand, footer, hero, story, WhatsApp and contact strings to FSociety.
- [x] [Impl] Redesign `assets/logo.svg` as a black/silver-gray FSociety mark with no green tint.
- [x] [Verify] Run a case-insensitive grep for visible old-name strings over HTML, `assets/site.js` and SVG; expect zero user-visible matches outside URLs/compat aliases.

### Acceptance Scenario 2 (language toggle)
- [x] [Impl] Ensure both `ar` and `en` dictionaries in `assets/site.js` use `FSociety` for `brand` and all brand-bearing keys.
- [x] [Verify] Open a page, toggle AR/EN, and confirm header/footer/hero show FSociety in both languages.

### Acceptance Scenario 3 (logo)
- [x] [Impl] Set SVG stroke/text to `#B8B8B8` / `#F2F2F2` on `#050505` background and retain `aria-label="FSociety"` where used.
- [x] [Verify] Inspect rendered header logo in browser; confirm silver-gray mark, no broken image and no green pixels.

## P2 — Black and gray design system

### Acceptance Scenario 1 (palette variables)
- [x] [Impl] In `assets/styles.css`, set `--bg-primary:#050505`, `--bg-secondary:#0B0B0B`, `--bg-card:#121212`, `--accent:#B8B8B8`, `--accent-hover:#FFFFFF`, text `#F2F2F2`/`#A3A3A3`, borders `#2A2A2A`; remove green/sand/emerald tokens.
- [x] [Impl] Replace hardcoded green-tinted RGB/hex values across `assets/styles.css`, `assets/logo.svg`, `assets/founders/*.svg`, `M2R-Spec.md` and the Three.js particle color with black/gray values.
- [x] [Verify] Read computed CSS custom properties in browser; assert exact hex values and zero active green color tokens.

### Acceptance Scenario 2 (contrast)
- [x] [Impl] Keep body text near-white and use neutral gray only for accents, borders and glows.
- [x] [Verify] Calculate contrast for body text and primary button; assert ≥4.5:1 / ≥3:1 and visible `:focus-visible` ring.

## P3 — Professional motion and hovers

### Acceptance Scenario 1 (hover feedback)
- [x] [Impl] Add transform/glow hover rules for `.btn-*`, `.site-nav__link`, `.card`, `.chip`, `.site-footer a` and `.marquee__toggle` with 150–300ms easing; add entrance reveal keyframes.
- [x] [Verify] Hover each control class in browser; observe grayscale transform/glow and clean return on mouse-out.

### Acceptance Scenario 2 (reduced motion)
- [x] [Impl] Add `@media (prefers-reduced-motion: reduce)` block disabling animations/transitions and the Three.js loop.
- [x] [Verify] Emulate reduced motion in browser; assert computed animation/transition durations are 0s and content is complete.

## P4 — Three.js hero background

### Acceptance Scenario 1 (scene renders)
- [x] [Impl] Add a pinned dynamic ES module import in `assets/fsociety-ui.js` creating a neutral silver-gray particle field behind the hero with the existing CSS gradient fallback.
- [x] [Verify] Load `index.html` in a browser; confirm canvas present, particles are gray and zero uncaught console errors.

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
- [x] Verify all acceptance scenarios above pass, then publish the corrected branch state to the open PR. Published through the authenticated GitHub browser session; PR #1 is open against `main`.

## Verification evidence

- `node --check` on `site.js`, `fsociety-ui.js`, `auth.js`, `firebase.js`: `JS_SYNTAX=PASS`.
- Local static verifier: `PAGES=14 FAILURES=0`, `ASSETS=19 FAILURES=0`; visible old-name grep: `VISIBLE_OLD_NAME_FAILURES=0`.
- Grayscale palette tokens observed in the browser: `--bg-primary:#050505`, `--bg-secondary:#0B0B0B`, `--bg-card:#121212`, `--accent:#B8B8B8`, `--accent-hover:#FFFFFF`, `--text-primary:#F2F2F2`, `--text-secondary:#A3A3A3`, `--border:#2A2A2A`.
- Source scan for old color values (`00FF66`, `6BFF9E`, `0A0F0B`, `0E140F`, `E8FFEF`, `8FB79A`, `6366f1`, `818cf8`, `1a1a35`, `0x00ff66`, phosphor/neon green) plus a neutral-RGBA check: zero color matches in active UI files; the last pale-green `--line-subtle` value was corrected to `rgba(242,242,242,.08)` and all RGBA triples are now neutral or black; remaining "green" matches are only the word in prose or method names such as `message`/`warnOnce`.
- Computed grayscale contrast: body text on background `18.21:1`, primary button on background `10.27:1`, muted text on background `8.08:1`; all exceed the required thresholds.
- Browser reload after grayscale patch: title/brand `FSociety`, Vue widget mounted, `window.FSociety` present, `window.M2R/M2RAuth/M2RFirebase` present, Three.js canvas present, zero console errors.
- Hover checks: `.btn-primary` transitions `0.2s` with `translateY(-1px)` and silver glow; `.card` transitions `0.22s` with `translateY(-4px)` and silver glow; `.site-nav__link` transitions `0.2s` with `translateY(-1px)` and inset ring; `.site-footer a` transitions `0.2s` to white; `.marquee__toggle` transitions `0.2s` with `translateY(-1px)`, white text and silver ring; pointer-out returns `.btn-primary` to base transform/shadow.
- AR/EN toggle: same widget host and same Vue instance retained; labels changed between Arabic and English.
- Reduced motion: `0s` animation/transition durations, hover transform `matrix(1, 0, 0, 1, 0, 0)` and `boxShadow: none`, clock unchanged after 1.2 s.
- Hidden-tab simulation: RAF count stayed at 1 after `document.hidden=true`; bfcache simulation recreated canvas after `pagehide`.
- Mobile check at 390px: `scrollWidth=390`, `innerWidth=390`, `overflow=false`.
- CDN failure simulation: localized fallback shown with content/nav intact; pinned CDN restored and final reload showed zero console errors.
- Audit fixes: `@axe-core/cli@4.13.0 --exit` reported zero violations on local `index.html`, `login.html`, and `signup.html`; semantic `header`/`footer` hosts are 14/14; marquee pause control is 44px with `aria-pressed`; login submit shows `Loading…`, `aria-busy=true`, and restores after failure.
- GitHub publication: branch `feature/fsociety-rebrand` created from `main` without force-push or history rewrite; PR #1 opened at `https://github.com/fooldestro-sudo/M2R-Academy/pull/1` and kept current through the authenticated browser session.
- Remote tree comparison after publication reported `LOCAL_FILES=44`, `DIFFERENT=0`, `MISSING_REMOTE=0`, and `ERRORS=0` against raw files on `feature/fsociety-rebrand`. The follow-up commits were made directly to that branch through the authenticated GitHub browser session; no force-push or history rewrite occurred.
