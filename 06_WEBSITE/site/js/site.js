/* Glonari Privé V2 — shared behaviour: menu, Gia panel, quick estimate. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* Navigation menu (narrow screens) */
  var menuBtn = $('.menu-btn'), nav = $('#site-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus();
      }
    });
  }

  /* Gia panel: opens on request only, never automatically */
  var launch = $('#gia-launch'), panel = $('#gia-panel');
  if (launch && panel) {
    var chat = $('#gia-chat', panel);
    var setOpen = function (v) {
      panel.hidden = !v; launch.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) { var c = $('.gia-close', panel); if (c) c.focus(); } else { launch.focus(); }
    };
    launch.addEventListener('click', function () { setOpen(panel.hidden); });
    $('.gia-close', panel).addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
    /* Members: buttons in the page copy open Gia with the chosen question (opens on request only) */
    document.querySelectorAll('[data-gia-ask]').forEach(function (b) {
      b.addEventListener('click', function () {
        setOpen(true);
        var me = document.createElement('p'); me.className = 'gia-msg me'; me.textContent = b.textContent;
        var re = document.createElement('p'); re.className = 'gia-msg'; re.textContent = panel.getAttribute('data-status');
        chat.append(me, re);
      });
    });
    panel.querySelectorAll('[data-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var me = document.createElement('p'); me.className = 'gia-msg me'; me.textContent = b.textContent;
        var re = document.createElement('p'); re.className = 'gia-msg'; re.textContent = panel.getAttribute('data-status');
        chat.append(me, re);
      });
    });
  }

  /* HOME-05 quick estimate: invest = value x qualification; monthly fee = value x 8.5% / 12 */
  var qe = $('#quick-estimate');
  if (qe) {
    var vIn = $('#qe-value', qe), qIn = $('#qe-q', qe), invOut = $('#qe-invest', qe), feeOut = $('#qe-fee', qe), link = $('#qe-link', qe);
    var usd = function (n) { return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }); };
    var update = function () {
      var v = Number(vIn.value), q = Number(qIn.value);
      var ok = isFinite(v) && v > 0 && isFinite(q) && q > 0 && q <= 100;
      vIn.setAttribute('aria-invalid', isFinite(v) && v > 0 ? 'false' : 'true');
      qIn.setAttribute('aria-invalid', isFinite(q) && q > 0 && q <= 100 ? 'false' : 'true');
      if (!ok) { invOut.textContent = '—'; feeOut.textContent = '—'; return; }
      var inv = Math.round(v * q / 100), fee = Math.round(v * 0.085 / 12);
      invOut.textContent = usd(inv); feeOut.textContent = usd(fee);
      link.href = 'finance.html?mode=member&value=' + Math.round(v) + '&personal=' + inv + '&qualification=' + q;
    };
    vIn.addEventListener('input', update); qIn.addEventListener('input', update); update();
  }
})();

/* Chapter index, reveal on scroll, carousel */
(function () {
  var secs = Array.prototype.slice.call(document.querySelectorAll('main > section[data-section-id]'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.index a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = secs.indexOf(en.target);
        links.forEach(function (a, k) { a.classList.toggle('on', k === i); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { io.observe(s); });
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.copy, .rows li, .reserve, .quick, .slide').forEach(function (el) {
      if (el.closest('.hero')) return;
      el.classList.add('reveal'); rv.observe(el);
    });
  }
  var track = document.querySelector('.track');
  document.querySelectorAll('.car-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!track) return;
      var w = track.querySelector('.slide').getBoundingClientRect().width + 24;
      track.scrollBy({ left: Number(b.dataset.dir) * w, behavior: 'smooth' });
    });
  });
  if (track) track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') track.scrollBy({ left: 300, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') track.scrollBy({ left: -300, behavior: 'smooth' });
  });
})();

/* Header: transparent over the first dark screen, dark backing once it leaves it */
(function () {
  var h = document.querySelector('.site-header'), hero = document.querySelector('.hero, .own-hero, .mem-hero, .wlt-hero, .dbk-hero, .coll-hero, .est-hero, .par-hero, .gui-hero, .acc-hero, .con-hero');
  if (!h) return;
  function upd() {
    var lim = hero ? hero.getBoundingClientRect().bottom - h.offsetHeight : 0;
    h.classList.toggle('solid', !hero || lim <= 0 || document.querySelector('.nav.open') !== null);
  }
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
  document.addEventListener('click', function () { setTimeout(upd, 0); }); upd();
})();

/* Home v0.7: scale bar, scroll-driven ring */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sc = document.querySelector('.scale');
  if (sc && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { sc.classList.add('in'); so.disconnect(); } }); }, { threshold: .4 });
    so.observe(sc);
  } else if (sc) { sc.classList.add('in'); }
  var cyc = document.querySelector('.cycle');
  if (cyc) {
    var steps = cyc.querySelectorAll('li[data-step]'), arcs = cyc.querySelectorAll('[data-arc]');
    function paint() {
      var wide = window.innerWidth >= 1024;
      if (!wide || reduce) { steps.forEach(function (s) { s.classList.add('on'); }); arcs.forEach(function (a) { a.classList.add('on'); }); return; }
      var r = cyc.getBoundingClientRect(), total = r.height - window.innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      var n = Math.min(6, Math.floor(p * 7) + (p > 0 ? 1 : 0));
      steps.forEach(function (s, i) { s.classList.toggle('on', i < Math.max(1, n)); });
      arcs.forEach(function (a, i) { a.classList.toggle('on', i < n - 1 + (p >= 1 ? 1 : 0)); });
    }
    window.addEventListener('scroll', paint, { passive: true }); window.addEventListener('resize', paint); paint();
  }
})();

/* Hero video: with prefers-reduced-motion show the poster only */
(function () {
  var v = document.querySelector('.hero-media video');
  if (v && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    v.removeAttribute('autoplay'); v.pause(); v.preload = 'none';
  }
  /* Mobile poster (max-width 767px): the video itself is unchanged */
  if (v && v.dataset.posterMobile && window.matchMedia && matchMedia('(max-width: 767px)').matches) {
    v.poster = v.dataset.posterMobile;
  }
})();

