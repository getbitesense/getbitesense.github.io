(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* page fade in */
  function ready() { document.body.classList.add('ready'); }
  if (document.readyState === 'complete' || document.readyState === 'interactive') requestAnimationFrame(ready);
  else document.addEventListener('DOMContentLoaded', ready);

  /* page transition on internal links */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.host && a.host !== location.host) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (reduce) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(function () { location.href = href; }, 240);
  });

  /* sticky header state */
  var head = document.querySelector('.site-head');
  var bar = document.querySelector('.progress');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (head) head.classList.toggle('is-stuck', y > 12);
    if (toTop) toTop.classList.toggle('show', y > 700);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    parallax(y);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* scroll reveal */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* parallax: hero frames + dish hero image */
  var frames = document.querySelectorAll('[data-float]');
  var dishImg = document.querySelector('.dish-hero img');
  function parallax(y) {
    if (reduce) return;
    frames.forEach(function (f) {
      var s = parseFloat(f.getAttribute('data-float')) || 0.06;
      f.style.transform = f.dataset.base + ' translate3d(0,' + (-y * s).toFixed(2) + 'px,0)';
    });
    if (dishImg && y < 900) dishImg.style.transform = 'translate3d(0,' + (y * 0.14).toFixed(2) + 'px,0)';
  }
  frames.forEach(function (f) {
    var t = getComputedStyle(f).transform;
    f.dataset.base = (t && t !== 'none') ? t : '';
  });

  /* tilt on cards (pointer devices only) */
  if (!reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      var raf = null;
      card.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = 'perspective(900px) rotateY(' + (px * 7).toFixed(2) + 'deg) rotateX(' + (-py * 7).toFixed(2) + 'deg) translateY(-4px)';
        });
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  /* counters */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = target.toLocaleString('en-US'); return; }
    var start = performance.now(), dur = 1200;
    function step(t) {
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  } else counters.forEach(runCounter);

  /* ingredient checklist (device-local) */
  var list = document.querySelector('.ing');
  if (list) {
    var key = 'hl-ing-' + (document.body.getAttribute('data-dish') || '');
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (err) { saved = {}; }
    list.querySelectorAll('li').forEach(function (li, i) {
      if (saved[i]) li.classList.add('done');
      li.addEventListener('click', function () {
        li.classList.toggle('done');
        saved[i] = li.classList.contains('done');
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (err) {}
      });
    });
  }

  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  onScroll();
})();
