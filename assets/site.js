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

/* Missed call cost calculator (tools/missed-call-cost). Visitor's own
   numbers only; outputs are labelled estimates. No Nokr performance claim.
   Model: missed/month = per week x 52/12; real requests = missed x real
   share; jobs at risk = requests x booking share; revenue at risk =
   jobs x average job revenue; gross profit at risk = revenue x margin. */
(function () {
  var calls = document.getElementById('mcc-calls');
  var real = document.getElementById('mcc-real');
  var book = document.getElementById('mcc-book');
  var value = document.getElementById('mcc-value');
  var margin = document.getElementById('mcc-margin');
  var out = document.getElementById('mcc-result');
  if (!calls || !real || !book || !value || !out) return;
  function fmt(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function num(el) { return Math.max(0, parseFloat(el.value) || 0); }
  function pct(el) { return Math.min(100, num(el)) / 100; }
  function calc() {
    var perMonth = num(calls) * 52 / 12;
    var requests = perMonth * pct(real);
    var jobs = requests * pct(book);
    var revenue = jobs * num(value);
    var html = '<p><strong>' + fmt(revenue) + ' of revenue at risk a month</strong> — '
      + jobs.toFixed(1) + ' jobs at risk, from ' + perMonth.toFixed(0)
      + ' missed calls a month, at your shares and ' + fmt(num(value)) + ' a job.</p>';
    if (out.getAttribute('data-show-yearly')) {
      html += '<p><strong>' + fmt(revenue * 12) + ' of revenue at risk a year</strong> — '
        + (jobs * 12).toFixed(1) + ' jobs at risk a year, at the same numbers.</p>';
    }
    if (margin && margin.value !== '') {
      html += '<p><strong>' + fmt(revenue * pct(margin))
        + ' of gross profit at risk a month</strong> at your margin.</p>';
      if (out.getAttribute('data-show-yearly')) {
        html += '<p><strong>' + fmt(revenue * 12 * pct(margin))
          + ' of gross profit at risk a year</strong> at your margin.</p>';
      }
    }
    html += '<p class="small">Estimate only, from your numbers. Not every missed call is a job, and no tool can promise that every caller will book.</p>';
    out.innerHTML = html;
  }
  [calls, real, book, value, margin].forEach(function (el) {
    if (el) el.addEventListener('input', calc);
  });
  calc();
})();
