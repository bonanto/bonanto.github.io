(function () {
  var C = window.BQ_CONFIG || {}, K = 'bq_thread', MAIL = 'bonanto18@protonmail.com';
  var box = document.getElementById('thr'), lay = document.getElementById('lay');
  if (!C.contactEndpoint || !box || !lay) return;
  var wrap = box.closest('.wrap'), cur = null, timer = null, last = '', ui = {}, shown = [], stick = true;

  var css = document.createElement('style');
  css.textContent = [
    '#lay.has{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:16px;align-items:start}',
    '.chat[hidden]{display:none}',
    '.chat{display:flex;flex-direction:column;height:min(660px,86vh);height:min(660px,86svh);padding:0;overflow:hidden;position:sticky;top:calc(env(safe-area-inset-top,0px) + 84px)}',
    '.chat .ph{padding:16px 18px 10px;display:flex;justify-content:space-between;gap:10px;align-items:flex-start}',
    '.chat .ph b{display:block;font:600 17px Fraunces,Georgia,serif}.chat .ph span{color:var(--muted);font-size:13px}',
    '.chat .rfr{display:flex;align-items:center;gap:8px;padding:0 18px 8px;font-size:12.5px;color:var(--muted)}',
    '.chat .rfr b{font-weight:600;letter-spacing:.04em;color:var(--text);word-break:break-all}',
    '.chat .rfr button{margin-left:auto;flex:none;border:1px solid var(--line);background:none;color:var(--text);border-radius:8px;padding:2px 10px;font:inherit;font-size:12px;cursor:pointer}',
    '.chat .meter{height:5px;background:var(--line);margin:0 18px 6px;border-radius:9px;overflow:hidden}',
    '.chat .meter i{display:block;height:100%;background:var(--accent)}.chat .meter.hot i{background:var(--clay)}',
    '.chat .list{flex:1;overflow:auto;padding:10px 18px;overscroll-behavior:contain}',
    '.chat .cm{display:flex;flex-direction:column;max-width:84%;width:fit-content;min-width:92px;padding:8px 12px 5px;border-radius:16px;margin:0 0 9px;font-size:15px;line-height:1.5}',
    '.chat .ctx{white-space:pre-wrap;word-break:break-word}',
    '.chat .cmeta{font-size:11px;line-height:1.2;margin-top:3px;opacity:.72;white-space:nowrap}',
    '.chat .cme{margin-left:auto;background:var(--accent);color:var(--accent-ink);border-bottom-right-radius:4px}',
    '.chat .cme .cmeta{align-self:flex-end;text-align:right}',
    '.chat .cthem{background:var(--glass-strong);border:1px solid var(--line);border-bottom-left-radius:4px}',
    '.chat .cthem .cmeta{align-self:flex-start}',
    '.chat .nt{margin:0 12px 8px;padding:8px 12px;font-size:13.5px}',
    '.chat .cmp{border-top:1px solid var(--line);padding:10px 12px;display:flex;gap:8px;align-items:flex-end}',
    '.chat .cmp textarea{min-height:44px;max-height:120px;resize:none;padding:10px 12px}',
    '.chat .stop{border-top:1px solid var(--line);padding:12px 16px;text-align:center;color:var(--muted);font-size:14px}',
    '.chat .acts{border-top:1px solid var(--line);padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.chat .acts .btn{width:100%;text-align:center;padding:10px 8px;font-size:14px}',
    '.chat .fine{color:var(--muted);font-size:12px;line-height:1.45;padding:0 14px 12px;margin:0}',
    '@media(max-width:900px){#lay.has{grid-template-columns:1fr}.chat{position:static;height:min(640px,82vh);height:min(640px,82svh)}}'
  ].join('');
  document.head.appendChild(css);

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function read() { try { var v = JSON.parse(localStorage.getItem(K) || 'null'); return v && v.id && v.key ? v : null; } catch (e) { return null; } }
  function write(v) { try { if (v) localStorage.setItem(K, JSON.stringify(v)); else localStorage.removeItem(K); } catch (e) {} }
  function put(e, t) { if (e.textContent !== t) e.textContent = t; }
  function stamp(sec) {
    var d = new Date(sec * 1000), t = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === new Date().toDateString() ? t : d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + t;
  }
  function bubble(m) {
    var me = m.dir === 'in', d = el('div', 'cm ' + (me ? 'cme' : 'cthem'));
    d.appendChild(el('div', 'ctx', m.text));
    d.appendChild(el('div', 'cmeta', (me ? '' : 'Bonanto · ') + (m.via === 'tg' ? 'via Telegram · ' : '') + stamp(m.at)));
    return d;
  }
  function note(c, t) { ui.nt.className = 'note nt ' + c; ui.nt.textContent = t; ui.nt.hidden = !t; }

  function call(method, body, suffix) {
    var h = { 'Authorization': 'Bearer ' + cur.id + '.' + cur.key };
    if (body) h['Content-Type'] = 'application/json';
    return fetch(C.contactEndpoint + '/api/thread' + (suffix || ''), { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); });
  }

  function render(j) {
    var sig = JSON.stringify(j);
    if (sig === last) return;
    last = sig;
    var keys = j.messages.map(function (m) { return m.at + m.dir + m.text; });
    var same = keys.length >= shown.length && shown.every(function (k, i) { return k === keys[i]; });
    if (!same) { ui.list.textContent = ''; shown = []; }
    for (var i = shown.length; i < j.messages.length; i++) ui.list.appendChild(bubble(j.messages[i]));
    shown = keys;
    if (stick) ui.list.scrollTop = ui.list.scrollHeight;
    var live = j.status === 'open' && j.mode === 'log', full = j.used >= j.limit;
    ui.cmp.hidden = !(live && !full);
    ui.stop.hidden = live && !full;
    put(ui.rfv, j.ref || ''); ui.rfr.hidden = !j.ref;
    ui.mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('[' + (j.ref || cur.id) + '] Support');
    put(ui.stop, j.status !== 'open' ? 'This ticket is closed. Send a new message from the form' + (j.ref ? ' and mention reference ' + j.ref : '') + '.' : j.mode !== 'log' ? 'This conversation continues on Telegram.' : 'You have used all ' + j.limit + ' messages. Please continue on Telegram or by email.');
    put(ui.stat, j.status !== 'open' ? 'Closed' : j.mode !== 'log' ? 'Telegram only' : 'Open');
    put(ui.count, j.used + ' of ' + j.limit + ' messages');
    ui.fill.style.width = Math.min(100, j.used / j.limit * 100) + '%';
    ui.meter.className = 'meter' + (j.used >= j.limit * 0.8 ? ' hot' : '');
    put(ui.tg, j.linked ? 'Open Telegram chat' : 'Continue on Telegram');
    ui.tg.hidden = !j.tg;
  }

  function load(fresh) {
    if (!cur) return;
    call('GET').then(function (j) {
      if (j.ok) { render(j); if (fresh) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      else if (j.error === 'Conversation not found.') forget();
    }).catch(function () {});
  }

  function forget() {
    write(null); clearInterval(timer); cur = null; last = '';
    box.hidden = true; box.textContent = ''; lay.classList.remove('has'); wrap.style.maxWidth = '';
  }

  function build() {
    box.textContent = '';
    var ph = el('div', 'ph'), l = el('div');
    ui.stat = el('span', '', 'Open'); ui.count = el('span', '');
    l.appendChild(el('b', '', 'Your conversation')); l.appendChild(ui.stat);
    ph.appendChild(l); ph.appendChild(ui.count);
    ui.rfr = el('div', 'rfr'); ui.rfr.hidden = true;
    ui.rfv = el('b', ''); ui.rfb = el('button', '', 'Copy'); ui.rfb.type = 'button';
    ui.rfr.appendChild(el('span', '', 'Ticket')); ui.rfr.appendChild(ui.rfv); ui.rfr.appendChild(ui.rfb);
    ui.rfb.onclick = function () { navigator.clipboard.writeText(ui.rfv.textContent).then(function () { put(ui.rfb, 'Copied'); setTimeout(function () { put(ui.rfb, 'Copy'); }, 1500); }).catch(function () {}); };
    ui.meter = el('div', 'meter'); ui.fill = el('i'); ui.meter.appendChild(ui.fill);
    ui.list = el('div', 'list'); ui.list.setAttribute('role', 'log');
    shown = []; stick = true;
    ui.list.onscroll = function () { stick = ui.list.scrollHeight - ui.list.scrollTop - ui.list.clientHeight < 40; };
    if (ui.ro) ui.ro.disconnect();
    if (window.ResizeObserver) { ui.ro = new ResizeObserver(function () { if (stick) ui.list.scrollTop = ui.list.scrollHeight; }); ui.ro.observe(ui.list); }
    ui.nt = el('div', 'note nt'); ui.nt.hidden = true;
    ui.cmp = el('div', 'cmp'); ui.ta = el('textarea'); ui.ta.rows = 1; ui.ta.maxLength = 2000; ui.ta.placeholder = 'Write a message'; ui.ta.setAttribute('aria-label', 'Your message');
    ui.send = el('button', 'btn primary', 'Send'); ui.send.type = 'button';
    ui.cmp.appendChild(ui.ta); ui.cmp.appendChild(ui.send);
    ui.stop = el('div', 'stop'); ui.stop.hidden = true;
    var acts = el('div', 'acts');
    ui.tg = el('button', 'btn sm primary', 'Continue on Telegram'); ui.tg.type = 'button';
    var mail = ui.mail = el('a', 'btn sm', 'Email me'); mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Support ' + cur.id);
    ui.copy = el('button', 'btn sm', 'Copy private link'); ui.copy.type = 'button';
    ui.fg = el('button', 'btn sm', 'Forget'); ui.fg.type = 'button';
    [ui.tg, mail, ui.copy, ui.fg].forEach(function (b) { acts.appendChild(b); });
    var fine = el('p', 'fine', 'The private link opens this conversation on any device, so keep it private. Messages on this site are removed 30 days after the last message; Telegram keeps its own copy. Keep your ticket number to find this conversation again. Sending the form again starts a new conversation.');
    [ph, ui.rfr, ui.meter, ui.list, ui.nt, ui.cmp, ui.stop, acts, fine].forEach(function (x) { box.appendChild(x); });

    function send() {
      var t = ui.ta.value.trim();
      if (!t) return;
      ui.send.disabled = true;
      call('POST', { text: t }).then(function (j) {
        if (j.ok) { ui.ta.value = ''; note('', ''); }
        else note('err', j.error || 'Could not send.');
        last = ''; load();
      }).catch(function () { note('err', 'Could not send.'); }).then(function () { ui.send.disabled = false; });
    }
    ui.send.onclick = send;
    ui.ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
    ui.tg.onclick = function () {
      var w = window.open('', '_blank');
      ui.tg.disabled = true;
      call('POST', {}, '/tg').then(function (j) {
        if (j.ok && j.link) { if (w) w.location.href = j.link; else location.href = j.link; }
        else { if (w) w.close(); note('err', j.error || 'Could not open Telegram.'); }
      }).catch(function () { if (w) w.close(); note('err', 'Could not open Telegram.'); }).then(function () { ui.tg.disabled = false; });
    };
    ui.copy.onclick = function () {
      navigator.clipboard.writeText(location.origin + location.pathname + '#t=' + cur.id + '.' + cur.key)
        .then(function () { note('ok', 'Link copied. Anyone who has it can read this conversation.'); })
        .catch(function () { note('err', 'Could not copy.'); });
    };
    ui.fg.onclick = forget;
  }

  function start(v, fresh) {
    clearInterval(timer);
    cur = v; last = '';
    build(); box.hidden = false; lay.classList.add('has'); wrap.style.maxWidth = '1080px';
    load(fresh);
    timer = setInterval(function () { if (!document.hidden) load(); }, 20000);
  }

  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });

  var m = /^#t=([A-Za-z0-9_-]{6,40})\.([A-Za-z0-9_-]{10,80})$/.exec(location.hash);
  if (m) { write({ id: m[1], key: m[2] }); history.replaceState(null, '', location.pathname + location.search); }
  var v = read();
  if (v) start(v, false);
  window.BQT = { save: function (id, key) { var n = { id: id, key: key }; write(n); start(n, true); } };
  var rg = document.getElementById('rgo');
  if (rg) {
    var rr = document.getElementById('rref'), re = document.getElementById('rem'), rs = document.getElementById('rst');
    var rnote = function (c, t) { rs.className = 'note ' + c; rs.textContent = t; rs.hidden = !t; };
    rg.onclick = function () {
      rnote('', ''); rg.disabled = true;
      fetch(C.contactEndpoint + '/api/thread/resume', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: rr.value, email: re.value }) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (j) {
          if (j.ok && j.expired) rnote('', 'The site log for ticket ' + j.ref + ' has expired. Please send a new message from the form and mention this reference.');
          else if (j.ok && j.thread) { rr.value = ''; re.value = ''; rnote('ok', 'Ticket found. Your conversation is open next to the form.'); window.BQT.save(j.thread, j.key); }
          else rnote('err', j.error || 'Could not find that ticket.');
        }).catch(function () { rnote('err', 'Could not reach the server.'); }).then(function () { rg.disabled = false; });
    };
  }
})();