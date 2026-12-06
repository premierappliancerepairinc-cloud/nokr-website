/* Nokr — small shared script: mobile nav + FAQ accordions. Nothing else. */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var items = document.querySelectorAll('.faq-item');
  items.forEach(function (item) {
    var q = item.querySelector('.faq-q');
    if (!q) return;
    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      items.forEach(function (other) { other.classList.remove('open'); });
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* Theme toggle: stored choice wins, else OS preference (set early in <head>). */
(function () {
  var KEY = 'nokr-theme';
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  btn.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply(next);
  });
  try {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) {
      mq.addEventListener('change', function (e) {
        try { if (!localStorage.getItem(KEY)) apply(e.matches ? 'dark' : 'light'); } catch (err) {}
      });
    }
  } catch (e) {}
  apply(document.documentElement.getAttribute('data-theme') || 'light');
})();

/* Missed-call cost estimator (tools/missed-call-cost). Visitor's own numbers
   only; outputs are labelled estimates. No Nokr performance claim inside. */
(function () {
  var calls = document.getElementById('mcc-calls');
  var value = document.getElementById('mcc-value');
  var out = document.getElementById('mcc-result');
  if (!calls || !value || !out) return;
  function fmt(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function calc() {
    var c = Math.max(0, parseFloat(calls.value) || 0);
    var v = Math.max(0, parseFloat(value.value) || 0);
    var perMonth = c * 4.33;
    var full = perMonth * v;
    var quarter = full / 4;
    out.innerHTML = '<p><strong>' + fmt(full) + ' a month</strong> — if every missed call had booked.</p>'
      + '<p><strong>' + fmt(quarter) + ' a month</strong> — if only one in four had booked.</p>'
      + '<p class="small">That is ' + perMonth.toFixed(0) + ' missed calls a month, at ' + fmt(v) + ' a job. Estimate only.</p>';
  }
  calls.addEventListener('input', calc);
  value.addEventListener('input', calc);
  calc();
})();
