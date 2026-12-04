(function () {
  'use strict';
  var KEY = 'dcmpr-cerez-tercihi';
  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* depolama kapalı olabilir */ } }
  function publish(v) { window.dcmprConsent = v; document.dispatchEvent(new CustomEvent('dcmpr-consent', { detail: v })); }

  var box = document.createElement('div');
  box.className = 'cookie'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'ck-t'); box.hidden = true;
  box.innerHTML =
    '<h2 id="ck-t">Çerez tercihleriniz</h2>' +
    '<p>Bu sitede şu an yalnızca tercihinizi hatırlayan zorunlu depolama kullanılır. İleride analiz veya reklam ölçümü (Google Analytics, Meta Pixel) eklenirse yalnızca onayınızla çalışır. <a href="cerez-politikasi.html">Çerez Politikası</a></p>' +
    '<div class="ck-prefs" hidden>' +
      '<label class="ck-row"><span><b>Zorunlu</b><small>Sitenin çalışması için gerekir.</small></span><input type="checkbox" checked disabled></label>' +
      '<label class="ck-row"><span><b>Analiz</b><small>Ziyaretlerin anonim ölçümü.</small></span><input type="checkbox" id="ck-an"></label>' +
      '<label class="ck-row"><span><b>Pazarlama</b><small>Reklam ölçümü ve yeniden pazarlama.</small></span><input type="checkbox" id="ck-pz"></label>' +
    '</div>' +
    '<div class="ck-btns"><button type="button" class="btn btn-grad btn-sm" data-ck="all">Tümünü kabul et</button>' +
    '<button type="button" class="btn btn-line btn-sm" data-ck="none">Reddet</button>' +
    '<button type="button" class="btn btn-line btn-sm" data-ck="prefs">Tercihler</button></div>';
  document.body.appendChild(box);
  var prefs = box.querySelector('.ck-prefs'), an = box.querySelector('#ck-an'), pz = box.querySelector('#ck-pz'), prefBtn = box.querySelector('[data-ck=prefs]');

  function save(a, p) { var v = { necessary: true, analytics: a, marketing: p, at: new Date().toISOString() }; write(v); publish(v); box.hidden = true; }
  function open() { var v = read() || {}; an.checked = !!v.analytics; pz.checked = !!v.marketing; box.hidden = false; }

  box.addEventListener('click', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-ck');
    if (k === 'all') save(true, true);
    else if (k === 'none') save(false, false);
    else if (k === 'prefs') {
      if (prefs.hidden) { prefs.hidden = false; prefBtn.textContent = 'Tercihleri kaydet'; prefBtn.setAttribute('data-ck', 'save'); }
    } else if (k === 'save') save(an.checked, pz.checked);
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-cookie-open]')) {
      prefs.hidden = true; prefBtn.textContent = 'Tercihler'; prefBtn.setAttribute('data-ck', 'prefs'); open();
    }
  });

  var saved = read();
  if (saved) publish(saved); else box.hidden = false;
})();
