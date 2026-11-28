# Decisions: FSociety Rebrand + Motion Upgrade

**Feature Branch**: `001-fsociety-rebrand`  
**Created**: 2026-11-28

## ADR-001: Rebrand visibly, preserve internal compatibility and static deployment

**Status**: Accepted  
**Date**: 2026-11-28

### Context

The site is a static, dependency-free GitHub Pages project. Its JavaScript exposes `window.M2R`, `window.M2RAuth`, `window.M2RFirebase`, and Firebase/localStorage keys are tied to the existing `m2r-academy` identity. A wholesale rename of globals, storage keys, repo name, or Pages path would break live sessions, auth, and inbound links. At the same time the owner wants the project's visible name and persona to become FSociety and wants Vue 3 + Three.js added without introducing a build pipeline.

### Options Considered

1. **Full rename**: rename globals, storage keys, repo, Pages path, and all docs to FSociety.
2. **Visible rebrand + compatibility aliases**: replace all user-facing strings/branding and add `window.FSociety`; keep old internal namespaces, storage keys, repo name and Pages URL as compatibility shims.
3. **Full Vue SPA rewrite**: convert all pages to Vue components with a build tool.

### Decision

We choose **Option 2**. User-facing identity becomes FSociety everywhere; internal namespaces, Firebase config, localStorage keys and the GitHub Pages path remain unchanged for backward compatibility. Vue 3 and Three.js are loaded from pinned CDNs as progressive enhancements, not as a rewrite.

### Consequences

**Positive:**
- Existing users, auth state, and links keep working.
- No build tooling or package manager needed; GitHub Pages deployment stays simple.
- New libraries fail safely; the site works without them.

**Negative:**
- Source still contains `M2R` identifiers in JS namespaces and URLs, which may look inconsistent to a reader.
- CDN dependency means the new widget/scene require network access; graceful degradation is required.
- Two naming systems must be documented so future contributors do not "fix" the aliases and break persistence.

## ADR-002: Keep the widget host stable and load Three.js by pinned dynamic import

**Status**: Accepted  
**Date**: 2026-11-28

### Context

The shared footer is re-rendered on every AR/EN toggle. Vue mounts only once into `#fsociety-status`, so replacing that host silently detaches the widget. The original plan also called for an import map in `index.html`, but this static site loads enhancements through `assets/site.js` on every page.

### Decision

- `renderChrome()` detaches and re-appends the existing `#fsociety-status` node instead of replacing it; language changes update the Vue component's labels in place via a `fsociety:langchange` event.
- Three.js stays a pinned ES module (`three@0.170.0/build/three.module.js`) loaded with dynamic `import()` from `assets/fsociety-ui.js`; no import map or HTML module tag is required.
- Reduced motion keeps one static render and one static clock readout, with no running intervals.

### Consequences

**Positive:**
- Language toggle no longer destroys the Vue widget.
- bfcache restore can safely re-create the hero scene after `pagehide` disposal.
- One enhancement loader works consistently on all pages without touching every HTML file.

**Negative:**
- The implementation intentionally differs from the earlier import-map wording in the plan; spec/plan/tasks are updated to match this decision.
- Widget styling lives entirely in `assets/styles.css`; the JS no longer injects duplicate CSS.
