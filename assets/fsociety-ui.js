/**
 * FSociety UI enhancements (progressive enhancement only).
 *
 * - Vue 3 global build mounts a compact, accessible system-status widget.
 * - Three.js ES module draws a subtle neutral silver-gray particle field in .hero-split.
 *
 * Loaded as a deferred script by assets/site.js. This file never touches
 * window.M2R, window.M2RAuth or window.M2RFirebase.
 */
(function () {
  'use strict';

  if (window.__fsocietyUiBooted) {
    return;
  }
  window.__fsocietyUiBooted = true;

  var VUE_SRC = 'https://unpkg.com/vue@3.5.13/dist/vue.global.prod.js';
  var THREE_SRC = 'https://unpkg.com/three@0.170.0/build/three.module.js';
  var MAX_PIXEL_RATIO = 1.5;
  var CARD_INTERVAL_MS = 5000;
  var NORMAL_CLOCK_MS = 1000;
  var MOUNT_WAIT_MS = 5000;
  var FALLBACK_TEXT_EN = 'FSociety status panel unavailable. All courses, navigation and account tools remain usable.';
  var FALLBACK_TEXT_AR = 'لوحة حالة FSociety غير متاحة. كل الكورسات والتنقل وأدوات الحساب تظل قابلة للاستخدام.';

  function currentLang() {
    try {
      if (document.documentElement.lang === 'en' || document.documentElement.lang === 'ar') {
        return document.documentElement.lang;
      }
      return window.localStorage && window.localStorage.getItem('m2r.lang') === 'en' ? 'en' : 'ar';
    } catch (ignored) {
      return 'ar';
    }
  }

  function fallbackText() {
    return currentLang() === 'en' ? FALLBACK_TEXT_EN : FALLBACK_TEXT_AR;
  }

  function widgetLabels() {
    return currentLang() === 'en'
      ? { title: 'FSociety // SYSTEM STATUS', clock: 'CLOCK', status: 'STATUS', cards: 'CARDS', online: 'ONLINE' }
      : { title: 'FSociety // حالة النظام', clock: 'الساعة', status: 'الحالة', cards: 'الكورسات', online: 'متصل' };
  }

  var warned = false;
  var vuePromise = null;
  var cleanups = [];
  var timers = { clock: 0, cards: 0 };
  var mountedVm = null;
  var motionUnsub = null;
  var pageHidden = false;

  /** Emit at most one concise warning for unavailable optional dependencies. */
  function warnOnce(message) {
    if (warned) {
      return;
    }
    warned = true;
    try {
      console.warn('[FSociety] ' + message);
    } catch (ignored) {
      /* console may be unavailable in hardened environments */
    }
  }

  /** @returns {boolean} True when the user asked for reduced motion. */
  function isReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (ignored) {
      return false;
    }
  }

  /** Subscribe to motion-preference changes with an idempotent unsubscribe. */
  function watchMotion(handler) {
    try {
      if (!window.matchMedia) {
        return function () {};
      }
      var query = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (typeof query.addEventListener === 'function') {
        query.addEventListener('change', handler);
        return function () {
          query.removeEventListener('change', handler);
        };
      }
      if (typeof query.addListener === 'function') {
        query.addListener(handler);
        return function () {
          query.removeListener(handler);
        };
      }
    } catch (ignored) {
      /* preference watching is optional */
    }
    return function () {};
  }

  /** Keep one widget motion watcher alive across bfcache restores. */
  function watchWidgetMotion(vm) {
    if (!vm) return;
    if (motionUnsub) {
      try { motionUnsub(); } catch (ignored) {}
      motionUnsub = null;
    }
    motionUnsub = watchMotion(function () {
      startTimers(vm);
    });
  }

  /** Run a callback once the document is safe to modify. */
  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
    } else {
      callback();
    }
  }

  /** Count course cards with the shared card selector. */
  function countCards() {
    return document.querySelectorAll('.card').length;
  }

  /** @param {Date} date @returns {string} Compact 24-hour clock readout. */
  function formatClock(date) {
    try {
      return date.toLocaleTimeString([], { hour12: false });
    } catch (ignored) {
      return date.toTimeString().slice(0, 8);
    }
  }

  /** Insert one static, accessible fallback when the widget cannot mount. */
  function insertFallback(message, host) {
    try {
      if (document.querySelector('.fsociety-widget-fallback')) {
        return;
      }
      var node = document.createElement('div');
      node.className = 'fsociety-widget-fallback';
      node.setAttribute('role', 'status');
      node.textContent = message || fallbackText();
      (host || document.body).appendChild(node);
    } catch (ignored) {
      /* never break the page because of the enhancement */
    }
  }

  /** Remove a previously inserted fallback after a successful Vue mount. */
  function clearFallback() {
    try {
      var nodes = document.querySelectorAll('.fsociety-widget-fallback');
      for (var i = 0; i < nodes.length; i += 1) {
        if (nodes[i].parentNode) {
          nodes[i].parentNode.removeChild(nodes[i]);
        }
      }
    } catch (ignored) {
      /* no-op */
    }
  }

  /** Load the pinned Vue global build once, without blocking first paint. */
  function ensureVue() {
    if (vuePromise) {
      return vuePromise;
    }
    if (window.Vue && typeof window.Vue.createApp === 'function') {
      vuePromise = Promise.resolve(window.Vue);
      return vuePromise;
    }
    vuePromise = new Promise(function (resolve, reject) {
      var settled = false;
      function finish(failure) {
        if (settled) {
          return;
        }
        settled = true;
        if (!failure && window.Vue && typeof window.Vue.createApp === 'function') {
          resolve(window.Vue);
        } else {
          reject(failure || new Error('Vue global build unavailable'));
        }
      }
      var script = document.createElement('script');
      script.src = VUE_SRC;
      script.async = true;
      script.defer = true;
      script.setAttribute('data-fsociety-vue', '3.5.13');
      script.onload = function () {
        finish(null);
      };
      script.onerror = function () {
        finish(new Error('Vue CDN unavailable'));
      };
      (document.head || document.body).appendChild(script);
    });
    return vuePromise;
  }

  /** Resolve the shared mount point, with a bounded wait for shared-chrome JS. */
  function waitForMount() {
    return new Promise(function (resolve) {
      var el = document.getElementById('fsociety-status');
      if (el) {
        resolve(el);
        return;
      }
      var elapsed = 0;
      var poll = window.setInterval(function () {
        el = document.getElementById('fsociety-status');
        elapsed += 100;
        if (el || elapsed >= MOUNT_WAIT_MS) {
          window.clearInterval(poll);
          resolve(el || null);
        }
      }, 100);
    });
  }

  function stopTimers() {
    if (timers.clock) {
      window.clearInterval(timers.clock);
      timers.clock = 0;
    }
    if (timers.cards) {
      window.clearInterval(timers.cards);
      timers.cards = 0;
    }
  }

  /** Tick the clock and recompute the card count; reduced motion stays static. */
  function startTimers(vm) {
    stopTimers();
    if (!vm) {
      return;
    }
    if (isReducedMotion()) {
      try {
        vm.clock = formatClock(new Date());
        vm.cards = countCards();
      } catch (ignored) {
        /* keep the widget readable */
      }
      return;
    }
    timers.clock = window.setInterval(function () {
      try {
        vm.clock = formatClock(new Date());
      } catch (ignored) {
        /* keep the widget readable */
      }
    }, NORMAL_CLOCK_MS);
    timers.cards = window.setInterval(function () {
      try {
        vm.cards = countCards();
      } catch (ignored) {
        /* keep the widget readable */
      }
    }, CARD_INTERVAL_MS);
  }

  /** Update labels in place after the AR/EN toggle preserves the mounted host. */
  function updateWidgetLanguage(vm) {
    if (!vm) {
      return;
    }
    try {
      var labels = widgetLabels();
      vm.labels = labels;
      vm.status = labels.online;
      vm.clock = formatClock(new Date());
      vm.cards = countCards();
    } catch (ignored) {
      /* keep the widget readable */
    }
    try {
      var fallback = document.querySelector('.fsociety-widget-fallback');
      if (fallback) {
        fallback.textContent = fallbackText();
      }
    } catch (ignored) {
      /* fallback may not exist */
    }
  }

  /** Mount the reactive Vue status panel into an existing host element. */
  function mountWidgetInto(Vue, host) {
    if (host.__fsocietyVm) {
      mountedVm = host.__fsocietyVm;
      updateWidgetLanguage(mountedVm);
      startTimers(mountedVm);
      watchWidgetMotion(mountedVm);
      return;
    }
    var labels = widgetLabels();
    var template = [
      '<section class="fsociety-widget" aria-label="' + labels.title + '">',
      '<h2 class="fsociety-widget__title">{{ labels.title }}</h2>',
      '<dl class="fsociety-widget__list">',
      '<div class="fsociety-widget__row"><dt>{{ labels.clock }}</dt><dd>{{ clock }}</dd></div>',
      '<div class="fsociety-widget__row"><dt>{{ labels.status }}</dt><dd><span role="status" aria-live="polite">{{ status }}</span></dd></div>',
      '<div class="fsociety-widget__row"><dt>{{ labels.cards }}</dt><dd>{{ cards }}</dd></div>',
      '</dl>',
      '</section>'
    ].join('');
    var app = Vue.createApp({
      data: function () {
        return {
          labels: labels,
          clock: formatClock(new Date()),
          status: labels.online,
          cards: countCards()
        };
      },
      template: template
    });
    var vm = app.mount(host);
    host.__fsocietyVm = vm;
    mountedVm = vm;
    clearFallback();
    startTimers(vm);
    watchWidgetMotion(vm);
  }

  /** Mount the widget or show a static fallback; never rejects. */
  function mountWidget() {
    return ensureVue().then(function (Vue) {
      return waitForMount().then(function (host) {
        if (!host) {
          insertFallback(fallbackText(), document.body);
          return;
        }
        try {
          mountWidgetInto(Vue, host);
        } catch (ignored) {
          insertFallback(fallbackText(), host);
        }
      });
    }).catch(function () {
      warnOnce('Vue CDN unavailable; showing the static status fallback.');
      insertFallback(fallbackText(), document.getElementById('fsociety-status') || document.body);
    });
  }

  /** Expose a small, additive API without replacing any existing namespace. */
  function exposeApi() {
    var api = window.FSociety || {};
    if (!api.version) {
      api.version = '1.0.0';
    }
    if (!api.brand) {
      api.brand = 'FSociety';
    }
    if (typeof api.mountVueWidget !== 'function') {
      api.mountVueWidget = function () {
        return mountWidget();
      };
    }
    window.FSociety = api;
  }

  /** Feature-detect WebGL before fetching the Three.js module. */
  function supportsWebGL() {
    try {
      if (!window.WebGLRenderingContext) {
        return false;
      }
      var probe = document.createElement('canvas');
      var gl = probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl');
      if (!gl) {
        return false;
      }
      var ext = gl.getExtension('WEBGL_lose_context');
      if (ext) {
        ext.loseContext();
      }
      return true;
    } catch (ignored) {
      return false;
    }
  }

  /** Build, resize, pause and dispose the hero particle scene. */
  function createHeroScene(hero, THREE) {
    var canvas = document.getElementById('fsociety-hero-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'fsociety-hero-canvas';
      hero.insertBefore(canvas, hero.firstChild);
    }

    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power'
    });
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 5;

    var particleCount = 180;
    var positions = new Float32Array(particleCount * 3);
    for (var i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var material = new THREE.PointsMaterial({
      color: 0xB8B8B8,
      size: 0.045,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    var points = new THREE.Points(geometry, material);
    scene.add(points);

    var raf = 0;
    var running = false;
    var disposed = false;
    var visible = true;
    var sized = false;
    var lastWidth = 0;
    var lastHeight = 0;

    function draw() {
      try {
        renderer.render(scene, camera);
      } catch (ignored) {
        stop();
      }
    }

    function frame() {
      if (!running || disposed) {
        return;
      }
      points.rotation.y += 0.00045;
      points.rotation.x += 0.00012;
      draw();
      raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    /** Pause when hidden/out of view; reduced motion draws one static frame. */
    function sync() {
      if (disposed) {
        return;
      }
      if (isReducedMotion()) {
        stop();
        draw();
        return;
      }
      if (document.hidden || !visible) {
        stop();
        return;
      }
      if (!running) {
        running = true;
        raf = window.requestAnimationFrame(frame);
      }
    }

    function resize() {
      var width = Math.max(1, hero.clientWidth || 1);
      var height = Math.max(1, hero.clientHeight || 1);
      if (width === lastWidth && height === lastHeight) {
        return;
      }
      lastWidth = width;
      lastHeight = height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (sized && !running) {
        draw();
      }
      sized = true;
    }

    function dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      stop();
      try {
        geometry.dispose();
      } catch (ignored) {
        /* no-op */
      }
      try {
        material.dispose();
      } catch (ignored) {
        /* no-op */
      }
      try {
        if (typeof renderer.forceContextLoss === 'function') {
          renderer.forceContextLoss();
        }
      } catch (ignored) {
        /* no-op */
      }
      try {
        renderer.dispose();
      } catch (ignored) {
        /* no-op */
      }
      try {
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      } catch (ignored) {
        /* no-op */
      }
    }

    resize();
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        visible = entries && entries.length ? !!entries[entries.length - 1].isIntersecting : true;
        sync();
      }, { threshold: 0.01 });
      observer.observe(hero);
      cleanups.push(function () {
        observer.disconnect();
      });
    }
    if ('ResizeObserver' in window) {
      var resizer = new ResizeObserver(function () {
        resize();
      });
      resizer.observe(hero);
      cleanups.push(function () {
        resizer.disconnect();
      });
    } else {
      window.addEventListener('resize', resize, false);
      cleanups.push(function () {
        window.removeEventListener('resize', resize, false);
      });
    }
    document.addEventListener('visibilitychange', sync, false);
    cleanups.push(function () {
      document.removeEventListener('visibilitychange', sync, false);
    });
    cleanups.push(watchMotion(sync));
    cleanups.push(dispose);
    sync();
    if (pageHidden) {
      dispose();
    }
  }

  /** Load the pinned Three.js module and initialise the hero scene. */
  function initHeroScene() {
    var hero = document.querySelector('.hero-split');
    if (!hero || document.getElementById('fsociety-hero-canvas')) {
      return;
    }
    if (!supportsWebGL()) {
      warnOnce('WebGL unavailable; hero particle scene skipped.');
      return;
    }
    import(THREE_SRC).then(function (THREE) {
      try {
        createHeroScene(hero, THREE);
      } catch (ignored) {
        warnOnce('Three.js scene unavailable; hero particle scene skipped.');
      }
    }).catch(function () {
      warnOnce('Three.js CDN unavailable; hero particle scene skipped.');
    });
  }

  function onPageHide() {
    pageHidden = true;
    stopTimers();
    for (var i = 0; i < cleanups.length; i += 1) {
      try {
        cleanups[i]();
      } catch (ignored) {
        /* keep disposing remaining resources */
      }
    }
    cleanups = [];
    if (motionUnsub) {
      try { motionUnsub(); } catch (ignored) {}
      motionUnsub = null;
    }
  }

  function boot() {
    try {
      window.addEventListener('pagehide', onPageHide, false);
      window.addEventListener('pageshow', function (event) {
        if (event && event.persisted) {
          pageHidden = false;
          updateWidgetLanguage(mountedVm);
          startTimers(mountedVm);
          watchWidgetMotion(mountedVm);
          initHeroScene();
        }
      }, false);
      window.addEventListener('fsociety:langchange', function () {
        updateWidgetLanguage(mountedVm);
      }, false);
      exposeApi();
      mountWidget();
      initHeroScene();
    } catch (ignored) {
      warnOnce('UI enhancement setup failed; the original site remains usable.');
    }
  }

  onReady(boot);
})();
