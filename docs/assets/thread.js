(function () {
  var C = window.BQ_CONFIG || {}, K = 'bq_thread', box = document.getElementById('thr');
  if (!C.contactEndpoint || !box) return;
  var cur = null, timer = null, last = '', ui = {};

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function read() { try { var v = JSON.parse(localStorage.getItem(K) || 'null'); return v && v.id && v.key ? v : null; } catch (e) { return null; } }
  function write(v) { try { if (v) localStorage.setItem(K, JSON.stringify(v)); else localStorage.removeItem(K); } catch (e) {} }
  function note(c, t) { ui.st.className = 'note ' + c; ui.st.textContent = t; ui.st.hidden = !t; }

  function call(method, body) {
    var h = { 'Authorization': 'Bearer ' + cur.id + '.' + cur.key };
    if (body) h['Content-Type'] = 'application/json';
    return fetch(C.contactEndpoint + '/api/thread', { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); });
  }

  function render(j) {
    var sig = JSON.stringify([j.status, j.mode, j.messages]);
    if (sig === last) return;
    last = sig;
    ui.list.textContent = '';
    j.messages.forEach(function (m) {
      var d = el('div'), h = el('small', '', (m.dir === 'out' ? 'Bonanto' : 'You') + ' · ' + new Date(m.at * 1000).toLocaleString()), b = el('div', '', m.text);
      d.style.cssText = 'padding:10px 12px;margin:0 0 8px;border-radius:8px;background:color-mix(in srgb,currentColor ' + (m.dir === 'out' ? '10' : '4') + '%,transparent)';
      b.style.cssText = 'white-space:pre-wrap;word-break:break-word;margin-top:4px';
      d.appendChild(h); d.appendChild(b); ui.list.appendChild(d);
    });
    ui.list.scrollTop = ui.list.scrollHeight;
    var live = j.status === 'open' && j.mode === 'log';
    ui.compose.hidden = !live;
    if (j.status !== 'open') note('', 'This conversation is closed. Send a new message below to start another.');
    else if (j.mode !== 'log') note('', 'This conversation continues on Telegram.');
    else note('', '');
  }

  function load() {
    if (!cur) return;
    call('GET').then(function (j) {
      if (j.ok) render(j);
      else if (j.error === 'Conversation not found.') { ui.compose.hidden = true; note('err', 'This conversation is no longer available.'); }
    }).catch(function () {});
  }

  function build() {
    box.textContent = '';
    box.appendChild(el('h2', '', 'Your conversation'));
    box.appendChild(el('p', 'sub', 'My replies appear here. Keep the private link to come back from any device.'));
    ui.list = el('div'); ui.list.style.cssText = 'max-height:360px;overflow:auto;margin-bottom:12px';
    ui.compose = el('div', 'fld'); ui.ta = el('textarea'); ui.ta.maxLength = 2000; ui.ta.rows = 3; ui.ta.setAttribute('aria-label', 'Your reply');
    ui.send = el('button', 'btn primary', 'Send reply'); ui.send.type = 'button';
    ui.compose.appendChild(ui.ta); ui.compose.appendChild(ui.send);
    ui.st = el('div', 'note'); ui.st.hidden = true;
    var row = el('p'); row.style.marginTop = '12px';
    ui.copy = el('button', 'btn sm', 'Copy private link'); ui.copy.type = 'button';
    ui.forget = el('button', 'btn sm', 'Forget on this device'); ui.forget.type = 'button';
    ui.forget.style.marginLeft = '8px';
    row.appendChild(ui.copy); row.appendChild(ui.forget);
    [ui.list, ui.compose, ui.st, row].forEach(function (x) { box.appendChild(x); });

    ui.send.onclick = function () {
      var t = ui.ta.value.trim();
      if (!t) return;
      ui.send.disabled = true;
      call('POST', { text: t }).then(function (j) {
        if (j.ok) { ui.ta.value = ''; note('', ''); last = ''; load(); }
        else note('err', j.error || 'Could not send.');
      }).catch(function () { note('err', 'Could not send.'); }).then(function () { ui.send.disabled = false; });
    };
    ui.copy.onclick = function () {
      var u = location.origin + location.pathname + '#t=' + cur.id + '.' + cur.key;
      navigator.clipboard.writeText(u).then(function () { note('ok', 'Link copied. Anyone who has it can read this conversation, so keep it private.'); }).catch(function () { note('err', 'Could not copy.'); });
    };
    ui.forget.onclick = function () {
      write(null); clearInterval(timer); cur = null; last = ''; box.hidden = true; box.textContent = '';
    };
  }

  function start(v) {
    clearInterval(timer);
    cur = v; last = '';
    build(); box.hidden = false; load();
    timer = setInterval(function () { if (!document.hidden) load(); }, 20000);
  }

  var m = /^#t=([A-Za-z0-9_-]{6,40})\.([A-Za-z0-9_-]{10,80})$/.exec(location.hash);
  if (m) { write({ id: m[1], key: m[2] }); history.replaceState(null, '', location.pathname + location.search); }
  var v = read();
  if (v) start(v);
  window.BQT = { save: function (id, key) { var n = { id: id, key: key }; write(n); start(n); } };
})();