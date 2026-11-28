# Plan: FSociety Rebrand + Motion Upgrade

**Feature Branch**: `001-fsociety-rebrand`  
**Date**: 2026-11-28  
**Spec**: `/specs/001-fsociety-rebrand/spec.md`

## Summary

Rebrand the static M2R-Academy site to FSociety with a strict black-and-gray design system, add accessible hover/reveal motion, and layer in Three.js hero animation plus a Vue 3 status widget via pinned CDNs. Preserve auth, storage keys, URLs and all existing page behaviour.

## Technical Context (repo scan)

- **Stack**: static HTML + CSS + vanilla ES5-style JS, Firebase compat SDK, GitHub Pages. No build tool, no package.json.
- **Key files**: all `*.html` (14), `assets/styles.css`, `assets/site.js`, `assets/logo.svg`, `assets/fsociety-ui.js`, `assets/founders/*.svg`, `README.md`, `M2R-Spec.md`, `target001.md`, `sitemap.xml`, `robots.txt`.
- **Shared chrome**: `assets/site.js` injects header/footer and holds AR/EN i18n dictionaries — the single highest-leverage rebrand point.
- **Palette sources**: `assets/styles.css`, `assets/logo.svg`, `assets/founders/*.svg`, `M2R-Spec.md`, and the Three.js particle color in `assets/fsociety-ui.js`.
- **Compatibility constraints**: `window.M2R`, `window.M2RAuth`, `window.M2RFirebase`, `m2r-*` localStorage keys, Firebase project `m2r-academy`, Pages path `/M2R-Academy/`.
- **Spec artifacts**: `specs/001-fsociety-rebrand/{spec,decisions,plan,tasks}.md` only.

## Approach (mapped to primary user flow)

1. Rewrite i18n brand strings and all HTML heads/bodies to FSociety; update logo.
2. Replace palette variables in `:root`, dependent hardcoded colors, SVGs and Three.js particles with black/gray values; verify contrast.
3. Add global motion utilities, hover states and reduced-motion kill switch.
4. Add Three.js hero scene on `index.html` with DPR cap, visibility pause, WebGL guard and neutral gray particles.
5. Add Vue 3 shared status widget via a new `assets/fsociety-ui.js`, mounted through `site.js` with CDN-failure guard.
6. Verify locally (static server + browser + greps), then push branch changes and keep the PR current.

## Interfaces / APIs

- `window.FSociety` — new public namespace exposing `version`, `brand`, and `mountVueWidget()`.
- `window.M2R`, `window.M2RAuth`, `window.M2RFirebase` — unchanged compatibility aliases.
- CDN contracts: Vue 3 global build `vue@3.5.13/dist/vue.global.prod.js`; Three.js `three@0.170.0/build/three.module.js` via pinned dynamic `import()` in `assets/fsociety-ui.js`.
- Mount contract: an element with `id="fsociety-status"` is required by `assets/fsociety-ui.js`; absence is a no-op.
- Palette contract: `--bg-primary: #050505`, `--accent: #B8B8B8`, `--accent-hover: #FFFFFF`, `--text-primary: #F2F2F2`, `--text-secondary: #A3A3A3`, `--border: #2A2A2A`.

## Data Model / Migrations

- No schema changes. No localStorage key migrations. No Firebase changes.
- JSON data files (`data/*.json`) remain untouched.

## Security / Privacy

- CDN scripts are version-pinned: Vue via a deferred classic script, Three.js via dynamic ES module `import()`; no inline secrets.
- Existing Firebase config stays as-is; no new data collection.
- No tokens or credentials are written into repository files.

## Observability

- Browser console must be free of uncaught errors.
- `assets/fsociety-ui.js` logs a single concise warning when a CDN or WebGL is unavailable; no noisy logs.

## Test Strategy (map to acceptance scenarios)

- **P1 scenarios 1–3** → static grep over all HTML/JS/docs for visible `M2R-Academy`; visual header/footer check in EN and AR.
- **P2 scenarios 1–2** → computed-style check for `--bg-primary`/`--accent`; contrast calculation for body text and buttons; source scan for green color values.
- **P3 scenarios 1–2** → hover simulation on button/card/nav/chip/footer/marquee; reduced-motion emulation check for `animation-duration: 0s`.
- **P4 scenarios 1–2** → browser console check on `index.html`; scene pause check via `document.hidden`; DPR cap code inspection; particle color check.
- **P5 scenarios 1–2** → widget mount check; CDN-blocked run to confirm page still usable.
- **Final** → serve locally, request all 14 pages, confirm HTTP 200 and no missing assets.

## Rollout Plan

- Work on branch `feature/fsociety-rebrand`.
- Push branch changes to the open PR against `main`.
- Do not merge automatically; owner merges after review.

## Risks + Mitigations

- **Risk**: renaming visible strings accidentally breaks `window.M2R*` calls. → Use targeted string replacement scoped to display text; keep namespaces and run console check.
- **Risk**: Three.js scene hurts performance on low-end devices. → Cap DPR at 1.5, pause when hidden/out of view, respect reduced motion, provide CSS fallback.
- **Risk**: CDN blocked in some networks. → Guard all library usage; original static content must render regardless.
- **Risk**: grayscale contrast becomes flat or unreadable. → Use `#F2F2F2` body text, `#A3A3A3` secondary text, `#B8B8B8` accent, white hover, and verify ≥4.5:1 / ≥3:1.
- **Risk**: old green values remain in SVGs, docs or JS. → Run a repository-wide color scan after edits and require zero green matches in active UI files.

## Assumptions

- Visible-name-only rebrand; repo/Pages URL unchanged.
- User correction is authoritative: black/gray palette only; no green accent.
- Pinned CDN versions are acceptable; no npm/build step.
- Branch + PR publication, not a direct push to `main`.