/* Hero video [data-play-once]: no loop; plays once each time it enters the viewport, rewinds when it leaves */
(function () {
  var v = document.querySelector('video[data-play-once]');
  if (!v) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { v.preload = 'none'; return; }
  if (!('IntersectionObserver' in window)) { v.play().catch(function () {}); return; }
  new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (en.isIntersecting) { v.currentTime = 0; v.play().catch(function () {}); }
      else { v.pause(); v.currentTime = 0; }
    });
  }, { threshold: 0.5 }).observe(v);
})();

/* Film sections (.film): expose scroll progress as --p, switch [data-at] steps, colour the black-and-white photographs, count up the giant figure */
(function () {
  var films = [].slice.call(document.querySelectorAll('.film'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function wide() { return window.innerWidth >= 1024 && !reduce; }
  function upd() {
    films.forEach(function (f) {
      var steps = [].slice.call(f.querySelectorAll('[data-at]'));
      if (!wide()) { steps.forEach(function (n) { n.classList.add('on'); }); f.style.removeProperty('--p'); return; }
      var r = f.getBoundingClientRect(), tot = Math.max(1, r.height - window.innerHeight);
      var p = Math.min(1, Math.max(0, -r.top / tot));
      f.style.setProperty('--p', p.toFixed(4));
      steps.forEach(function (n) { n.classList.toggle('on', p >= parseFloat(n.getAttribute('data-at'))); });
    });
  }
  if (films.length) { window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd(); }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('color'); co.unobserve(en.target); } }); }, { threshold: .35 });
    document.querySelectorAll('.tone-bw').forEach(function (el) { co.observe(el); });
  } else { document.querySelectorAll('.tone-bw').forEach(function (el) { el.classList.add('color'); }); }
})();

