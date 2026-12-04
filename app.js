(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return '₺' + Math.round(n).toLocaleString('tr-TR'); };

  $('#yil').textContent = new Date().getFullYear();

  /* ---------- Scroll reveal ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
    setTimeout(function () { rvs.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }); }, 100);
  } else { rvs.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Progress bar, cursor glow ---------- */
  var bar = $('#progress');
  var glow = $('#cursor-glow');
  var stmt = $('#statement');
  var swords = [];
  (function splitStatement() {
    var out = [];
    stmt.childNodes.forEach(function (n) {
      var hl = n.nodeType === 1 && n.classList.contains('hl');
      n.textContent.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { out.push(document.createTextNode(' ')); return; }
        var s = document.createElement('span');
        s.className = 'sw' + (hl ? ' hl' : '');
        s.textContent = t;
        out.push(s); swords.push(s);
      });
    });
    stmt.textContent = '';
    out.forEach(function (n) { stmt.appendChild(n); });
  })();

  function onScroll() {
    var h = document.documentElement;
    bar.style.transform = 'scaleX(' + (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) + ')';
    var r = stmt.getBoundingClientRect();
    var p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3);
    var lit = Math.max(0, Math.min(1, p)) * swords.length;
    swords.forEach(function (w, i) { w.classList.toggle('lit', i < lit); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (fine && !reduce) {
    addEventListener('pointermove', function (e) { glow.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'; }, { passive: true });
  } else { glow.style.display = 'none'; }

  /* ---------- Tile spotlight + magnetic buttons ---------- */
  $$('.spot').forEach(function (t) {
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
  if (fine && !reduce) {
    $$('.magnet').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    var tilt = $('#tilt'), stage = $('.stage');
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 10) + 'deg)';
    });
    stage.addEventListener('pointerleave', function () { tilt.style.transform = ''; });
  }

  /* ---------- Hero flow canvas ---------- */
  var cv = $('#flow'), ctx = cv.getContext('2d');
  var W, H, dpr, parts = [], running = true, t0 = 0;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#070707'; ctx.fillRect(0, 0, W, H);
    var n = Math.round(Math.min(220, W * H / 7000));
    parts = [];
    for (var i = 0; i < n; i++) parts.push(spawn(true));
  }
  function spawn(any) {
    return { x: any ? Math.random() * W : -10, y: Math.random() * H, v: 0.6 + Math.random() * 1.4, h: Math.random() };
  }
  function frame(t) {
    if (!running) return;
    t0 = t * 0.0002;
    ctx.fillStyle = 'rgba(7,7,7,.12)';
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var a = Math.sin(p.x * 0.004 + t0 * 3) * 1.1 + Math.cos(p.y * 0.006 - t0 * 2) * 0.9;
      var nx = p.x + Math.cos(a) * p.v * 1.6, ny = p.y + Math.sin(a) * p.v * 1.6 - 0.15;
      ctx.strokeStyle = p.h < 0.55 ? 'rgba(246,222,158,.5)' : p.h < 0.85 ? 'rgba(227,179,65,.5)' : 'rgba(255,255,255,.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
      p.x = nx; p.y = ny;
      if (p.x > W + 10 || p.y < -10 || p.y > H + 10) parts[i] = spawn(false);
    }
    requestAnimationFrame(frame);
  }
  size();
  addEventListener('resize', size);
  if (!reduce) {
    requestAnimationFrame(frame);
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false;
    }).observe($('.hero'));
  }

  /* ---------- Hero dashboard (live demo data) ---------- */
  var N = 26, series = [], total = 0, orders = 0, spend = 0;
  var revEl = $('#rev'), roasEl = $('#k-roas'), ordEl = $('#k-ord'), cpaEl = $('#k-cpa');
  var line = $('#stroke'), area = $('#area'), endDot = $('#end');
  var chans = ['Instagram', 'Facebook', 'Google Arama', 'Performance Max'];
  var seed = 0.38;
  for (var i = 0; i < N; i++) { seed += (Math.random() - 0.3) * 0.07; series.push(Math.max(0.1, seed)); }
  total = 118400; orders = 94; spend = 31200;

  function draw() {
    var min = Math.min.apply(null, series), max = Math.max.apply(null, series);
    var pts = series.map(function (v, i) {
      return [i * (460 / (N - 1)), 135 - ((v - min) / (max - min || 1)) * 115];
    });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    line.setAttribute('d', d);
    area.setAttribute('d', d + ' L460 150 L0 150 Z');
    var l = pts[pts.length - 1];
    endDot.setAttribute('cx', l[0]); endDot.setAttribute('cy', l[1]);
  }
  function show() {
    revEl.textContent = fmt(total);
    roasEl.textContent = (total / spend).toFixed(1).replace('.', ',') + 'x';
    ordEl.textContent = orders;
    cpaEl.textContent = fmt(spend / orders);
  }
  function tick() {
    var amount = 400 + Math.round(Math.random() * 1800);
    total += amount; orders += 1; spend += 90 + Math.round(Math.random() * 120);
    series.push(series[series.length - 1] + 0.03 + Math.random() * 0.05 - 0.02); series.shift();
    draw(); show();
    $('#toast-t').textContent = 'Yeni sipariş · ' + fmt(amount);
    $('#toast-s').textContent = chans[Math.floor(Math.random() * chans.length)] + ' · az önce';
  }
  draw(); show();
  if (!reduce) {
    // açılışta sayaç animasyonu
    var start = null, from = { t: 0, o: 0 };
    (function count(ts) {
      start = start || ts; var p = Math.min(1, (ts - start) / 1500), e = 1 - Math.pow(1 - p, 3);
      revEl.textContent = fmt(total * e); ordEl.textContent = Math.round(orders * e);
      if (p < 1) requestAnimationFrame(count); else show();
    })(performance.now());
    setInterval(tick, 3200);
  }

  /* ---------- Google typed query ---------- */
  var typed = $('#typed'), queries = ['yakınımdaki en iyi kuaför', 'online ayakkabı satın al', 'ofis temizlik hizmeti', 'diş beyazlatma fiyatları'];
  var qi = 0, ci = 0, del = false;
  function type() {
    var q = queries[qi];
    ci += del ? -1 : 1;
    typed.textContent = q.slice(0, ci);
    var wait = del ? 28 : 70;
    if (!del && ci === q.length) { del = true; wait = 1700; }
    else if (del && ci === 0) { del = false; qi = (qi + 1) % queries.length; wait = 400; }
    setTimeout(type, wait);
  }
  if (reduce) typed.textContent = queries[0]; else type();

  /* ---------- Tracking event feed ---------- */
  var feed = $('#feed'); var tc = $('#tc'), tcs = 0;
  if (tc && !reduce) setInterval(function () { tcs++; var p = function (n) { return (n < 10 ? '0' : '') + n; }; tc.textContent = '00:' + p(Math.floor(tcs / 60) % 60) + ':' + p(tcs % 60); }, 1000);
  var evs = [['Purchase', '₺1.249'], ['AddToCart', '₺649'], ['Lead', 'Form'], ['Purchase', '₺389'], ['InitiateCheckout', '₺2.100'], ['ViewContent', 'Ürün']];
  var ei = 0;
  function pushEv(animate) {
    if (!feed) return;
    var e = evs[ei++ % evs.length];
    var row = document.createElement('div');
    row.className = 'ev' + (animate ? ' new' : '');
    row.innerHTML = '<span><b>' + e[0] + '</b> · ' + e[1] + '</span><span>✓ Eşleşti</span>';
    feed.insertBefore(row, feed.firstChild);
    while (feed.children.length > 4) feed.removeChild(feed.lastChild);
  }
  if (feed) for (var k = 0; k < 4; k++) pushEv();
  if (feed && !reduce) setInterval(function () { pushEv(true); }, 1900);

  /* ---------- Process highlighting ---------- */
  var steps = $$('.step');
  function markSteps() {
    var mid = innerHeight * 0.55, best = -1, bd = 1e9;
    steps.forEach(function (s, i) {
      var r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    steps.forEach(function (s, i) { s.classList.toggle('on', i === best); });
  }
  addEventListener('scroll', markSteps, { passive: true }); markSteps();

  /* ---------- Calculator ---------- */
  var ids = ['budget', 'cpc', 'cvr', 'aov'];
  var cur = { revenue: 0 };
  var fmtOut = {
    budget: function (v) { return fmt(v); },
    cpc: function (v) { return '₺' + v.toLocaleString('tr-TR', { minimumFractionDigits: 1 }); },
    cvr: function (v) { return '%' + v.toLocaleString('tr-TR', { minimumFractionDigits: 1 }); },
    aov: function (v) { return fmt(v); }
  };
  function calc() {
    var v = {};
    ids.forEach(function (id) {
      var el = $('#c-' + id); v[id] = parseFloat(el.value);
      $('#o-' + id).textContent = fmtOut[id](v[id]);
      el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%');
    });
    var clicks = v.budget / v.cpc, ord = clicks * v.cvr / 100, rev = ord * v.aov, roas = rev / v.budget;
    animateTo(rev);
    $('#r-roas').textContent = roas.toFixed(2).replace('.', ',') + 'x';
    $('#r-ord').textContent = Math.round(ord).toLocaleString('tr-TR');
    $('#r-cpa').textContent = ord > 0 ? fmt(v.budget / ord) : '-';
    $('#r-gauge').style.setProperty('--g', Math.min(100, roas / 8 * 100) + '%');
  }
  var raf;
  function animateTo(target) {
    cancelAnimationFrame(raf);
    var from = cur.revenue, s = null;
    (function step(ts) {
      s = s || ts; var p = Math.min(1, (ts - s) / 450), e = 1 - Math.pow(1 - p, 3);
      cur.revenue = from + (target - from) * e;
      $('#r-rev').textContent = fmt(cur.revenue);
      if (p < 1) raf = requestAnimationFrame(step);
    })(performance.now());
  }
  ids.forEach(function (id) { $('#c-' + id).addEventListener('input', calc); });
  calc();

  /* ---------- Form ---------- */
  var form = $('#iletisim-formu'), note = $('#form-note');
  var ENDPOINT = 'https://formsubmit.co/ajax/dcmprofficial@gmail.com';
  function say(type, text) { note.className = 'form-note show ' + type; note.textContent = text; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = form.ad.value.trim() && /\S+@\S+\.\S+/.test(form.eposta.value) && $('#onay').checked;
    if (!ok) { say('err', 'Ad soyad, geçerli bir e-posta ve gizlilik onayı gerekli.'); return; }
    if (form._honey.value) { return; }
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Gönderiliyor...';
    var data = { 'Ad soyad': form.ad.value.trim(), 'Firma': form.firma.value.trim(), 'E-posta': form.eposta.value.trim(), 'Telefon': form.telefon.value.trim(), 'Hizmet': form.hizmet.value, 'Bütçe': form.butce.value, 'Mesaj': form.mesaj.value.trim(), _subject: 'DCMPR sitesinden yeni görüşme talebi', _template: 'table', _replyto: form.eposta.value.trim() };
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (b) { if (!r.ok || String(b.success) === 'false') throw new Error('send'); }); })
      .then(function () { say('ok', 'Talebiniz alındı. En kısa sürede size dönüş yapacağız.'); form.reset(); })
      .catch(function () { say('err', 'Gönderilemedi. Lütfen dcmprofficial@gmail.com adresine yazın.'); })
      .then(function () { btn.disabled = false; btn.textContent = 'Görüşme Talebi Gönder'; });
  });

  /* Failsafe: hiçbir içerik gizli kalmasın */
  setTimeout(function () { rvs.forEach(function (el) { el.classList.add('in'); }); }, 4000);
})();
