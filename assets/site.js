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

/* Plan calculator (pricing). Cheapest fitting plan from the public ladder,
   plus the smaller-plan + top-up comparison. Top-up packs: +1M tokens $25,
   +5M $99, +10M $179; +500 min & +1,000 SMS $49. All prices plus tax.
   Top-ups are compared as a MONTHLY cost: the visitor's volume is monthly,
   so a shortfall recurs every month. A one-off comparison would understate
   the cost by 11 months of top-ups. */
(function () {
  var tok = document.getElementById('pc-tokens');
  var min = document.getElementById('pc-minutes');
  var sms = document.getElementById('pc-sms');
  var out = document.getElementById('pc-result');
  if (!tok || !min || !sms || !out) return;
  var PLANS = [
    { n: 1, price: 49, t: 2.5, m: 125, s: 250 },
    { n: 2, price: 89, t: 5, m: 250, s: 500 },
    { n: 3, price: 159, t: 10, m: 500, s: 1000 },
    { n: 4, price: 369, t: 30, m: 1250, s: 2500 },
    { n: 5, price: 889, t: 100, m: 2000, s: 4000 },
    { n: 6, price: 1490, t: 200, m: 3000, s: 6000 },
    { n: 7, price: 2490, t: 350, m: 4500, s: 9000 },
    { n: 8, price: 4090, t: 600, m: 6500, s: 13000 },
    { n: 9, price: 6790, t: 1000, m: 10000, s: 20000 },
    { n: 10, price: 9990, t: 1500, m: 15000, s: 30000 },
    { n: 11, price: 15990, t: 2500, m: 22500, s: 45000 },
    { n: 12, price: 24990, t: 4000, m: 32500, s: 65000 }
  ];
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function tokenCost(shortM) {
    /* Cheapest pack mix for a token shortfall in millions: +1M $25, +5M $99,
       +10M $179. At most one 5M pack and four 1M packs are ever useful:
       2x5M ($198) costs more than 1x10M ($179); 5x1M ($125) more than 1x5M ($99). */
    if (shortM <= 0) return 0;
    var best = Infinity;
    for (var n5 = 0; n5 <= 1; n5++) {
      for (var n1 = 0; n1 <= 4; n1++) {
        var rest = shortM - 5 * n5 - n1;
        var n10 = rest > 0 ? Math.ceil(rest / 10) : 0;
        var cost = 99 * n5 + 25 * n1 + 179 * n10;
        if (cost < best) best = cost;
      }
    }
    return best;
  }
  function teleCost(minShort, smsShort) {
    var packs = Math.max(
      minShort > 0 ? Math.ceil(minShort / 500) : 0,
      smsShort > 0 ? Math.ceil(smsShort / 1000) : 0);
    return packs * 49;
  }
  function fmtVol(t, m, s) {
    return (t >= 100 ? Math.round(t) : (+t.toFixed(1))) + ' million Dana tokens, '
      + Math.round(m).toLocaleString('en-US') + ' call minutes and '
      + Math.round(s).toLocaleString('en-US') + ' SMS segments';
  }
  function calc() {
    var t = Math.max(0, parseFloat(tok.value) || 0);
    var m = Math.max(0, parseFloat(min.value) || 0);
    var s = Math.max(0, parseFloat(sms.value) || 0);
    var fit = null, i;
    for (i = 0; i < PLANS.length; i++) {
      if (t <= PLANS[i].t && m <= PLANS[i].m && s <= PLANS[i].s) { fit = PLANS[i]; break; }
    }
    var over = !fit;
    if (over) fit = PLANS[PLANS.length - 1];
    var fitTop = over ? tokenCost(t - fit.t) + teleCost(m - fit.m, s - fit.s) : 0;
    var fitMonth = fit.price + fitTop;
    var html;
    if (over) {
      html = '<p><strong>Plan 12 &mdash; ' + money(fit.price)
        + '/mo + tax &mdash; plus ' + money(fitTop) + ' of top-up packs a month.</strong></p>'
        + '<p>Your volume is above Plan 12, the largest plan. Plan 12 includes '
        + fmtVol(fit.t, fit.m, fit.s) + '; the rest comes from top-up packs.</p>';
    } else {
      html = '<p><strong>Plan ' + fit.n + ' &mdash; ' + money(fit.price)
        + '/mo + tax &mdash; covers it all.</strong></p>'
        + '<p>' + fmtVol(fit.t, fit.m, fit.s) + ' are included on Plan ' + fit.n + '.</p>';
    }
    var best = null;
    for (i = 0; i < PLANS.length; i++) {
      var p = PLANS[i];
      if (p.n >= fit.n) break;
      var top = tokenCost(t - p.t) + teleCost(m - p.m, s - p.s);
      var month = p.price + top;
      if (!best || month < best.month) best = { p: p, top: top, month: month };
    }
    if (best && best.month < fitMonth) {
      html += '<p>Or: Plan ' + best.p.n + ' (' + money(best.p.price) + '/mo + tax) + '
        + money(best.top) + ' of top-up packs a month. That is ' + money(best.month)
        + '/mo vs ' + money(fitMonth) + '/mo for Plan ' + fit.n + '.</p>';
    }
    out.innerHTML = html;
  }
  tok.addEventListener('input', calc);
  min.addEventListener('input', calc);
  sms.addEventListener('input', calc);
  calc();
})();