/* Financial Experience v0.3: one analytical tool on the deterministic reference calculator (_shared/js/calculator.js). Illustration only. */
(function () {
  var form = document.getElementById('calc-form');
  if (!form || !window.PriveCalc) return;
  var res = document.getElementById('results'), det = document.getElementById('detail'), spec = document.getElementById('specimen');
  var fmt = function (n) { return (Math.round(n) || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }); };
  var fmt2 = function (n) { return (Math.round(n * 100) / 100 || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var short = function (n) { return n === 0 ? '$0' : n >= 1e6 ? '$' + +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? '$' + +(n / 1e3).toFixed(0) + 'K' : '$' + n; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pct = ['qualification', 'fee', 'escalation', 'ownership', 'propertyGrowth', 'gpaGrowth', 'apr', 'ltv', 'mortgageRate'];
  var params = new URLSearchParams(location.search);
  var mode = ['owner', 'member', 'financing'].indexOf(params.get('mode')) > -1 ? params.get('mode') : 'member';
  ['value', 'personal', 'qualification'].forEach(function (k) { if (params.has(k) && Number(params.get(k)) > 0) form.elements[k].value = params.get(k); });
  if (params.has('personal')) form.elements.down.value = params.get('personal');
  if (params.get('hero') === 'text') { var fi = document.querySelector('.fin-intro'); if (fi) fi.classList.add('no-photo'); }

  var metric = 'wealth', selName = null, monthSel = null, periodSel = 'first';
  var METRICS = [
    { k: 'wealth', label: 'Comparable Wealth', f: function (r) { return r.wealth; }, def: 'Hypothetical total wealth after costs and debt, including funds not invested in the model. Not cash income.' },
    { k: 'cash', label: 'Total Cash', f: function (r) { return r.initial + r.cash; }, def: 'Initial personal contribution plus all later personal payments. It includes buying the asset, not only costs that are not recovered.' },
    { k: 'net', label: 'Net Equity', f: function (r) { return r.net; }, def: 'Ending asset value less debt. It leaves out remaining uninvested capital, so it differs from Comparable Wealth.' },
    { k: 'debt', label: 'Debt', f: function (r) { return r.debt; }, def: 'Outstanding debt. Zero means no debt in that approach, not the absence of Home fees or other costs.' }
  ];
  var DESC = [
    'Buy the Home with a mortgage; personal costs and the remaining debt are counted.',
    'Buy the Home outright with personal funds; ownership costs are counted.',
    'GPA participation with the full Home fee paid from personal cash.',
    'Personal payment up to the level of comparable traditional costs; the rest from eligible share sales, if a buyer and permission exist.',
    'Aims to cover the Home fee from eligible share sales; any shortfall needs personal cash. Not free residence.',
    'GPA participation and the full Home fee, with an approved GPA-backed loan; interest, debt and collateral capacity apply.',
    'Matched costs with an approved GPA-backed loan; interest, debt and collateral capacity apply.',
    'Zero target with an approved GPA-backed loan; interest, debt and collateral capacity apply.'
  ];
  var cur = null;

  function inputs() {
    var x = {}, bad = false;
    Object.keys(form.elements).forEach(function (k) { var el = form.elements[k]; if (!el || !el.name) return; var v = Number(String(el.value).replace(/,/g, '')); if (el.value === '' || !isFinite(v)) bad = true; x[el.name] = v / (pct.indexOf(el.name) > -1 ? 100 : 1); });
    return { x: x, bad: bad };
  }
  function F(n) { return String(form.elements[n].value).replace(/,/g, ''); }

  /* --- one comparison chart: five approaches, one scale from zero --- */
  function niceMax(m) {
    if (m <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10)), best = p;
    [1, 2, 5, 10].some(function (s) { best = s * p; return m / best <= 5; });
    return Math.ceil(m / best) * best;
  }
  function chart(rows, z) {
    var M = METRICS.filter(function (m) { return m.k === metric; })[0];
    var vals = rows.map(function (r) { return M.f(r); });
    var mx = Math.max.apply(null, vals.concat(metric === 'wealth' ? [z.startWealth] : [0]));
    var top = niceMax(mx), step = top / (top / niceMax(mx) * 1) ;
    var ticks = []; var ts = niceMax(mx) / 5 >= 1 ? 0 : 0;
    var stepv = (function () { var p = Math.pow(10, Math.floor(Math.log(top) / Math.LN10)); var c = [p, 2 * p, 5 * p, 10 * p].filter(function (s) { return top / s <= 6; })[0] || p; return c; })();
    for (var v = 0; v <= top + 1; v += stepv) ticks.push(v);
    var P = function (v) { return (v / top * 100).toFixed(2); };
    var cls = function (r) { return r.name.indexOf('Traditional') === 0 ? 't' : (r.name.indexOf('LTV') > -1 ? 'l' : 'p'); };
    var head = metric === 'wealth' ? '<div class="fx-brow hd"><span></span><span class="fx-trk"><span class="fx-startlbl" style="left:' + P(z.startWealth) + '%">Starting capital ' + fmt(z.startWealth) + '</span></span><span></span></div>' : '';
    var body = rows.map(function (r, i) {
      var v = vals[i];
      return '<button type="button" class="fx-brow' + (r.name === selName ? ' sel' : '') + '" data-pick="' + esc(r.name) + '" aria-pressed="' + (r.name === selName) + '"><span class="fx-bn">' + esc(r.name) + '</span>'
        + '<span class="fx-trk"><span class="fx-fill ' + cls(r) + '" style="width:' + P(v) + '%"></span>' + (metric === 'wealth' ? '<span class="fx-start" style="left:' + P(z.startWealth) + '%"></span>' : '') + '</span><b class="fx-bv">' + fmt(v) + '</b></button>';
    }).join('');
    var axis = '<div class="fx-brow ax"><span></span><span class="fx-trk">' + ticks.map(function (t, k) { return '<span class="fx-tick" style="left:' + P(t) + '%' + (k === 0 ? ';transform:none' : k === ticks.length - 1 ? ';transform:translateX(-100%)' : '') + '">' + short(t) + '</span>'; }).join('') + '</span><span></span></div>';
    var tabs = METRICS.map(function (m) { return '<button type="button" data-metric="' + m.k + '" aria-pressed="' + (m.k === metric) + '">' + m.label + '</button>'; }).join('');
    var allZero = mx === 0 ? '<p class="fx-zero">All approaches show $0 for this measure.</p>' : '';
    var legend = '<details class="fx-legend" open><summary>What is being compared <i class="fx-prop">Proposed wording, for approval</i></summary><dl>'
      + rows.map(function (r) { var gi = z.rows.indexOf(r); return '<div><dt>' + esc(r.name) + '</dt><dd>' + esc(DESC[gi]) + '</dd></div>'; }).join('') + '</dl></details>';
    return '<div class="fx-chart"><div class="fx-metrics" role="group" aria-label="Measure shown in the chart">' + tabs + '</div>'
      + '<p class="fx-def"><b>' + M.label + '.</b> ' + esc(M.def) + ' <i class="fx-prop">Proposed wording, for approval</i></p>'
      + '<div class="fx-bars" role="group" aria-label="' + M.label + ' by approach, one scale from zero">' + head + body + axis + '</div>' + allZero
      + '<p class="fx-hint">Select a bar to read that approach in the detailed views below. All values USD, one scale starting at zero.</p>' + legend + '</div>';
  }

  /* --- key assumptions, always visible --- */
  function assumptions(x, z) {
    var g = Number(F('gpaGrowth')), sc = g === 0 ? 'Flat' : g < 0 ? 'Adverse' : 'Hypothetical growth';
    var items = [['Home fee', F('fee') + '% a year'], ['Adjustment', F('escalation') + '% a year'], ['Ownership cost', F('ownership') + '% a year'], ['Property value', (Number(F('propertyGrowth')) >= 0 ? '+' : '') + F('propertyGrowth') + '% a year'],
      ['GPA value (' + sc + ')', (g >= 0 ? '+' : '') + g + '% a year'], ['Initial GPA price', '$' + F('entry')], ['Share sale restriction', F('holdMonths') + ' months'], ['Minimum holding', fmt(Number(F('minHolding')))],
      ['Mortgage', F('mortgageRate') + '% / ' + F('mortgageYears') + ' years']];
    if (mode === 'financing') items.push(['GPA loan APR', F('apr') + '%'], ['Combined LTV', F('ltv') + '%']);
    return '<div class="fx-assume" role="note"><p><b>Hypothetical illustration, not a quote, offer or promise of liquidity.</b> Assumption set PRV-WEB-2.0, as of December 11, 2026. Excludes tax, transaction costs and personal expenses.</p><ul>'
      + items.map(function (i) { return '<li><span>' + esc(i[0]) + '</span><b>' + esc(i[1]) + '</b></li>'; }).join('') + '</ul></div>';
  }

  /* --- one detailed table: measures in rows, approaches in columns --- */
  function ledger(rows) {
    var defs = [['Initial cash', function (r) { return r.initial; }], ['Month 1 cash*', function (r) { return r.month1; }], ['Ongoing cash', function (r) { return r.cash; }], ['Total cash', function (r) { return r.initial + r.cash; }],
      ['Recurring fees/costs', function (r) { return r.fees; }], ['Loan interest', function (r) { return r.interest; }], ['Gross asset', function (r) { return r.gross; }], ['Debt', function (r) { return r.debt; }], ['Net equity', function (r) { return r.net; }], ['Comparable wealth', function (r) { return r.wealth; }]];
    var th = '<tr><th scope="col" class="fx-c0">USD</th>' + rows.map(function (r) { return '<th scope="col" class="' + (r.name === selName ? 'sel' : '') + '"><button type="button" data-pick="' + esc(r.name) + '" aria-pressed="' + (r.name === selName) + '">' + esc(r.name) + '</button></th>'; }).join('') + '</tr>';
    var tb = defs.map(function (d, i) { return '<tr' + (i === 9 ? ' class="tot"' : '') + '><th scope="row" class="fx-c0">' + d[0] + '</th>' + rows.map(function (r) { return '<td' + (r.name === selName ? ' class="sel"' : '') + '>' + fmt(d[1](r)) + '</td>'; }).join('') + '</tr>'; }).join('');
    return '<div class="fx-twrap" tabindex="0" role="region" aria-label="Detailed financial comparison table, scrolls sideways on small screens"><table class="fx-ledger"><thead>' + th + '</thead><tbody>' + tb + '</tbody></table></div>'
      + '<p class="fx-note">*Actual modeled cash including funding shortfalls. Later monthly cash can change with escalation, funding capacity and costs. Hypothetical eligible sales are assumed available only for the illustration. Excludes tax, transaction costs and personal expenses.</p>'
      + rows.filter(function (r) { return r.flags.length; }).map(function (r) { return '<p class="fx-warn"><b>' + esc(r.name) + ':</b> ' + esc(r.flags.join('; ')) + '.</p>'; }).join('');
  }

  /* --- monthly detail: approach and period selectors, all months available --- */
  function monthly(rows) {
    var withM = rows.filter(function (r) { return r.monthly && r.monthly.length; });
    if (!withM.length) return '';
    var r = withM.filter(function (x) { return x.name === (monthSel || selName); })[0] || withM[withM.length - 1];
    var ms = r.monthly, years = Math.ceil(ms.length / 12), shown;
    if (periodSel === 'all') shown = ms;
    else if (periodSel.indexOf('y') === 0) { var y = Number(periodSel.slice(1)); shown = ms.slice((y - 1) * 12, y * 12); }
    else shown = ms.slice(0, 3).concat(ms.length > 3 ? [ms[ms.length - 1]] : []);
    var opts = '<option value="first"' + (periodSel === 'first' ? ' selected' : '') + '>First months and final month</option>';
    for (var k = 1; k <= years; k++) opts += '<option value="y' + k + '"' + (periodSel === 'y' + k ? ' selected' : '') + '>Year ' + k + '</option>';
    opts += '<option value="all"' + (periodSel === 'all' ? ' selected' : '') + '>All ' + ms.length + ' months</option>';
    var sopts = withM.map(function (x) { return '<option value="' + esc(x.name) + '"' + (x === r ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('');
    var mh = ['Month', 'Price', 'Fee', 'Personal cash', 'Interest', 'Draw', 'Shares', 'Debt', 'Net equity'];
    var mb = shown.map(function (v) { return '<tr><th scope="row">' + v.month + '</th>' + [fmt2(v.price), fmt(v.fee), fmt(v.personal), fmt(v.interest), fmt(v.draw), num(v.shares), fmt(v.debt), fmt(v.net)].map(function (s) { return '<td>' + s + '</td>'; }).join('') + '</tr>'; }).join('');
    return '<div class="fx-mctl"><label>Approach<select id="fx-msel">' + sopts + '</select></label><label>Period<select id="fx-psel">' + opts + '</select></label></div>'
      + '<div class="fx-twrap" tabindex="0" role="region" aria-label="Monthly detail table"><table class="fx-month"><thead><tr>' + mh.map(function (h, i) { return '<th scope="col"' + (i === 0 ? ' class="fx-c0"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + mb + '</tbody></table></div>';
  }

  /* --- reading the selected result (FINANCE-03 companion) --- */
  function sheet(z, x, rows) {
    var line = function (n, lb, v, sub) { return '<div class="sl"' + (n ? ' data-n-line="' + n + '"' : '') + '><span class="lb">' + esc(lb) + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="dots"></span><span class="vv">' + v + '</span>' + (n ? '<span class="mk" aria-hidden="true">' + n + '</span>' : '') + '</div>'; };
    var pick = rows.length ? '<div class="fx-pick" role="group" aria-label="Approach to read">' + rows.map(function (r) { return '<button type="button" data-pick="' + esc(r.name) + '" aria-pressed="' + (r.name === selName) + '">' + esc(r.name) + '</button>'; }).join('') + '</div>' : '';
    var foot = '<p class="foot"><span class="mk" aria-hidden="true">5</span><span data-n-line="5">Assumption set PRV-WEB-2.0, as of December 11, 2026. Excludes tax, transaction costs and personal expenses.</span></p>';
    if (mode === 'owner') {
      spec.innerHTML = '<h3>Debt-free owner, ' + x.years + ' years</h3><p class="sub">Illustrative statement calculated from your inputs, same Home value.</p>'
        + line(0, 'Initial GPA shares', num(z.owner.shares)) + line(1, 'Hypothetical ending GPA value', fmt(z.owner.gpaNet)) + line(4, 'Traditional ending net wealth', fmt(z.owner.traditionalNet), 'Traditional monthly expense ' + fmt(z.owner.monthlyCost)) + foot;
      return;
    }
    var r = rows.filter(function (q) { return q.name === selName; })[0] || rows[rows.length - 1];
    var t = z.rows[0], sold = (r.monthly || []).reduce(function (a, m) { return a + m.sharesSold * m.price; }, 0), isP = !!(r.monthly && r.monthly.length);
    var remain = z.startWealth - r.initial - r.cash;
    var s = '<h3>' + esc(r.name) + ', ' + x.years + ' years</h3><p class="sub">' + (mode === 'financing' ? 'Financing' : 'Member') + ' mode. Illustrative statement calculated from your inputs; select another approach to read it.</p>' + pick
      + line(0, 'Starting capital (equal for every approach)', fmt(z.startWealth))
      + line(0, 'Initial personal cash', fmt(r.initial))
      + (r.cash ? line(0, 'Later personal cash', fmt(r.cash)) : '')
      + line(0, 'Remaining funds (not invested in the model)', fmt(remain))
      + line(1, isP ? 'Hypothetical ending GPA value (net equity)' : 'Ending asset value (net equity)', fmt(r.net), r.debt ? 'Gross ' + fmt(r.gross) + ' less debt ' + fmt(r.debt) : '')
      + (isP ? line(2, 'Home fees funded by share sales or loan draws', fmt(sold + (r.drawn || 0)), 'Recurring fees/costs ' + fmt(r.fees)) : '')
      + (isP ? line(3, 'Personal cash required beyond that', fmt(r.shortfall)) : '')
      + line(4, 'Comparable wealth', fmt(r.wealth), '= ' + fmt(remain) + ' + ' + fmt(r.net))
      + (r !== t ? line(4, 'Traditional mortgage comparable wealth', fmt(t.wealth)) : '') + foot;
    spec.innerHTML = s;
  }

  function calc() {
    var q = inputs(), x = q.x;
    document.querySelectorAll('.fx-tabs [data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === mode); });
    var g = Number(form.elements.gpaGrowth.value);
    document.querySelectorAll('.fx-scen [data-g]').forEach(function (b) { b.setAttribute('aria-pressed', Number(b.dataset.g) === g); });
    var z; try { if (q.bad) throw Error('Check inputs and ranges.'); z = PriveCalc.calculate(x); } catch (err) { res.innerHTML = '<p class="fx-err" role="alert">' + esc(err.message) + '</p>'; det.innerHTML = ''; if (spec) spec.innerHTML = ''; return; }
    cur = z;
    var hz = '<p class="fx-sub">' + x.years + '-year horizon · hypothetical annual GPA value change ' + (x.gpaGrowth * 100).toFixed(0) + '% · all values USD</p>';
    if (mode === 'owner') {
      var rowsO = [{ name: 'Traditional ending net wealth', v: z.owner.traditionalNet, c: 't' }, { name: 'Hypothetical ending GPA value', v: z.owner.gpaNet, c: 'p' }];
      var top = niceMax(Math.max(z.owner.traditionalNet, z.owner.gpaNet));
      res.innerHTML = '<h3>Debt-free owner comparison</h3>' + hz + '<div class="fx-kpis k4"><div class="fx-kpi"><small>Traditional monthly expense</small><strong>' + fmt2(z.owner.monthlyCost) + '</strong></div>'
        + '<div class="fx-kpi"><small>Traditional ending net wealth</small><strong>' + fmt(z.owner.traditionalNet) + '</strong></div><div class="fx-kpi"><small>Initial GPA shares</small><strong>' + num(z.owner.shares) + '</strong></div>'
        + '<div class="fx-kpi acc"><small>Hypothetical ending GPA value</small><strong>' + fmt(z.owner.gpaNet) + '</strong></div></div>'
        + '<div class="fx-bars" role="img" aria-label="Traditional ending net wealth and hypothetical ending GPA value on one scale from zero">' + rowsO.map(function (r) { return '<div class="fx-brow"><span class="fx-bn">' + r.name + '</span><span class="fx-trk"><span class="fx-fill ' + r.c + '" style="width:' + (r.v / top * 100).toFixed(2) + '%"></span></span><b class="fx-bv">' + fmt(r.v) + '</b></div>'; }).join('') + '</div>'
        + '<div class="fx-assume" role="note"><p><b>Hypothetical illustration.</b> ' + esc(z.owner.assumption) + ' Valuation is not cash or guaranteed resale. Assumption set PRV-WEB-2.0, as of December 11, 2026.</p></div>';
      det.innerHTML = ''; sheet(z, x, []); return;
    }
    var rows = mode === 'financing' ? z.rows.slice(0, 2).concat(z.rows.slice(5)) : z.rows.slice(0, 5);
    if (!selName || !rows.some(function (r) { return r.name === selName; })) selName = rows[rows.length - 1].name;
    res.innerHTML = '<h3>' + (mode === 'financing' ? 'Global Reserve and financing comparison' : 'Member comparison') + '</h3>' + hz
      + '<div class="fx-kpis"><div class="fx-kpi"><small>Starting Home fee per month</small><strong>' + fmt2(z.initialFee) + '</strong></div><div class="fx-kpi"><small>Equal starting wealth</small><strong>' + fmt(z.startWealth) + '</strong></div><div class="fx-kpi acc"><small>Hypothetical ending GPA price</small><strong>' + fmt(z.priceEnd) + '</strong></div></div>'
      + assumptions(x, z) + chart(rows, z);
    det.innerHTML = '<details class="fx-det" open><summary>Detailed financial comparison</summary>' + ledger(rows) + '</details>'
      + '<details class="fx-det" open><summary>Monthly detail</summary><div id="fx-monthly">' + monthly(rows) + '</div></details>';
    sheet(z, x, rows);
  }
  function rowsNow() { return cur ? (mode === 'financing' ? cur.rows.slice(0, 2).concat(cur.rows.slice(5)) : cur.rows.slice(0, 5)) : []; }

  form.addEventListener('input', calc);
  form.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button,a'); if (!b) return;
    var sig = null;
    if (b.dataset.mode && b.closest('.fx-tabs')) { mode = b.dataset.mode; selName = null; monthSel = null; calc(); return; }
    else if (b.dataset.g !== undefined && b.closest('.fx-scen')) { form.elements.gpaGrowth.value = b.dataset.g; calc(); return; }
    else if (b.dataset.metric) { metric = b.dataset.metric; sig = '[data-metric="' + b.dataset.metric + '"]'; }
    else if (b.dataset.pick) { selName = b.dataset.pick; monthSel = null; var c = b.closest('.fx-bars,.fx-ledger,.fx-pick'); sig = (c ? '.' + c.className.split(' ')[0] + ' ' : '') + '[data-pick="' + b.dataset.pick.replace(/"/g, '\\"') + '"]'; }
    else return;
    calc();
    var el = sig && document.querySelector(sig); if (el) el.focus();
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'fx-msel') { monthSel = e.target.value; document.getElementById('fx-monthly').innerHTML = monthly(rowsNow()); var s = document.getElementById('fx-msel'); if (s) s.focus(); }
    if (e.target.id === 'fx-psel') { periodSel = e.target.value; document.getElementById('fx-monthly').innerHTML = monthly(rowsNow()); var p = document.getElementById('fx-psel'); if (p) p.focus(); }
  });
  function hl(n, on) { document.querySelectorAll('[data-n-line="' + n + '"], [data-n-target="' + n + '"]').forEach(function (el) { el.classList.toggle('hl', on); }); }
  document.addEventListener('mouseover', function (e) { var t = e.target.closest('[data-n-line],[data-n-target]'); if (t) hl(t.getAttribute('data-n-line') || t.getAttribute('data-n-target'), true); });
  document.addEventListener('mouseout', function (e) { var t = e.target.closest('[data-n-line],[data-n-target]'); if (t) hl(t.getAttribute('data-n-line') || t.getAttribute('data-n-target'), false); });
  calc();
})();
/* Financial Experience: thousands separators in dollar fields (US format). Display only; the calculator receives plain numbers. */
(function () {
  var form = document.getElementById('calc-form');
  if (!form) return;
  var els = [].slice.call(form.querySelectorAll('input[data-group]'));
  function group(raw) {
    var s = raw.replace(/[^0-9.]/g, ''), i = s.indexOf('.');
    var ip = i < 0 ? s : s.slice(0, i), fp = i < 0 ? '' : '.' + s.slice(i + 1).replace(/\./g, '');
    ip = ip.replace(/^0+(?=\d)/, '');
    return ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + fp;
  }
  function reformat(el) {
    var before = el.value, pos = el.selectionStart == null ? before.length : el.selectionStart;
    var keep = before.slice(0, pos).replace(/[^0-9.]/g, '').length, out = group(before);
    if (out === before) return;
    el.value = out;
    var n = 0, p = 0;
    while (p < out.length && n < keep) { if (/[0-9.]/.test(out.charAt(p))) n++; p++; }
    try { el.setSelectionRange(p, p); } catch (e) {}
  }
  form.addEventListener('input', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-group')) reformat(e.target); }, true);
  els.forEach(function (el) { el.addEventListener('blur', function () { el.value = group(el.value); }); el.value = group(el.value); });
})();

/* Discover Privé: staged reveals (B&W photographs turn to colour, numerals fill, ring draws, closing heading lights up word by word) */
(function () {
  if (['discover', 'home', 'owner', 'member', 'wealth', 'digital-banker', 'collection', 'estate', 'gia', 'partner', 'guide', 'access', 'consultation', 'private'].indexOf(document.body.getAttribute('data-page')) < 0) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var hs = q('.lit'), ws = [];
  hs.forEach(function (h) { var words = h.textContent.trim().split(/\s+/); h.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' '); });
  ws = q('.lit .w');
  function lightUp() {
    hs.forEach(function (h) {
      var r = h.getBoundingClientRect(), vh = window.innerHeight, p = (vh * .9 - r.top) / (vh * .55), list = h.querySelectorAll('.w');
      var n = calm ? list.length : Math.max(0, Math.min(list.length, Math.ceil(p * list.length)));
      Array.prototype.forEach.call(list, function (w, i) { w.classList.toggle('on', i < n); });
    });
  }
  if (calm || !('IntersectionObserver' in window)) {
    q('.bw').forEach(function (e) { e.classList.add('color'); }); q('.steps3 li, .cyc-r, .rv').forEach(function (e) { e.classList.add('in'); }); ws.forEach(function (w) { w.classList.add('on'); });
  } else {
    /* Property Owners and Members: every staged reveal replays each time its block comes back into view (reset happens while the block is fully off screen). Other pages keep play-once. */
    var replay = ['owner', 'member', 'wealth', 'digital-banker', 'collection', 'estate', 'gia', 'partner', 'guide', 'access', 'consultation', 'private'].indexOf(document.body.getAttribute('data-page')) > -1;
    var stateCls = function (e) { return e.classList.contains('bw') ? 'color' : 'in'; };
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add(stateCls(en.target)); if (!replay) io.unobserve(en.target); } }); }, { threshold: .3 });
    q('.bw, .steps3 li, .cyc-r, .rv').forEach(function (e) { io.observe(e); });
    if (replay) {
      var out = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) en.target.classList.remove(stateCls(en.target)); }); }, { threshold: 0 });
      q('.bw, .cyc-r, .rv').forEach(function (e) { out.observe(e); });
    }
    if (hs.length) { window.addEventListener('scroll', lightUp, { passive: true }); window.addEventListener('resize', lightUp); lightUp(); }
  }
  function hl(n, on) { q('[data-n-line="' + n + '"], [data-n-target="' + n + '"]').forEach(function (e) { e.classList.toggle('hl', on); }); }
  document.addEventListener('mouseover', function (e) { var t = e.target.closest('[data-n-line],[data-n-target]'); if (t) hl(t.getAttribute('data-n-line') || t.getAttribute('data-n-target'), true); });
  document.addEventListener('mouseout', function (e) { var t = e.target.closest('[data-n-line],[data-n-target]'); if (t) hl(t.getAttribute('data-n-line') || t.getAttribute('data-n-target'), false); });
})();


