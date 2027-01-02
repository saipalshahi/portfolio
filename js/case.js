/* Case study pages: click-to-enlarge screenshots and the section menu highlight.
   Without JavaScript, screenshot links still open the image file, and the menu still links. */
(function () {
  /* 1. Lightbox. Uses <dialog>, so Esc, focus trapping and the backdrop come from the browser. */
  var links = document.querySelectorAll('main a[href^="images/"]');
  if (links.length && window.HTMLDialogElement) {
    var dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-label', 'Enlarged screenshot');
    dialog.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Close">×</button>' +
      '<img alt=""><p class="lightbox-caption"></p>';
    document.body.appendChild(dialog);
    var big = dialog.querySelector('img');
    var caption = dialog.querySelector('.lightbox-caption');
    var opener = null;

    links.forEach(function (a) {
      var thumb = a.querySelector('img');
      if (thumb && !a.hasAttribute('aria-label')) a.setAttribute('aria-label', 'Enlarge: ' + thumb.alt);
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let "open in new tab" work
        e.preventDefault();
        opener = a;
        big.src = a.getAttribute('href');
        big.alt = thumb ? thumb.alt : '';
        // Never show larger than the real image, so small screenshots are not blown up
        big.style.setProperty('--nw', (thumb && thumb.getAttribute('width') ? thumb.getAttribute('width') : 1600) + 'px');
        var cap = a.closest('figure') && a.closest('figure').querySelector('figcaption');
        caption.textContent = cap ? cap.textContent : '';
        caption.hidden = !cap;
        dialog.showModal();
      });
    });

    // Close on the button, or on a click/tap anywhere except the image itself
    dialog.addEventListener('click', function (e) {
      if (e.target !== big) dialog.close();
    });
    dialog.addEventListener('close', function () {
      big.removeAttribute('src');
      if (opener) opener.focus();
    });
  }

  /* 2. Section menu: highlight the section currently in the middle of the screen */
  var nav = document.querySelector('.case-nav');
  if (nav && 'IntersectionObserver' in window) {
    var map = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var current = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = map[e.target.id];
        if (!a || a === current) return;
        if (current) current.removeAttribute('aria-current');
        a.setAttribute('aria-current', 'true');
        current = a;
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }
})();
