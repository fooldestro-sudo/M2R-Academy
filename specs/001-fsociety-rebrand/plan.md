# Plan: FSociety Rebrand + Motion Upgrade

**Feature Branch**: `001-fsociety-rebrand`  
**Date**: 2026-11-28  
**Spec**: `/specs/001-fsociety-rebrand/spec.md`

## Summary

Rebrand the static M2R-Academy site to FSociety with a near-black/neon-green design system, add accessible hover/reveal motion, and layer in Three.js hero animation plus a Vue 3 status widget via pinned CDNs. Preserve auth, storage keys, URLs and all existing page behaviour.

## Technical Context (repo scan)

- **Stack**: static HTML + CSS + vanilla ES5-style JS, Firebase compat SDK, GitHub Pages. No build tool, no package.json.
- **Key files**: all `*.html` (14), `assets/styles.css`, `assets/site.js`, `assets/logo.svg`, `assets/fsociety-ui.js`, `README.md`, `M2R-Spec.md`, `target001.md`, `sitemap.xml`, `robots.txt`.
- **Shared chrome**: `assets/site.js` injects header/footer and holds AR/EN i18n dictionaries — the single highest-leverage rebrand point.
- **Compatibility constraints**: `window.M2R`, `window.M2RAuth`, `window.M2RFirebase`, `m2r-*` localStorage keys, Firebase project `m2r-academy`, Pages path `/M2R-Academy/`.
- **Spec artifacts**: `specs/001-fsociety-rebrand/{spec,decisions,plan,tasks}.md` only.

## Approach (mapped to primary user flow)

1. Rewrite i18n brand strings and all HTML heads/bodies to FSociety; update logo.
2. Replace palette variables in `:root` and dependent hardcoded colors in `styles.css`; verify contrast.
3. Add global motion utilities, hover states and reduced-motion kill switch.
4. Add Three.js hero scene on `index.html` with DPR cap, visibility pause and WebGL guard.
5. Add Vue 3 shared status widget via a new `assets/fsociety-ui.js`, mounted through `site.js` with CDN-failure guard.
6. Verify locally (static server + browser + greps), then push branch and open PR.

## Interfaces / APIs

- `window.FSociety` — new public namespace exposing `version`, `brand`, and `mountVueWidget()`.
- `window.M2R`, `window.M2RAuth`, `window.M2RFirebase` — unchanged compatibility aliases.
- CDN contracts: Vue 3 global build `vue@3.5.13/dist/vue.global.prod.js`; Three.js `three@0.170.0/build/three.module.js` via pinned dynamic `import()` in `assets/fsociety-ui.js`.
- Mount contract: an element with `id="fsociety-status"` is required by `assets/fsociety-ui.js`; absence is a no-op.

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
- **P2 scenarios 1–2** → computed-style check for `--bg-primary`/`--accent`; contrast calculation for body text and buttons.
- **P3 scenarios 1–2** → hover simulation on button/card/nav; reduced-motion emulation check for `animation-duration: 0s`.
- **P4 scenarios 1–2** → browser console check on `index.html`; scene pause check via `document.hidden`; DPR cap code inspection.
- **P5 scenarios 1–2** → widget mount check; CDN-blocked run to confirm page still usable.
- **Final** → serve locally, request all 14 pages, confirm HTTP 200 and no missing assets.

## Rollout Plan

- Work on branch `feature/fsociety-rebrand`.
- Push branch and open a PR against `main` with screenshots/description.
- Do not merge automatically; owner merges after review.

## Risks + Mitigations

- **Risk**: renaming visible strings accidentally breaks `window.M2R*` calls. → Use targeted string replacement scoped to display text; keep namespaces and run console check.
- **Risk**: Three.js scene hurts performance on low-end devices. → Cap DPR at 1.5, pause when hidden/out of view, respect reduced motion, provide CSS fallback.
- **Risk**: CDN blocked in some networks. → Guard all library usage; original static content must render regardless.
- **Risk**: contrast of neon green on near-black. → Use green for accents/borders only; body text stays near-white with ≥4.5:1.

## Assumptions

- Visible-name-only rebrand; repo/Pages URL unchanged.
- Pinned CDN versions are acceptable; no npm/build step.
- Branch + PR publication, not a direct push to `main`.
