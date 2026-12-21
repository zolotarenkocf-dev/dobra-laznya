document.addEventListener('DOMContentLoaded', function () {
  const state = {};
const v = document.getElementById('hero-video');
  if (v) {
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.controls = false;
    const tryPlay = () => { try { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} };
    state.kickVideo = () => { if (v.paused) tryPlay(); };
    ['touchstart', 'click', 'scroll', 'keydown'].forEach((ev) => document.addEventListener(ev, state.kickVideo, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', state.kickVideo);
    v.addEventListener('canplay', state.kickVideo);
    v.addEventListener('playing', () => v.classList.add('is-playing'));
    tryPlay();
  }
  const decks = document.querySelectorAll('.dl-deck');
  const calmDeck = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stepDeck = (d) => {
    d.querySelectorAll('img').forEach((im) => {
      const c = ['dl-p0','dl-p1','dl-p2','dl-p3'].findIndex((k) => im.classList.contains(k));
      im.classList.remove('dl-p' + c);
      im.classList.add('dl-p' + ((c + 3) % 4));
    });
  };
  state.deckHandlers = [];
  decks.forEach((d) => {
    const onClick = () => stepDeck(d);
    const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stepDeck(d); } };
    const onEnter = () => { d._hover = true; };
    const onOut = () => { d._hover = false; };
    d.addEventListener('click', onClick); d.addEventListener('keydown', onKey);
    d.addEventListener('mouseenter', onEnter); d.addEventListener('mouseleave', onOut);
    state.deckHandlers.push([d, onClick, onKey, onEnter, onOut]);
  });
  state.deckTimers = [];
  if (!calmDeck) decks.forEach((d, i) => { state.deckTimers.push(setTimeout(() => { state.deckTimers.push(setInterval(() => { if (!d._hover) stepDeck(d); }, 3200)); }, i * 1600)); });
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    const vh = () => window.innerHeight || document.documentElement.clientHeight || 800;
    const pending = [];
    document.querySelectorAll('.dl-fadeup, .dl-reveal').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh() * 0.9) return;
      const isReveal = el.classList.contains('dl-reveal');
      if (isReveal) { el.style.clipPath = 'inset(0 100% 0 0)'; el.style.transition = 'clip-path 0.8s ease'; }
      else { el.style.opacity = '0'; el.style.transform = 'translateY(20px)'; el.style.transition = 'opacity 0.7s ease, transform 0.7s ease'; }
      pending.push({ el, isReveal });
    });
    const show = (p) => {
      p.done = true;
      if (p.isReveal) p.el.style.clipPath = 'inset(0 0% 0 0)';
      else { p.el.style.opacity = '1'; p.el.style.transform = 'translateY(0)'; }
    };
    state.onRevealCheck = () => {
      pending.forEach((p) => {
        if (p.done) return;
        const r = p.el.getBoundingClientRect();
        if (r.top < vh() * 0.85 && r.bottom > 0) requestAnimationFrame(() => show(p));
      });
    };
    document.addEventListener('scroll', state.onRevealCheck, { passive: true, capture: true });
    window.addEventListener('resize', state.onRevealCheck);
    state.revealTimer = setInterval(state.onRevealCheck, 400);
  }
  const fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || calm) return;
  const RADIUS = 80, K = 0.3;
  let frame = 0, mx = 0, my = 0;
  const update = () => {
    frame = 0;
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const ox = el._mx || 0, oy = el._my || 0;
      const left = r.left - ox, top = r.top - oy, right = r.right - ox, bottom = r.bottom - oy;
      const nx = Math.max(left, Math.min(mx, right)), ny = Math.max(top, Math.min(my, bottom));
      const dist = Math.hypot(mx - nx, my - ny);
      let tx = 0, ty = 0;
      if (dist < RADIUS) {
        tx = (mx - (left + right) / 2) * K;
        ty = (my - (top + bottom) / 2) * K;
      }
      el._mx = tx; el._my = ty;
      el.style.transform = 'translate(' + tx.toFixed(1) + 'px, ' + ty.toFixed(1) + 'px)';
    });
  };
  state.onMove = (e) => { mx = e.clientX; my = e.clientY; if (!frame) frame = requestAnimationFrame(update); };
  state.onLeave = () => {
    document.querySelectorAll('[data-magnetic]').forEach((el) => { el._mx = 0; el._my = 0; el.style.transform = 'translate(0px, 0px)'; });
  };
  state.onButtonLeave = (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-magnetic]') : null;
    if (el && e.relatedTarget && el.contains(e.relatedTarget)) return;
    if (el) { el._mx = 0; el._my = 0; el.style.transform = 'translate(0px, 0px)'; }
  };
  window.addEventListener('mousemove', state.onMove, { passive: true });
  document.documentElement.addEventListener('mouseleave', state.onLeave);
  document.addEventListener('mouseout', state.onButtonLeave);

});
