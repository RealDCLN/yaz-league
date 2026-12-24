/* ============================================================
   YAZ LEAGUE · Christmas mode
   A santa hat on the pin + gentle snowfall over the page.
   Active 1 December – 6 January (or force with ?xmas=1).
   ============================================================ */

(function () {
  'use strict';

  function isChristmasTime() {
    try {
      if (/[?&]xmas=1\b/.test(window.location.search)) return true;
      const now = new Date();
      const month = now.getMonth();
      const day = now.getDate();
      return month === 11 || (month === 0 && day <= 6);
    } catch (e) {
      return false;
    }
  }

  function rebrand() {
    const from = 'YAZ LEAGUE';
    const to = 'YAZ-MAS LEAGUE';
    if (document.title.indexOf(from) !== -1) document.title = document.title.replace(from, to);
    if (!document.body) return;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest('script,style,noscript,textarea')) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.indexOf(from) !== -1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const hits = [];
    let node;
    while ((node = walker.nextNode())) hits.push(node);
    hits.forEach(n => {
      n.nodeValue = n.nodeValue.split(from).join(to);
    });
  }

  function init() {
    if (!isChristmasTime()) return;

    const root = document.documentElement;
    root.classList.add('is-christmas');
    rebrand();

    const canvas = document.createElement('canvas');
    canvas.id = 'snowCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:65;';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let flakes = [];

    function makeFlakes() {
      const count = Math.min(95, Math.max(26, Math.floor(w / 18)));
      flakes = [];
      for (let i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.7 + Math.random() * 2.0,
          speed: 0.35 + Math.random() * 0.95,
          sway: 0.25 + Math.random() * 0.85,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.3 + Math.random() * 0.55
        });
      }
    }

    function resize() {
      w = window.innerWidth || document.documentElement.clientWidth || 1;
      h = window.innerHeight || document.documentElement.clientHeight || 1;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeFlakes();
    }

    function render(step) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (step) {
          f.y += f.speed * step;
          f.phase += 0.012 * step;
          if (f.y > h + 6) {
            f.y = -6;
            f.x = Math.random() * w;
          }
        }
        const x = f.x + Math.sin(f.phase) * f.sway * 14;

        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 231, 215, ' + f.alpha + ')';
        ctx.fill();
      }
    }

    let last = 0;
    function frame(now) {
      const dt = Math.min(48, now - last || 16);
      last = now;
      render(dt / 16.67);
      window.requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    /* Always animate the snowfall, even when the system asks for reduced motion. */
    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
