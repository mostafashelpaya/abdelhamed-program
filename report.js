/* Reports from Abdelhamed's own program page to the coach's workspace. No login:
   this page carries a token for this client only. Nothing here changes the program. */
(function () {
  var EP = 'https://script.google.com/macros/s/AKfycbwGrE68OCtVH4y_fxwP_O2dC_PhKBIeTlWA1W6WgLYWWPOBCb6aixoKlKwhWRHygHCi/exec';
  var CFG = { c: 'cli-85e1962c', k: '4df8c4439dca1f8d34355bae2656b6b6', tracker: 'ms_abdelhamed_prog_v1' };

  /* Only this client's page reports. A copy of this file elsewhere does nothing. */
  var path = location.pathname.replace(/index\.html$/, '');
  if (path.charAt(path.length - 1) !== '/') path += '/';
  if (path !== '/abdelhamed-program/') return;

  var DAY_NAMES = { ua: 'Upper A', la: 'Lower A', ub: 'Upper B', lb: 'Lower B' };

  function dayKey(d) {
    var x = d || new Date();
    return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2);
  }
  function send(body) {
    body.app = 'session'; body.c = CFG.c; body.k = CFG.k;
    try {
      fetch(EP, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    } catch (e) {}
  }
  function ls(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, v) { try { localStorage.setItem(key, v); } catch (e) {} }

  /* Once a day: proves the page was opened, so a missed session is never confused
     with a client who never looked at his program. */
  var OPEN_KEY = 'ms_report_open_v1_' + CFG.c;
  function pingOpen() {
    var today = dayKey(), seen = ls(OPEN_KEY) || '';
    if (seen === today) return;
    send({ kind: 'open', date: today });
    lsSet(OPEN_KEY, today);
  }

  /* A finished session. The page's own tracker is the source: it marks
     "day|block" the moment Finish session is pressed. */
  var reported = '';
  function reportDone(week, day, summary) {
    var today = dayKey();
    var sig = today + '|' + week + '|' + day;
    if (sig === reported) return;
    reported = sig;
    send({ kind: 'done', date: today, week: week || 0, day: day || '', summary: summary || '' });
  }
  function scanTracker() {
    var s = {};
    try { s = JSON.parse(ls(CFG.tracker) || '{}'); } catch (e) { return; }
    var done = s.done || {}, sets = s.sets || {}, today = dayKey(), hit = '';
    for (var k in done) {
      if (!Object.prototype.hasOwnProperty.call(done, k)) continue;
      var when = new Date(Number(done[k]) || 0);
      if (dayKey(when) === today && String(done[k]) > String(done[hit] || 0)) hit = k;
    }
    if (!hit) return;
    /* keys are "w<week>|<day>" for a finished day and "w<week>|<day>|<ex>|<set>" per set */
    var m = /^w(\d+)\|(.+)$/.exec(hit);
    if (!m) return;
    var week = Number(m[1]), dayId = m[2], prefix = 'w' + week + '|' + dayId + '|';
    var n = 0;
    for (var sk in sets) { if (Object.prototype.hasOwnProperty.call(sets, sk) && sk.indexOf(prefix) === 0) n++; }
    var name = DAY_NAMES[dayId] || dayId;
    reportDone(week, dayId, (n ? n + (n === 1 ? ' set logged · ' : ' sets logged · ') : '') + name);
  }

  /* ---------- the small panel the client sees ----------
     English first, Arabic underneath: his rule for anything a client reads.
     Colours follow this page: warm near-black and bronze. */
  function ui() {
    var css = document.createElement('style');
    css.textContent =
      '.rp-bar{position:fixed;right:14px;bottom:82px;z-index:9998;display:flex;gap:8px;font-family:inherit}' +
      '.rp-btn{appearance:none;border:1px solid rgba(194,169,127,.5);background:#15120f;color:#e8dcc6;border-radius:14px;padding:8px 13px;font-size:12.5px;line-height:1.25;cursor:pointer;text-align:center}' +
      '.rp-btn:active{transform:translateY(1px)}' +
      '.rp-btn .rp-ar{display:block;font-size:11.5px;color:#c2a97f;margin-top:2px}' +
      '.rp-panel{position:fixed;right:14px;bottom:138px;z-index:9998;width:min(320px,calc(100vw - 28px));background:#141110;border:1px solid rgba(194,169,127,.35);border-radius:14px;padding:14px;color:#efe6d6;font-size:13px;box-shadow:0 18px 40px rgba(0,0,0,.55)}' +
      '.rp-panel[hidden]{display:none}' +
      '.rp-panel .rp-h{font-size:14px;font-weight:600}' +
      '.rp-panel .rp-h .rp-ar{display:block;font-size:12.5px;font-weight:400;color:#b8a488;margin-top:2px}' +
      '.rp-panel label{display:block;margin:10px 0 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#a4917a}' +
      '.rp-panel label .rp-ar{display:block;letter-spacing:0;text-transform:none;font-size:12px;margin-top:1px}' +
      '.rp-panel input,.rp-panel textarea{width:100%;box-sizing:border-box;background:#0d0b0a;border:1px solid rgba(255,255,255,.12);border-radius:8px;color:#efe6d6;padding:8px;font-family:inherit;font-size:13px}' +
      '.rp-panel .rp-row{display:flex;gap:8px;margin-top:12px}' +
      '.rp-panel .rp-send{flex:1;background:#c2a97f;border:0;border-radius:8px;color:#1a1410;font-weight:600;padding:9px;cursor:pointer;line-height:1.25}' +
      '.rp-panel .rp-send .rp-ar{display:block;font-weight:400;font-size:11.5px}' +
      '.rp-panel .rp-cancel{background:none;border:1px solid rgba(255,255,255,.16);border-radius:8px;color:#d6cbb8;padding:9px 12px;cursor:pointer;line-height:1.25}' +
      '.rp-panel .rp-cancel .rp-ar{display:block;font-size:11.5px}' +
      '.rp-note{margin-top:8px;font-size:12px;color:#a4917a;min-height:14px}';
    document.head.appendChild(css);

    var bar = document.createElement('div');
    bar.className = 'rp-bar';
    var bDone = document.createElement('button');
    bDone.className = 'rp-btn';
    bDone.type = 'button';
    bDone.innerHTML = 'Session done<span class="rp-ar" dir="rtl" lang="ar">خلصت السيشن</span>';
    var bChk = document.createElement('button');
    bChk.className = 'rp-btn';
    bChk.type = 'button';
    bChk.innerHTML = 'Check-in<span class="rp-ar" dir="rtl" lang="ar">متابعة</span>';
    bar.appendChild(bDone);
    bar.appendChild(bChk);

    var panel = document.createElement('div');
    panel.className = 'rp-panel';
    panel.hidden = true;
    panel.innerHTML =
      '<div class="rp-h">Check-in for your coach<span class="rp-ar" dir="rtl" lang="ar">متابعة للكوتش</span></div>' +
      '<label for="rp-w">Weight (kg)<span class="rp-ar" dir="rtl" lang="ar">الوزن (كجم)</span></label>' +
      '<input id="rp-w" inputmode="decimal" placeholder="80">' +
      '<label for="rp-n">Anything to tell him<span class="rp-ar" dir="rtl" lang="ar">أي حاجة تحب تقولها</span></label>' +
      '<textarea id="rp-n" rows="2" placeholder="Sleep, food, how you feel"></textarea>' +
      '<div class="rp-row"><button type="button" class="rp-send" id="rp-send">Send<span class="rp-ar" dir="rtl" lang="ar">ابعت</span></button>' +
      '<button type="button" class="rp-cancel" id="rp-cancel">Cancel<span class="rp-ar" dir="rtl" lang="ar">إلغاء</span></button></div>' +
      '<div class="rp-note" id="rp-note"></div>';

    document.body.appendChild(bar);
    document.body.appendChild(panel);

    bDone.addEventListener('click', function () {
      reportDone(0, '', '');
      bDone.innerHTML = 'Saved<span class="rp-ar" dir="rtl" lang="ar">اتسجلت</span>';
      setTimeout(function () { bDone.innerHTML = 'Session done<span class="rp-ar" dir="rtl" lang="ar">خلصت السيشن</span>'; }, 2200);
    });
    bChk.addEventListener('click', function () { panel.hidden = !panel.hidden; });
    panel.querySelector('#rp-cancel').addEventListener('click', function () { panel.hidden = true; });
    panel.querySelector('#rp-send').addEventListener('click', function () {
      var w = (panel.querySelector('#rp-w').value || '').trim();
      var n = (panel.querySelector('#rp-n').value || '').trim();
      var note = panel.querySelector('#rp-note');
      if (!w && !n) { note.textContent = 'Add a weight or a line first. اكتب الوزن أو سطر الأول.'; return; }
      send({ kind: 'checkin', date: dayKey(), weight: w, note: n });
      note.textContent = 'Sent to your coach. وصلت للكوتش.';
      panel.querySelector('#rp-w').value = '';
      panel.querySelector('#rp-n').value = '';
      setTimeout(function () { panel.hidden = true; note.textContent = ''; }, 1600);
    });
  }

  function boot() {
    pingOpen();
    scanTracker();
    setInterval(scanTracker, 4000);
    /* Pressing Finish session is the moment worth reporting; don't wait for the poll. */
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== document) {
        if (t.id === 'finish') { setTimeout(scanTracker, 250); return; }
        t = t.parentNode;
      }
    }, true);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) scanTracker(); });
    ui();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
