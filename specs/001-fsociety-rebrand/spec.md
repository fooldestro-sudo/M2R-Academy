# Feature Spec: FSociety Rebrand + Motion Upgrade

**Feature Branch**: `001-fsociety-rebrand`  
**Created**: 2026-11-28  
**Input**: User description: "edit the whole project change the name and persona of the project to FSociety, change the color pallette to black and gray, make motions and hovers and animations work as a professional frontend developer, senior mentor, add three.js and vue.js to improve the ui". Later correction: palette must be black and gray, not green.

## Problem Statement

The existing M2R-Academy site has a generic ink/emerald/sand identity. The owner wants the whole project to adopt an "FSociety" persona with a strict black-and-gray visual system, professional motion design, and two modern UI libraries (Vue 3 and Three.js) used for real interface improvements rather than decoration. The current site is a dependency-free static multi-page site deployed on GitHub Pages, so changes must not break auth, Firebase, localStorage, or existing page logic.

## Goals

- Replace every user-visible occurrence of the M2R-Academy name and tone with **FSociety** across all 14 HTML pages, shared JS i18n strings, SVG logo, docs, sitemap and robots.
- Apply a near-black + neutral-gray design system with measurable contrast and one consistent set of CSS variables.
- Add professional, accessible motion: hover states, reveal transitions, and continuous background animation that respects `prefers-reduced-motion`.
- Integrate **Vue 3** (global CDN build) and **Three.js** (ES module CDN) in ways that degrade gracefully if the CDN is unavailable.
- Preserve all functionality: Firebase auth, enrollment, leaderboard, profile, admin, video player, AR/EN language switch, and localStorage keys.

## Non-goals

- Rewriting the site into a Vue SPA or adding a build toolchain (Vite/Webpack).
- Renaming the GitHub repository or changing the GitHub Pages URL (`/M2R-Academy/`); that would break live links and Firebase config.
- Changing course/project JSON data, pricing, or founder identities.
- Removing or replacing Firebase, or migrating storage keys.
- Adding ads, analytics, or third-party tracking.
- Using any green tint in the active UI palette.

## Primary User Flow (Happy Path)

1. A visitor opens any page of the deployed site.
2. They see "FSociety" branding and a black/gray terminal-inspired interface.
3. The hero animates smoothly; hovering buttons, cards and nav links gives clear feedback.
4. On a device with reduced motion enabled, all continuous animation stops but content stays usable.
5. A signed-in user can still log in, enroll, track progress, view the leaderboard, and use admin tools exactly as before.

## User Stories (prioritized)

### P1 — Rebrand the whole project to FSociety

As the site owner, I want every visible trace of the old name replaced so the project reads as FSociety everywhere.

**Acceptance Scenarios**:
1. **Given** any of the 14 HTML pages, **When** the page loads, **Then** the `<title>`, meta description, OG/Twitter tags and visible brand text contain `FSociety` and contain no visible `M2R-Academy` string.
2. **Given** the AR/EN language toggle, **When** a visitor switches language, **Then** all brand-facing i18n strings in `assets/site.js` render as `FSociety` in both languages.
3. **Given** `assets/logo.svg`, **When** it is rendered in the header/footer, **Then** it uses a silver-gray-on-black FSociety mark.

### P2 — Black and gray design system

As a visitor, I want a high-contrast, consistent black/gray interface that still passes accessibility basics.

**Acceptance Scenarios**:
1. **Given** `assets/styles.css`, **When** it loads, **Then** `--bg-primary` is `#050505` and `--accent` is `#B8B8B8` (neutral silver gray), with all other palette variables derived from black/gray values only.
2. **Given** body text and primary buttons, **When** computed contrast is measured, **Then** text/background contrast is at least 4.5:1 and focus rings remain visible.

### P3 — Professional motion and hovers

As a visitor, I want purposeful hover and entrance motion that feels crafted, not distracting.

**Acceptance Scenarios**:
1. **Given** a primary button, outline button, nav link, card, chip, footer link or marquee control, **When** a pointer hovers it, **Then** it responds with a transform and/or grayscale glow transition of 150–300ms and returns cleanly on mouse-out.
2. **Given** a user with `prefers-reduced-motion: reduce`, **When** any page loads, **Then** all keyframe/transition/continuous animation is disabled while layout and content remain complete.

### P4 — Three.js hero background

As a visitor, I want a subtle animated silver-gray particle field behind the homepage hero that does not hurt performance.

