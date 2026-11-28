# Decisions: FSociety Rebrand + Motion Upgrade

**Feature Branch**: `001-fsociety-rebrand`  
**Created**: 2026-11-28

## ADR-001: Visible rebrand with a strict black-and-gray palette, compatibility aliases and progressive enhancement

**Status**: Accepted  
**Date**: 2026-11-28

### Context

The site is a static, dependency-free GitHub Pages project. Its JavaScript exposes `window.M2R`, `window.M2RAuth`, `window.M2RFirebase`, and Firebase/localStorage keys are tied to the existing `m2r-academy` identity. Renaming globals, storage keys, repo name or Pages path would break live sessions, auth and inbound links.

The owner also corrected the visual brief: the FSociety identity must use **black and gray only**, with professional hover and motion feedback. Earlier green-accent wording is superseded. Vue 3 and Three.js must improve the UI without introducing a build pipeline or replacing the static architecture.

### Options Considered

1. **Full rename and rewrite**: rename globals, storage keys, repo, Pages path and convert all pages to a Vue SPA with a build tool.
2. **Visible rebrand with a colored accent**: keep compatibility but use a saturated accent color for glows and particles.
3. **Visible rebrand with strict grayscale + compatibility aliases**: replace all user-facing strings and visuals with FSociety, use a black/gray palette, add `window.FSociety`, and load Vue 3 + Three.js from pinned CDNs as progressive enhancements.

### Decision

We choose **Option 3**. User-facing identity becomes FSociety everywhere and the active palette is strictly black/gray: `#050505` background, `#B8B8B8` accent, `#FFFFFF` hover, `#F2F2F2` primary text, `#A3A3A3` secondary text, `#2A2A2A` borders. Internal namespaces, Firebase config, localStorage keys and the GitHub Pages path remain unchanged for backward compatibility.

Vue 3 loads as a pinned global build and mounts one shared status widget. Three.js loads as a pinned ES module through dynamic `import()` from `assets/fsociety-ui.js`; no import map or HTML module tag is required. The widget host is detached and re-appended, not replaced, so AR/EN toggles and bfcache restores keep the Vue instance and scene lifecycle stable. Reduced motion keeps one static render and one static clock readout, with no running intervals.

### Consequences

**Positive:**

- Existing users, auth state and links keep working.
- No build tooling or package manager is needed; GitHub Pages deployment stays simple.
- New libraries fail safely; the site works without them.
- Grayscale glows and transforms give hover feedback without introducing a second hue.
- Language toggle and bfcache restore no longer destroy the Vue widget or Three.js canvas.

**Negative:**

- Source still contains `M2R` identifiers in JS namespaces and URLs, which may look inconsistent to a reader.
- CDN dependency means the new widget/scene require network access; graceful degradation is required.
- Two naming systems must be documented so future contributors do not "fix" the aliases and break persistence.
- Strict grayscale limits semantic color coding; success, warning and error states must rely on text, shape and contrast rather than hue.
