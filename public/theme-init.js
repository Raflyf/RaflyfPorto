(function () {
  try {
    var saved = localStorage.getItem('portfolio-theme');
    var dark = saved !== 'light';
    var root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.classList.add('stitch-active');
    root.dataset.theme = dark ? 'dark' : 'light';
    root.style.colorScheme = dark ? 'dark' : 'light';
    var metaColor = dark ? '#0b0a09' : '#f7f3eb';
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i += 1) {
      metas[i].setAttribute('content', metaColor);
    }
    if (window.location.hash) {
      window.__initialTargetHash = window.location.hash.replace('#', '');
      window.history.replaceState(null, '', window.location.href.split('#')[0]);
    }
  } catch (e) {}
})();