/* Slideshow (Digital Banker first screen): auto-advance, pause, previous/next, dots */
(function () {
  var root = document.querySelector('.dbk-hero, .coll-hero'); if (!root) return;
  var bgs = root.querySelectorAll('.sl-bg'), ts = root.querySelectorAll('.sl-t'), ws = root.querySelectorAll('.sl-w'), dots = root.querySelectorAll('.sl-dots i');
  var n = bgs.length, i = 0, timer = null, paused = false, userPaused = false;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(k) { i = (k + n) % n; [bgs, ts, ws, dots].forEach(function (L) { Array.prototype.forEach.call(L, function (e, x) { e.classList.toggle('on', x === i); }); }); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() { stop(); if (!paused && !userPaused) timer = setInterval(function () { show(i + 1); }, 5000); }
  var pb = root.querySelector('.sl-pause');
  root.querySelector('.sl-prev').addEventListener('click', function () { show(i - 1); start(); });
  root.querySelector('.sl-next').addEventListener('click', function () { show(i + 1); start(); });
  pb.addEventListener('click', function () { userPaused = !userPaused; pb.classList.toggle('paused', userPaused); pb.setAttribute('aria-pressed', userPaused ? 'true' : 'false'); pb.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow'); start(); });
  Array.prototype.forEach.call(dots, function (d, x) { d.addEventListener('click', function () { show(x); start(); }); d.style.cursor = 'pointer'; });
  root.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) { paused = true; stop(); } }); root.addEventListener('focusout', function () { paused = false; start(); });
  show(0); start();
})();