**Acceptance Scenarios**:
1. **Given** `index.html` on a normal desktop browser, **When** the hero is in view, **Then** a Three.js canvas renders with neutral gray particles and the browser console reports no errors from the scene.
2. **Given** the tab is hidden or the hero is scrolled out of view, **When** animation frames would run, **Then** the render loop is paused; **And** device pixel ratio is capped at 1.5.

### P5 — Vue 3 UI widget

As a visitor, I want a live "system status" panel that demonstrates a modern reactive UI layer without breaking the static site.

**Acceptance Scenarios**:
1. **Given** a page containing the shared mount point, **When** Vue 3 loads, **Then** a reactive FSociety status panel renders with a live clock/status readout.
2. **Given** the Vue CDN fails to load, **When** the page renders, **Then** all original content and navigation remain fully usable (progressive enhancement).

## Requirements

### Functional

- **FR-001**: Replace visible brand strings in all `*.html` heads/bodies, `assets/site.js` i18n dictionaries, `README.md`, `M2R-Spec.md`, `target001.md`, `sitemap.xml`, `robots.txt`, and `assets/logo.svg`.
- **FR-002**: Keep internal compatibility aliases `window.M2R`, `window.M2RAuth`, `window.M2RFirebase` and all existing `localStorage` keys unchanged; add `window.FSociety` as the new public alias.
- **FR-003**: Provide one grayscale palette block in `:root` with `--bg-primary: #050505` and `--accent: #B8B8B8`; remove sand, emerald and green-tinted values from active styles, SVGs and the Three.js scene.
- **FR-004**: Add hover motion for buttons, nav links, cards, chips, footer links and the marquee control using transform/box-shadow only (no layout-shifting properties).
- **FR-005**: Add `@media (prefers-reduced-motion: reduce)` rule that disables animation/transition and the Three.js loop.
- **FR-006**: Load Three.js from a pinned CDN version as an ES module and initialise a hero particle/wireframe scene on `index.html` with DPR cap and visibility pause.
- **FR-007**: Load Vue 3 global build from a pinned CDN version and mount one shared reactive status widget; guard so missing CDN does not throw.
- **FR-008**: Publish via a new Git branch and pull request; do not force-push, delete, or rewrite history.

### Non-functional

- **NFR-001**: Added CDN dependencies must not block first paint (deferred loader and pinned dynamic `import()`).
- **NFR-002**: Three.js render loop must not exceed 60fps target and must pause when `document.hidden` is true.
- **NFR-003**: Accessible contrast ≥ 4.5:1 for body text and ≥ 3:1 for large text/UI borders.
- **NFR-004**: Zero uncaught console errors on the homepage in a real browser check.
- **NFR-005**: All 14 existing HTML pages must still load without 404s for local assets.

## Edge Cases

- `prefers-reduced-motion` enabled → no continuous animation, no Vue clock ticking unnecessarily.
- CDN blocked/offline → site remains fully functional; widget simply absent.
- WebGL unavailable → Three.js scene skipped silently; CSS gradient fallback remains.
- RTL (Arabic) layout → animations and widget alignment must work in both directions.
- Existing logged-in users with old localStorage keys → must stay logged in after rebrand.

## Success Criteria (measurable)

- **SC-001**: `grep -ri "M2R-Academy"` over user-visible source files returns zero matches outside intentional compatibility aliases and the GitHub Pages URL.
- **SC-002**: All 14 HTML pages return HTTP 200 from a local static server.
- **SC-003**: Browser console has zero uncaught errors on `index.html`.
- **SC-004**: Computed palette variables match `#050505` / `#B8B8B8` and no active green color tokens remain.
- **SC-005**: Reduced-motion emulation shows `animation-duration: 0s` / `transition-duration: 0s` on animated elements.

## Assumptions

- Brand rename means the **visible product identity**, not the GitHub repository name or Pages path; URLs stay `/M2R-Academy/` to avoid breaking links.
- "Persona" means renaming and reframing the tone to a hacking/collective "FSociety" voice while keeping the founders, courses and pricing unchanged.
- Vue 3 and Three.js are added via pinned CDN builds because the project has no package manager or build step.
- Palette exact values: `#050505` background, `#B8B8B8` accent, `#FFFFFF` hover, `#F2F2F2` primary text, `#A3A3A3` secondary text, `#2A2A2A` borders. The user's black-and-gray correction overrides the earlier palette wording.
- The verified working copy contains 14 HTML pages; all page counts refer to the actual repository contents.
- Changes are published on a new branch with a PR, not directly over `main`.

## Open Questions

- None blocking. All ambiguities are recorded as reversible assumptions above.
