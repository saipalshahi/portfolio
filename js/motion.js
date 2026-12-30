/* Scroll motion for every page.
   Only runs when <html> has the "motion" class (set in <head>, skipped for reduced motion).
   Without JavaScript, everything simply shows. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;

  /* 1. Tag elements to reveal. Siblings in one group get a stagger delay. */
  function tag(selector, kind, step, start) {
    document.querySelectorAll(selector).forEach(function (el) {
      if (el.hasAttribute('data-reveal')) return;
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.setAttribute('data-reveal', kind || '');
      el.style.setProperty('--d', Math.min((start || 0) + i * (step || 0), 600) + 'ms');
    });
  }

  // Home hero: split the headline into words that rise one by one
  var hero = document.querySelector('.intro h1');
  if (hero) {
    var words = hero.textContent.trim().split(/\s+/);
    hero.setAttribute('aria-label', hero.textContent.trim());
    hero.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--d:' + (i * 45) + 'ms">' + w + '</span></span>';
    }).join(' ');
    requestAnimationFrame(function () { hero.classList.add('in'); });
    tag('.intro p', '', 0, words.length * 45 + 150);
  }

  tag('.case-head > *', '', 90);
  tag('.project-image', 'image');
  tag('.project-text > div > *, .project-text > *:not(div)', '', 80);
  tag('.pair > div > *:not(.project-image)', '', 70);
  tag('.section > h2, .section > div > *, .section > p', '', 90);
  tag('.jobs li', '', 90);
  tag('.text > *');
  tag('.shots > *', 'image', 110);
  tag('.cv > *', '', 30);
  tag('.site-footer > *');

  /* 2. Reveal when scrolled into view */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });

  /* 3. Progress bar, header state, and image parallax: one rAF loop on scroll */
  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  var header = document.querySelector('.site-header');
  var framed = document.querySelectorAll('.project-image.framed img, .shots.hero img');
  var phones = document.querySelectorAll('.project-image.phone img');
  var lastY = window.scrollY, ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';

    if (header) {
      header.classList.toggle('scrolled', y > 8);
      // Hide on the way down, show on the way up
      if (y > 240 && y > lastY + 4) header.classList.add('away');
      else if (y < lastY - 4 || y < 240) header.classList.remove('away');
    }
    lastY = y;

    // Screenshots settle into place as they reach the middle of the screen
    framed.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = Math.max(0, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      img.style.setProperty('--py', (p * 48).toFixed(1) + 'px');
    });
    // Phones float gently against the scroll
    phones.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.setProperty('--py', (p * -36).toFixed(1) + 'px');
    });
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // Never hide the header while keyboard focus is inside it
  if (header) header.addEventListener('focusin', function () { header.classList.remove('away'); });
})();