/* Individual Estate: views switcher */
(function () {
  var root = document.querySelector('.est-view'); if (!root) return;
  var slides = root.querySelectorAll('.ev-frame > div'), btns = root.querySelectorAll('.ev-list button');
  Array.prototype.forEach.call(btns, function (b) { b.addEventListener('click', function () {
    var k = +b.getAttribute('data-v');
    Array.prototype.forEach.call(slides, function (s, x) { s.classList.toggle('on', x === k); });
    Array.prototype.forEach.call(btns, function (e, x) { e.classList.toggle('on', x === k); e.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
  }); });
})();

/* Meet Gia: CTA opens the Gia panel (on request only) */
(function () {
  var launch = document.getElementById('gia-launch'), panel = document.getElementById('gia-panel');
  document.querySelectorAll('[data-gia-open]').forEach(function (b) { b.addEventListener('click', function () { if (launch && panel && panel.hidden) launch.click(); }); });
})();
/* Meet Gia: floating-portrait demo (expand / minimize) */
(function () {
  var root = document.querySelector('.gd'); if (!root) return;
  var pill = root.querySelector('.gd-pill'), box = root.querySelector('.gd-box'), x = root.querySelector('.gd-x');
  function set(open) { root.classList.toggle('open', open); pill.setAttribute('aria-expanded', open ? 'true' : 'false'); box.hidden = !open; }
  pill.addEventListener('click', function () { set(!root.classList.contains('open')); });
  x.addEventListener('click', function () { set(false); pill.focus(); });
  set(true);
})();

/* Meet Gia: hero loop video (poster stays if playback is blocked or motion is reduced) */
(function () {
  var v = document.querySelector('.gia-hero-video'); if (!v) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function go() { var p = v.play(); if (p && p.then) p.then(function () { v.classList.add('on'); }, function () {}); }
  v.addEventListener('canplay', go, { once: true }); if (v.readyState >= 3) go();
})();

/* Experience Guide: search, topic filters, accordion answers */
(function () {
  var root = document.getElementById('gui-02'); if (!root) return;
  var input = document.getElementById('gui-q'), clear = root.querySelector('.gs-x');
  var arts = Array.prototype.slice.call(root.querySelectorAll('.art')), btns = root.querySelectorAll('.gui-rail button');
  var nEl = document.getElementById('gui-n'), nl = document.getElementById('gui-nl'), empty = root.querySelector('.gui-empty');
  var topic = '';
  arts.forEach(function (a) {
    var q = a.querySelector('.q'), t = a.querySelector('.at');
    q.setAttribute('data-o', q.textContent); t.setAttribute('data-o', t.textContent);
    a.setAttribute('data-hay', (q.textContent + ' ' + t.textContent + ' ' + a.getAttribute('data-topic')).toLowerCase());
    a.querySelector('h3 button').addEventListener('click', function () { toggle(a); });
  });
  function toggle(a, force) {
    var open = typeof force === 'boolean' ? force : !a.classList.contains('open');
    a.classList.toggle('open', open); a.querySelector('h3 button').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function mark(el, words) {
    var o = el.getAttribute('data-o');
    if (!words.length) { el.textContent = o; return false; }
    var re = new RegExp('(' + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'ig'), hit = false;
    el.innerHTML = esc(o).replace(re, function (m) { hit = true; return '<mark>' + m + '</mark>'; });
    return hit;
  }
  function run() {
    var v = input.value.trim().toLowerCase(), words = v ? v.split(/\s+/).filter(Boolean) : [], shown = 0, auto = 0;
    clear.hidden = !v;
    arts.forEach(function (a) {
      var ok = (!topic || a.getAttribute('data-topic') === topic) && words.every(function (w) { return a.getAttribute('data-hay').indexOf(w) > -1; });
      a.hidden = !ok;
      var qh = mark(a.querySelector('.q'), ok ? words : []), ah = mark(a.querySelector('.at'), ok ? words : []);
      if (ok) { shown++; if (words.length && ah && !qh && auto < 5) { toggle(a, true); auto++; } else if (!words.length) { /* keep user state */ } }
    });
    nEl.textContent = shown; nl.textContent = shown === 1 ? 'question' : 'questions'; empty.hidden = shown > 0;
  }
  input.addEventListener('input', run);
  clear.addEventListener('click', function () { input.value = ''; run(); input.focus(); });
  Array.prototype.forEach.call(btns, function (b) { b.addEventListener('click', function () {
    topic = b.getAttribute('data-topic');
    Array.prototype.forEach.call(btns, function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    run();
  }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); input.focus(); }
    if (e.key === 'Escape' && document.activeElement === input && input.value) { input.value = ''; run(); }
  });
  function fromHash() {
    var id = decodeURIComponent((location.hash || '').slice(1)), a = id && document.getElementById(id);
    if (a && a.classList && a.classList.contains('art')) { input.value = ''; topic = ''; run(); toggle(a, true); a.classList.add('flash'); setTimeout(function () { a.scrollIntoView({ block: 'center' }); }, 60); }
  }
  window.addEventListener('hashchange', fromHash); fromHash();
})();

/* Private Access: hero. Each time the hero comes into view the brown door leaves open first (CSS), then the video plays once and holds its last frame. Reduced motion: no leaves, static last frame. */
(function () {
  var v = document.querySelector('.acc-vid'); if (!v) return;
  var door = v.closest('.acc-door'), hero = v.closest('.acc-hero') || v, timers = [], seen = false;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); v.setAttribute('poster', 'assets/img/access/acc-01-door-end.jpg'); return; }
  var clear = function () { timers.forEach(clearTimeout); timers = []; };
  var reset = function () { clear(); v.pause(); try { v.currentTime = 0; } catch (e) {} door.classList.remove('opened'); };
  var run = function () {
    reset(); void door.offsetWidth;
    timers.push(setTimeout(function () { door.classList.add('opened'); }, 500));
    timers.push(setTimeout(function () { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }, 1700));
  };
  if (!('IntersectionObserver' in window)) { door.classList.add('opened'); v.play(); return; }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) run(); else if (seen) reset(); seen = true; });
  }, { threshold: 0.35 }).observe(hero);
})();

/* Private Consultation: hero lights come on on every visit, interest prefill, local form preview (nothing is sent) */
(function () {
  var hero = document.querySelector('.con-hero'), form = document.getElementById('consultation-form'); if (!hero || !form) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) { hero.classList.add('on'); }
  else {
    var seen = false, t;
    new IntersectionObserver(function (es) { es.forEach(function (e) {
      clearTimeout(t);
      if (e.isIntersecting) { t = setTimeout(function () { hero.classList.add('on'); }, seen ? 60 : 250); seen = true; } else { hero.classList.remove('on'); }
    }); }, { threshold: 0.4 }).observe(hero);
  }
  var map = { owner: 'Property owner', member: 'Member', 'estate-management': 'Estate Management', estate: 'Estate Management', partner: 'Partner Network', finance: 'Financial review', wealth: 'Financial review' };
  var m = /[?&]interest=([^&#]+)/.exec(location.search), want = m && map[decodeURIComponent(m[1])];
  if (want) Array.prototype.forEach.call(form.querySelectorAll('input[name=interest]'), function (r) { if (r.value === want) r.checked = true; });
  var status = document.getElementById('form-status');
  function bad(el, on, wrap) { var w = wrap || el.closest('.cf'); w.classList.toggle('bad', on); var e = document.getElementById(el.getAttribute('aria-describedby')); if (e) e.hidden = !on; el.setAttribute('aria-invalid', on ? 'true' : 'false'); }
  ['cf-name', 'cf-contact'].forEach(function (id) { var el = document.getElementById(id); el.addEventListener('input', function () { if (el.value.trim()) bad(el, false); }); });
  form.querySelector('input[name=consent]').addEventListener('change', function (e) { if (e.target.checked) bad(e.target, false, form.querySelector('.cf-consent')); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var n = document.getElementById('cf-name'), c = document.getElementById('cf-contact'), k = form.querySelector('input[name=consent]'), first = null;
    [n, c].forEach(function (el) { var b = !el.value.trim(); bad(el, b); if (b && !first) first = el; });
    var kb = !k.checked; bad(k, kb, form.querySelector('.cf-consent')); if (kb && !first) first = k;
    if (first) { first.focus(); return; }
    status.classList.remove('flash'); void status.offsetWidth; status.classList.add('flash');
  });
})();

/* Private Workspaces: current area highlighted in the side navigation */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.prv-nav a')); if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var cur = null;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cur = e.target.id; links.forEach(function (a) { a.classList.toggle('on', a === map[cur]); }); } }); }, { rootMargin: '-20% 0px -60% 0px' });
  Array.prototype.forEach.call(document.querySelectorAll('.prv-a'), function (a) { io.observe(a); });
  links[0].classList.add('on');
})();

/* HOME-01 scroll hero: the video is scrubbed by scroll (no playback). Video p 0.05-0.76; title leaves 0.06-0.18; copy arrives 0.70-0.82 and stays to 1.0. Static layout without JS, with reduced motion, or if the video fails. */
(function () {
  var sec = document.querySelector('.hero-scroll'); if (!sec) return;
  var v = sec.querySelector('.hs-video'), stage = sec.querySelector('.hs-stage'); if (!v || !stage) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var clamp = function (x) { return Math.min(1, Math.max(0, x)); };
  var small = window.matchMedia && matchMedia('(max-width: 767px)').matches;
  var off = function () { sec.classList.add('hs-off'); };
  v.addEventListener('error', off);
  v.poster = (small && v.dataset.posterMobile) || v.poster;
  v.src = small ? v.dataset.srcMobile : v.dataset.srcDesktop;
  var target = 0, cur = 0, running = false, ready = false;
  function progress() {
    var r = sec.getBoundingClientRect(), tot = Math.max(1, r.height - stage.offsetHeight);
    return clamp(-r.top / tot);
  }
  function frame() {
    cur += (target - cur) * 0.12;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    if (ready && !v.seeking && Math.abs(v.currentTime - cur) > 1 / 48) v.currentTime = cur;
    if (cur !== target || (ready && Math.abs(v.currentTime - cur) > 1 / 48)) requestAnimationFrame(frame); else running = false;
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  function upd() {
    var p = progress(), t = clamp((p - 0.06) / 0.12), c = clamp((p - 0.70) / 0.12);
    sec.style.setProperty('--t', t.toFixed(3)); sec.style.setProperty('--c', c.toFixed(3));
    sec.classList.toggle('hs-copy-on', c > 0.5);
    sec.classList.toggle('hs-hint-off', p > 0.05);
    if (ready) { target = v.duration * clamp((p - 0.05) / 0.71); kick(); }
  }
  v.addEventListener('loadedmetadata', function () {
    ready = true; v.pause(); v.classList.add('ready'); cur = target = v.duration * clamp((progress() - 0.05) / 0.71); v.currentTime = cur; upd();
  });
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
  /* A link in the hidden copy got keyboard focus: bring the copy into view */
  sec.querySelector('.hs-copy').addEventListener('focusin', function (e) {
    if (!e.target.closest('a') || sec.classList.contains('hs-off') || progress() >= 0.7) return;
    var r = sec.getBoundingClientRect(), tot = Math.max(1, r.height - stage.offsetHeight);
    window.scrollTo({ top: window.pageYOffset + r.top + tot * 0.8, behavior: 'auto' });
  });
  v.load(); upd();
})();

/* HOME-02: columns fade in; replays every time the block comes back into view */
(function () {
  var cols = document.querySelector('.h2s-cols'); if (!cols) return;
  if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { cols.classList.add('in'); return; }
  new IntersectionObserver(function (es) {
    es.forEach(function (en) { en.target.classList.toggle('in', en.isIntersecting); });
  }, { threshold: 0.25 }).observe(cols);
})();
