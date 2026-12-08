'use strict';
(function () {
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const uniq = (a) => a.filter((v, i) => a.indexOf(v) === i);
  const rndSeed = () => Math.floor(Math.random() * 900000) + 100000;
  const shuf = (arr) => makeRng(Math.floor(Math.random() * 2147483647)).shuffle(arr);

  /* ---------- Speicher (localStorage, mit Rückfall auf Arbeitsspeicher) ---------- */
  const mem = {};
  const store = {
    get(k, d) { try { const v = window.localStorage.getItem(k); return v ? JSON.parse(v) : (k in mem ? mem[k] : d); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher weiter */ } }
  };

  const TABS = [['lern', 'Lernhilfe'], ['kk', 'Karteikarten'], ['qz', 'Quiz'], ['tr', 'Rechentrainer'], ['pt', 'Probetest']];
  // Jede Fachseite sagt über <body data-fach="…">, welches Fach sie zeigt.
  // Die Übersicht kann Reiter (?tab=), Abschnitt (?abschnitt=) und Thema (?thema=) vorgeben.
  const params = new URLSearchParams(window.location.search);
  const state = {
    fach: document.body.dataset.fach,
    tab: TABS.some(([k]) => k === params.get('tab') && (k !== 'tr' || Object.keys(FACH[document.body.dataset.fach].gens).length)) ? params.get('tab') : 'lern'
  };
  const S = { [state.fach]: {} };

  /* ---------- Abschaltbare Themen ---------- */
  // Themen aus OPTIONAL (steht in der Fach-Datei) sind per Haken schaltbar (Standard: aus).
  // Ein ausgeschaltetes Thema fehlt in Karteikarten, Quiz, Trainer und Probetest; die Lernhilfe bleibt vollständig.
  const topicsOn = store.get('themen-an', {});
  const topicOff = (f, t) => (OPTIONAL[f] || []).indexOf(t) >= 0 && (topicsOn[f] || []).indexOf(t) < 0;
  const isOn = (f) => (x) => !topicOff(f, x.t);                       // für Karten, MC- und Freitextfragen
  const gensOn = (f) => Object.keys(FACH[f].gens).filter((k) => !topicOff(f, FACH[f].gens[k].topic));
  function setTopic(f, t, on) {
    const list = (topicsOn[f] || []).filter((x) => x !== t); if (on) list.push(t);
    topicsOn[f] = list; store.set('themen-an', topicsOn);
    const s = S[f];
    if (s.kk) { if (topicOff(f, s.kk.topic)) s.kk.topic = 'Alle'; s.kk.queue = null; }      // Karten neu mischen
    if (s.qz && s.qz.phase === 'setup' && topicOff(f, s.qz.topic)) s.qz.topic = 'Alle';
    if (s.tr) { if (s.tr.key !== 'mix' && topicOff(f, FACH[f].gens[s.tr.key].topic)) s.tr.key = 'mix'; if (!s.tr.checked && s.tr.task && topicOff(f, s.tr.task.topic)) s.tr.task = null; }
  }
  const view = () => $('#view');

  /* ---------- Rahmen ---------- */
  function drawFrame() {
    $('#tabs').innerHTML = TABS.filter(([k]) => k !== 'tr' || Object.keys(FACH[state.fach].gens).length).map(([k, n]) => `<button class="${state.tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${k === 'tr' && state.fach === 'sud' ? 'Code-Trainer' : k === 'tr' && state.fach === 'deu' ? 'Übungstrainer' : n}</button>`).join('');
    const opt = state.tab === 'lern' ? [] : (OPTIONAL[state.fach] || []);
    $('#topicbar').innerHTML = opt.length ? '<span>Themen einbeziehen:</span>' + opt.map((t) =>
      `<label class="inl"><input type="checkbox" data-topic="${esc(t)}" ${topicOff(state.fach, t) ? '' : 'checked'}> ${esc(t)}</label>`).join('') : '';
  }
  function render() {
    drawFrame();
    const v = view();
    ({ lern: viewLern, kk: viewKK, qz: viewQZ, tr: viewTR, pt: viewPT })[state.tab](v);
    if (state.tab === 'lern') { if (state.fach === 'evp') initBitplay(); else if (state.fach === 'wub') initNettoCalc(); else if (state.fach === 'sud') initSudPlay(); }
    if (state.tab === 'tr') { const i = $('#tin'); if (i && !S[state.fach].tr.checked) i.focus(); }
  }

  /* ---------- Lernhilfe ---------- */
  function viewLern(v) {
    const ziel = params.get('abschnitt');
    v.innerHTML = D.lern[state.fach].map((s) => {
      const offen = ziel ? s.id === ziel : s.open;
      return `<details class="sec" id="abschnitt-${s.id}" ${offen ? 'open' : ''}><summary>${s.title}</summary><div class="body">${s.html}</div></details>`;
    }).join('');
  }
  function initBitplay() {
    const el = $('#bitplay'); if (!el) return;
    let bits = [0, 1, 0, 0, 1, 1, 0, 1];
    function draw() {
      const s = bits.join(''), u = parseInt(s, 2), sg = u >= 128 ? u - 256 : u;
      el.innerHTML = `<div class="bits">${bits.map((b, i) => `<button class="bit ${b ? 'on' : ''}" data-i="${i}" aria-label="Bit ${i + 1}, Wert ${b}"><span class="bw">${i === 0 ? '−128' : (1 << (7 - i))}</span><span class="bv">${b}</span></button>`).join('')}</div>
      <div class="bpout"><div><span>Dual</span><b>${grp(s)}</b></div><div><span>ohne Vorzeichen</span><b>${u}</b></div><div><span>Zweierkomplement</span><b>${sg}</b></div><div><span>Hex</span><b>${hexs(u, 2)}</b></div></div>
      <div class="row"><button class="btn small" data-act="bneg">Negieren (invertieren + 1)</button><button class="btn small ghost" data-act="bzero">Alle auf 0</button></div>`;
    }
    el.onclick = (e) => {
      const b = e.target.closest('[data-i]');
      if (b) { bits[+b.dataset.i] ^= 1; draw(); return; }
      const a = e.target.closest('[data-act]');
      if (a && a.dataset.act === 'bzero') { bits = [0, 0, 0, 0, 0, 0, 0, 0]; draw(); }
      if (a && a.dataset.act === 'bneg') { const u = (256 - parseInt(bits.join(''), 2)) & 255; bits = u.toString(2).padStart(8, '0').split('').map(Number); draw(); }
    };
    draw();
  }
  function initSudPlay() {
    const ip = $('#intplay');
    if (ip) {
      ip.innerHTML = `<div class="grid"><label>Zahl a (ganze Zahl)<input type="number" id="ip-a" value="10" min="-999" max="999" step="1"></label>
        <label>Zahl b (ganze Zahl)<input type="number" id="ip-b" value="3" min="-999" max="999" step="1"></label></div><div id="ip-out"></div>`;
      const num = (id) => Math.max(-999, Math.min(999, Math.trunc(parseFloat($(id).value))));
      const ds = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
      const calc = () => {
        const a = num('#ip-a'), b = num('#ip-b'), out = $('#ip-out');
        if (isNaN(a) || isNaN(b)) { out.innerHTML = '<p class="muted">Bitte zwei ganze Zahlen eingeben.</p>'; return; }
        const zero = b === 0, exc = '<b>ArithmeticException</b>: / by zero';
        const dv = zero ? (a === 0 ? 'NaN' : a > 0 ? 'Infinity' : '-Infinity') : ds(a / b);
        const rows = [
          ['int a = ' + a + ', b = ' + b + ';', 'Ausgangswerte'],
          ['a / b', zero ? exc : String(Math.trunc(a / b)), 'int / int: Nachkommastellen entfallen'],
          ['a % b', zero ? exc : String(a % b), 'Rest der Ganzzahldivision'],
          ['double c = a / b;', zero ? exc : ds(Math.trunc(a / b)), 'erst int-Division, dann Umwandlung'],
          ['(double) a / b', dv, 'Cast nur auf a, dann Kommazahl-Division'],
          ['(double) (a / b)', zero ? exc : ds(Math.trunc(a / b)), 'Klammer zuerst: int-Division, Cast zu spät']
        ];
        out.innerHTML = '<div class="scroll"><table class="tbl"><thead><tr><th>Java</th><th>Ergebnis</th><th>Warum</th></tr></thead><tbody>' +
          rows.map((r) => '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + (r[2] ? r[1] : '') + '</td><td>' + esc(r[2] || r[1]) + '</td></tr>').join('') + '</tbody></table></div>';
      };
      ip.oninput = calc; calc();
    }
    const ap = $('#arrplay');
    if (ap) {
      const arr = [4, 8, 15, 16, 23, 42];
      let idx = 2;
      const draw = () => {
        const ok = idx >= 0 && idx < arr.length;
        ap.innerHTML = `<p class="muted">Das Array: <code>int[] a = {4, 8, 15, 16, 23, 42};</code> Klicke ein Feld an oder gib einen Index ein.</p>
          <div class="bits">${arr.map((v, i) => `<button class="bit arrcell ${ok && i === idx ? 'on' : ''}" data-ai="${i}" aria-label="Index ${i}, Wert ${v}"><span class="bw">Index ${i}</span><span class="bv">${v}</span></button>`).join('')}</div>
          <div class="row" style="margin-top:0"><label class="inl">Index <input type="number" id="ap-i" value="${idx}" min="-9" max="20" step="1" style="width:90px"></label></div>
          <div class="fb ${ok ? 'ok' : 'no'}"><code>a[${idx}]</code> ergibt ${ok ? '<b>' + arr[idx] + '</b>' : '<b>ArrayIndexOutOfBoundsException</b>: Index ' + idx + ' out of bounds for length ' + arr.length}.
          <br><span class="muted"><code>a.length</code> ist ${arr.length}, der höchste gültige Index ist ${arr.length - 1}.</span></div>`;
      };
      ap.onclick = (e) => { const b = e.target.closest('[data-ai]'); if (b) { idx = +b.dataset.ai; draw(); } };
      ap.onchange = (e) => { if (e.target.id === 'ap-i') { const v = Math.trunc(parseFloat(e.target.value)); if (!isNaN(v)) { idx = v; draw(); const i2 = $('#ap-i'); if (i2) i2.focus(); } } };
      draw();
    }
    const sp = $('#sortplay');
    if (sp) {
      const SP = sp._st || (sp._st = { alg: 'bubble', start: SORT_START.slice(), steps: [], k: 0 });
      const NAMES = { bubble: 'Bubblesort (zweifach optimiert)', selection: 'Selectionsort', insertion: 'Insertionsort', quick: 'Quicksort' };
      const build = () => {
        const a = SP.start.slice(), n = a.length, st = [], fest = {};
        const push = (m, msg) => st.push({ a: a.slice(), mark: Object.assign({}, fest, m || {}), msg });
        push({}, 'Startzustand. Klicke auf „Nächster Schritt“.');
        if (SP.alg === 'bubble') {
          let getauscht = true;
          for (let j = 1; j < n && getauscht; j++) {
            getauscht = false;
            for (let i = 1; i <= n - j; i++) {
              const big = a[i - 1] > a[i];
              push({ [i - 1]: 'cmp', [i]: 'cmp' }, `Durchlauf j = ${j}, i = ${i}: arr[${i - 1}] = ${a[i - 1]} ${big ? '&gt;' : '≤'} arr[${i}] = ${a[i]} → ${big ? 'tauschen' : 'nicht tauschen'}`);
              if (big) { swapA(a, i - 1, i); getauscht = true; push({ [i - 1]: 'sw', [i]: 'sw' }, `getauscht (über temp)`); }
            }
            fest[n - j] = 'done';
            push({}, getauscht ? `Ende Durchlauf ${j}: ${a[n - j]} steht an seinem endgültigen Platz. Nächster Durchlauf nur bis i = ${n - j - 1}.` : `Durchlauf ${j} ohne Tausch → Abbruch, das Array ist sortiert.`);
          }
        } else if (SP.alg === 'selection') {
          for (let i = 0; i < n - 1; i++) {
            let minPos = i;
            push({ [i]: 'piv' }, `Durchlauf ${i + 1}: Einfügeposition i = ${i}, minPos = ${i} (Wert ${a[i]})`);
            for (let j = i + 1; j < n; j++) {
              const kl = a[j] < a[minPos];
              push({ [i]: 'piv', [minPos]: 'tmp', [j]: 'cmp' }, `j = ${j}: ${a[j]} ${kl ? '&lt;' : '≥'} ${a[minPos]} (aktuelles Minimum) → ${kl ? 'minPos = ' + j : 'minPos bleibt ' + minPos}`);
              if (kl) minPos = j;
            }
            push({ [i]: 'sw', [minPos]: 'sw' }, i === minPos ? `Minimum ${a[i]} steht schon an Index ${i} (Tausch mit sich selbst).` : `tausche arr[${i}] = ${a[i]} mit dem Minimum arr[${minPos}] = ${a[minPos]}`);
            swapA(a, i, minPos); fest[i] = 'done';
            push({}, `Ende Durchlauf ${i + 1}: ${a[i]} steht fest.`);
          }
        } else if (SP.alg === 'insertion') {
          for (let i = 1; i < n; i++) {
            const temp = a[i]; let j = i;
            push({ [i]: 'tmp' }, `Durchlauf ${i}: temp = arr[${i}] = ${temp}`);
            while (j !== 0 && temp < a[j - 1]) {
              push({ [j - 1]: 'cmp', [j]: 'tmp' }, `j = ${j}: temp = ${temp} &lt; arr[${j - 1}] = ${a[j - 1]} → ${a[j - 1]} nach rechts schieben`);
              a[j] = a[j - 1]; j--;
              push({ [j + 1]: 'sw', [j]: 'tmp' }, `arr[${j + 1}] = ${a[j + 1]}, j = ${j} (die ${a[j + 1]} steht kurz doppelt, temp ist gemerkt)`);
            }
            push({ [j]: 'tmp' }, j === 0 ? `j = 0 → Anfang erreicht` : `j = ${j}: temp = ${temp} ≥ arr[${j - 1}] = ${a[j - 1]} → Einfügeposition gefunden`);
            a[j] = temp;
            push({ [j]: 'sw' }, `arr[${j}] = temp = ${temp}. Index 0 bis ${i} ist jetzt sortiert.`);
          }
        } else {
          const qs = (l, r, tiefe) => {
            if (l < r) {
              const pivot = a[r]; let i = l, j = r - 1;
              push({ [r]: 'piv' }, `quickSort(feld, ${l}, ${r}), Tiefe ${tiefe}: pivot = feld[${r}] = ${pivot}, i = ${l}, j = ${r - 1}`);
              while (i <= j) {
                while (i <= j && a[i] <= pivot) i++;
                while (j >= i && a[j] > pivot) j--;
                if (i < j) {
                  push({ [r]: 'piv', [i]: 'cmp', [j]: 'cmp' }, `i stoppt bei ${i} (${a[i]} &gt; ${pivot}), j stoppt bei ${j} (${a[j]} ≤ ${pivot}) → tauschen`);
                  swapA(a, i, j); push({ [r]: 'piv', [i]: 'sw', [j]: 'sw' }, 'getauscht, weitersuchen');
                }
              }
              push({ [r]: 'piv', [i]: 'cmp' }, `i = ${i} &gt; j = ${j}: Durchlauf beendet, Pivot ${pivot} mit feld[${i}] = ${a[i]} tauschen`);
              swapA(a, i, r); fest[i] = 'done';
              push({}, `${pivot} steht an Index ${i} endgültig. Links davon alles kleiner, rechts alles größer.`);
              qs(l, i - 1, tiefe + 1); qs(i + 1, r, tiefe + 1);
            } else if (l === r) { fest[l] = 'done'; push({}, `Teilfolge nur aus Index ${l} (${a[l]}): weniger als 2 Elemente, schon sortiert.`); }
          };
          qs(0, n - 1, 1);
        }
        for (let i = 0; i < n; i++) fest[i] = 'done';
        push({}, `Fertig: ${a.join(', ')} · ${st.length} Schritte`);
        SP.steps = st; SP.k = 0;
      };
      const draw = () => {
        const s = SP.steps[SP.k];
        sp.innerHTML = `<div class="row" style="margin-top:0"><label class="inl">Verfahren <select data-sp="alg">${Object.keys(NAMES).map((k) => `<option value="${k}" ${SP.alg === k ? 'selected' : ''}>${NAMES[k]}</option>`).join('')}</select></label>
          <label class="inl">Zahlen <input type="text" data-sp="in" value="${SP.start.join(', ')}" style="width:220px" aria-label="Eigene Zahlen, mit Komma getrennt"></label></div>
          <div class="bits">${s.a.map((v, i) => `<div class="bit arrcell ${s.mark[i] || ''}"><span class="bw">Index ${i}</span><span class="bv">${v}</span></div>`).join('')}</div>
          <div class="fb ok" style="margin-top:4px"><span class="muted">Schritt ${SP.k} / ${SP.steps.length - 1}</span><br>${s.msg}</div>
          <div class="row"><button class="btn small ghost" data-sp="back" ${SP.k === 0 ? 'disabled' : ''}>Zurück</button><button class="btn small" data-sp="next" ${SP.k === SP.steps.length - 1 ? 'disabled' : ''}>Nächster Schritt</button>
          <button class="btn small ghost" data-sp="end">Bis zum Ende</button><button class="btn small ghost" data-sp="reset">Von vorn</button><button class="btn small ghost" data-sp="rnd">Zufallszahlen</button><button class="btn small ghost" data-sp="folie">Folienbeispiel</button></div>
          <p class="muted">Farben: <span class="tag open">gelb</span> wird verglichen · <span class="tag" style="background:var(--bad-bg);color:var(--bad)">rot</span> getauscht oder verschoben · <span class="tag" style="background:var(--accent-soft);color:var(--accent)">blau</span> Pivot, Einfügeposition oder temp · <span class="tag done">grün</span> steht endgültig fest</p>`;
      };
      sp.onclick = (e) => {
        const b = e.target.closest('[data-sp]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
        const w = b.dataset.sp;
        if (w === 'next' && SP.k < SP.steps.length - 1) SP.k++;
        else if (w === 'back' && SP.k > 0) SP.k--;
        else if (w === 'end') SP.k = SP.steps.length - 1;
        else if (w === 'reset') SP.k = 0;
        else if (w === 'rnd') { const r = makeRng(Math.floor(Math.random() * 2147483647)); SP.start = uniqInts(r, 7, 1, 60); build(); }
        else if (w === 'folie') { SP.start = SORT_START.slice(); build(); }
        else return;
        draw(); const f = sp.querySelector(`[data-sp="${w}"]`); if (f && !f.disabled) f.focus();
      };
      sp.onchange = (e) => {
        const w = e.target.dataset.sp;
        if (w === 'alg') { SP.alg = e.target.value; build(); draw(); }
        else if (w === 'in') {
          const z = (String(e.target.value).match(/-?\d+/g) || []).map(Number).slice(0, 12);
          if (z.length >= 2) { SP.start = z; build(); }
          draw();
        }
      };
      if (!SP.steps.length) build();
      draw();
    }
  }
  function initNettoCalc() {
    const el = $('#nettocalc'); if (!el) return;
    el.innerHTML = `<div class="grid">
      <label>Beitragssätze<select id="nc-s"><option value="blatt">Arbeitsblatt (Stand 2024)</option><option value="aktuell">aktuell (2026)</option></select></label>
      <label>Bruttoentgelt gesamt (€)<input type="number" id="nc-b" value="2327" min="0" step="10"></label>
      <label>Lohnsteuer laut Aufgabe (€)<input type="number" id="nc-l" value="172.41" min="0" step="0.01"></label>
      <label>Zusatzbeitrag Krankenkasse (%)<input type="number" id="nc-z" value="1.7" min="0" max="6" step="0.1"></label>
      <label>Arbeitslosenversicherung AN-Anteil (%) · Tabelle 1,2 / Musterlösung 1,3<input type="number" id="nc-a" value="1.3" min="0" max="3" step="0.05"></label>
      <label>VL-Überweisung vom Netto (€)<input type="number" id="nc-v" value="27" min="0" step="1"></label></div>
      <div class="row" style="margin-top:0"><label class="inl"><input type="checkbox" id="nc-k" checked> Kirchensteuer (9 %)</label><label class="inl"><input type="checkbox" id="nc-c" checked> kinderlos (Pflege +0,6 %)</label></div>
      <div id="nc-out"></div>`;
    const calc = () => {
      const sk = $('#nc-s').value;
      const o = { satz: sk, brutto: Math.max(0, parseFloat($('#nc-b').value) || 0), lst: Math.max(0, parseFloat($('#nc-l').value) || 0),
        zusatz: parseFloat($('#nc-z').value) || 0, vl: parseFloat($('#nc-v').value) || 0, kirche: $('#nc-k').checked, kinderlos: $('#nc-c').checked,
        rates: { av: parseFloat($('#nc-a').value) || 0 } };
      const x = nettoCalc(o);
      $('#nc-out').innerHTML = nettoTable(o, x) + (x.ueberKv ? '<p class="muted">Das Brutto liegt über der Beitragsbemessungsgrenze: KV und PV werden nur bis ' + fmtNum(x.bbgKv, 2) + ' €' + (x.ueberRv ? ', RV und AV nur bis ' + fmtNum(x.bbgRv, 0) + ' €' : '') + ' berechnet.</p>' : '');
    };
    el.oninput = calc;
    el.onchange = (e) => {
      if (e.target.id === 'nc-s') { const sk = e.target.value; $('#nc-z').value = SATZ[sk].zusatz; $('#nc-a').value = SATZ[sk].av; }
      calc();
    };
    calc();
  }

  /* ---------- Karteikarten ---------- */
  function kkState() {
    const f = state.fach, s = S[f];
    if (!s.kk) s.kk = { topic: 'Alle', flip: false, queue: null, known: new Set(store.get('kk-' + f, [])) };
    return s.kk;
  }
  function kkBuild() {
    const kk = kkState(), cards = D.cards[state.fach];
    const idx = cards.map((c, i) => i).filter((i) => !topicOff(state.fach, cards[i].t) && (kk.topic === 'Alle' || cards[i].t === kk.topic) && !kk.known.has(cards[i].q));
    kk.queue = shuf(idx); kk.flip = false;
  }
  function viewKK(v) {
    const kk = kkState(), cards = D.cards[state.fach].filter(isOn(state.fach));
    if (!kk.queue) kkBuild();
    const topics = ['Alle'].concat(uniq(cards.map((c) => c.t)));
    const inTopic = cards.filter((c) => kk.topic === 'Alle' || c.t === kk.topic), knownN = inTopic.filter((c) => kk.known.has(c.q)).length;
    const pct = Math.round(100 * knownN / inTopic.length);
    let body;
    if (!kk.queue.length) {
      body = `<div class="card result"><div class="big">Geschafft</div><p>Alle ${inTopic.length} Karten in „${esc(kk.topic)}“ sind als gewusst markiert.</p>
        <div class="row center"><button class="btn" data-act="kkreset">Von vorn beginnen</button></div></div>`;
    } else {
      const c = cards[kk.queue[0]];
      body = `<div class="card flash ${kk.flip ? 'back' : ''}" data-act="kkflip" tabindex="0" role="button" aria-label="Karte umdrehen">
        <div class="lab">${kk.flip ? 'Antwort' : 'Frage'} · ${esc(c.t)}</div><div class="txt">${kk.flip ? c.a : c.q}</div>
        ${kk.flip ? '' : '<div class="muted" style="margin-top:14px">Tippen oder Leertaste zum Umdrehen</div>'}</div>
        <div class="row center">${kk.flip
          ? '<button class="btn bad" data-act="kkagain">Nochmal</button><button class="btn good" data-act="kkknow">Gewusst</button>'
          : '<button class="btn" data-act="kkflip">Antwort zeigen</button>'}</div>
        <p class="muted" style="text-align:center">Noch ${kk.queue.length} Karte${kk.queue.length === 1 ? '' : 'n'} offen</p>`;
    }
    v.innerHTML = `<div class="chips">${topics.map((t) => `<button class="chip ${kk.topic === t ? 'on' : ''}" data-act="kktopic" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="stat"><span>Gewusst: <b>${knownN} / ${inTopic.length}</b></span></div><div class="progress"><i style="width:${pct}%"></i></div>${body}
      <div class="row center"><button class="btn small ghost" data-act="kkshuf">Neu mischen</button><button class="btn small ghost" data-act="kkreset">Fortschritt zurücksetzen</button></div>`;
  }
  function kkSave() { store.set('kk-' + state.fach, Array.from(kkState().known)); }

  /* ---------- Quiz ---------- */
  function viewQZ(v) {
    const f = state.fach, s = S[f];
    if (!s.qz) s.qz = { phase: 'setup', topic: 'Alle', count: 10 };
    const q = s.qz, pool = D.mc[f].filter(isOn(f)), topics = ['Alle'].concat(uniq(pool.map((m) => m.t)));
    if (q.phase === 'setup') {
      v.innerHTML = `<div class="card"><h3 style="margin-top:0">Quiz starten</h3>
        <p class="muted">Multiple Choice mit sofortiger Rückmeldung. ${pool.length} Fragen im Pool.</p>
        <div class="row"><label class="inl">Thema <select id="qz-topic">${topics.map((t) => `<option ${t === q.topic ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <label class="inl">Anzahl <select id="qz-count">${[10, 20, 0].map((n) => `<option value="${n}" ${n === q.count ? 'selected' : ''}>${n || 'alle'}</option>`).join('')}</select></label></div>
        <div class="row"><button class="btn" data-act="qzstart">Los geht’s</button></div></div>`;
      return;
    }
    if (q.phase === 'run') {
      const m = q.list[q.i], answered = q.picked !== null;
      v.innerHTML = `<div class="card"><div class="meta">Frage ${q.i + 1} von ${q.list.length} · ${esc(m.t)} · bisher ${q.right} richtig</div>
        <div class="progress"><i style="width:${Math.round(100 * q.i / q.list.length)}%"></i></div>
        <div class="q">${m.q}</div><div class="opts">${m.opts.map((o, i) => `<button class="opt ${answered ? (o.c ? 'right' : (i === q.picked ? 'wrong' : '')) : ''}" data-act="qzpick" data-i="${i}" ${answered ? 'disabled' : ''}>${o.t}</button>`).join('')}</div>
        ${answered ? `<div class="fb ${m.opts[q.picked].c ? 'ok' : 'no'}"><b>${m.opts[q.picked].c ? 'Richtig.' : 'Nicht ganz.'}</b> ${m.w}</div>
        <div class="row"><button class="btn" data-act="qznext">${q.i + 1 < q.list.length ? 'Weiter' : 'Auswertung'}</button></div>` : ''}</div>`;
      return;
    }
    const pct = Math.round(100 * q.right / q.list.length);
    v.innerHTML = `<div class="card result"><div class="big">${q.right} / ${q.list.length}</div><div class="note">${pct} % richtig</div><p class="muted" id="qzsave">${saveText(q, 'qz')}</p></div>
      ${q.wrong.length ? `<div class="card"><h3 style="margin-top:0">Das solltest du wiederholen</h3>${q.wrong.map((m) => `<div class="task no"><div class="meta">${esc(m.t)}</div><div class="q">${m.q}</div>
        <div class="sol"><b>Richtig:</b> ${m.opts.filter((o) => o.c)[0].t}<br>${m.w}</div></div>`).join('')}</div>` : '<div class="card">Keine Fehler, sehr gut.</div>'}
      <div class="row center">${q.wrong.length ? '<button class="btn" data-act="qzretry">Falsche Fragen wiederholen</button>' : ''}<button class="btn ghost" data-act="qznew">Neues Quiz</button></div>`;
  }
  function qzStart(pool, count, retry) {
    // Neues Objekt je Durchgang, damit ein noch laufendes Speichern den alten Durchgang nicht vermischt
    const old = S[state.fach].qz, q = S[state.fach].qz = { phase: 'run', topic: old.topic, count: old.count, fach: state.fach, retry: !!retry, t0: Date.now(), t1: null, save: null };
    let list = shuf(pool); if (count) list = list.slice(0, count);
    const qr = makeRng(Math.floor(Math.random() * 2147483647));   // erzeugte Fragen bei jedem Start neu würfeln
    q.list = list.map((m0) => { const m = mcInst(m0, qr); return { t: m.t, lbl: m.lbl, q: m.q, w: m.w, opts: m.fix ? m.o.map((t, i) => ({ t, c: i === m.a })) : shuf(m.o.map((t, i) => ({ t, c: i === m.a }))), src: m0, ok: false }; });
    q.i = 0; q.right = 0; q.wrong = []; q.picked = null;
  }

  /* ---------- Rechentrainer ---------- */
  function newTask() {
    const f = state.fach, tr = S[f].tr, keys = gensOn(f);
    const key = tr.key === 'mix' ? keys[Math.floor(Math.random() * keys.length)] : tr.key;
    tr.task = genTask(FACH[f].gens, key, makeRng(Math.floor(Math.random() * 2147483647)), { satz: tr.satz || 'blatt' });
    tr.checked = false; tr.ok = null; tr.val = ''; tr.revealed = false;
  }
  // Neue Trainer-Sitzung (eigene Baserow-Zeile); Aufgabentyp und Beitragssätze bleiben erhalten
  function trNew(f, key, satz) {
    return { fach: f, key: key || 'mix', satz: satz || 'blatt', task: null, checked: false, ok: null, val: '', n: 0, right: 0, streak: 0, best: 0, log: [], t0: null, t1: null, save: null };   // t0 = erste Eingabe (nicht das Öffnen)
  }
  function trDone(tr) {      // nach Prüfen oder „Lösung zeigen“: Aufgabe protokollieren und speichern
    tr.t1 = Date.now(); if (!tr.t0) tr.t0 = tr.t1;
    tr.log.push({ label: tr.task.label, pts: tr.task.pts, ok: tr.ok, dein: tr.val, richtig: solShort(tr.task), q: plain(tr.task.prompt, 90), shown: !String(tr.val).trim() || tr.revealed });
    bsSave(tr, 'tr');
  }
  function viewTR(v) {
    const f = state.fach, s = S[f];
    if (!s.tr) s.tr = trNew(f);
    const tr = s.tr; if (!tr.task) newTask();
    const gens = FACH[f].gens, t = tr.task;
    v.innerHTML = `<div class="card"><div class="row" style="margin-top:0"><label class="inl">Aufgabentyp
      <select id="tgen"><option value="mix" ${tr.key === 'mix' ? 'selected' : ''}>Gemischt</option>${gensOn(f).map((k) => `<option value="${k}" ${tr.key === k ? 'selected' : ''}>${gens[k].label}</option>`).join('')}</select></label>
      ${f === 'wub' ? `<label class="inl">Beitragssätze <select id="tsatz"><option value="blatt" ${tr.satz === 'blatt' ? 'selected' : ''}>Arbeitsblatt (Stand 2024)</option><option value="aktuell" ${tr.satz === 'aktuell' ? 'selected' : ''}>aktuell (2026)</option></select></label>` : ''}</div>
      <div class="stat" style="margin-top:12px"><span>Gelöst: <b>${tr.right} / ${tr.n}</b></span><span>Serie: <b>${tr.streak}</b></span><span>Beste Serie: <b>${tr.best}</b></span></div>
      <p class="muted" id="trsave" style="margin:6px 0 0">${saveText(tr, 'tr')}</p>
      <div class="meta">${esc(t.label)} · ${t.pts} Punkte im Test</div><div class="q">${t.prompt}</div>
      <div class="row"><input type="text" class="big" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t.ph || '')}" value="${esc(tr.val)}" ${tr.checked ? 'readonly' : ''} aria-label="Deine Antwort"></div>
      ${tr.checked ? `<div class="fb ${tr.ok ? 'ok' : 'no'}"><b>${tr.ok ? 'Richtig.' : 'Leider falsch.'}</b><div class="sol" style="margin-top:8px">${t.solution}</div></div>
      <div class="row"><button class="btn" data-act="tnext" id="tnextbtn">Nächste Aufgabe</button></div>`
      : `<div class="row"><button class="btn" data-act="tcheck">Prüfen</button><button class="btn ghost" data-act="treveal">Lösung zeigen</button></div>`}</div>`;
    if (tr.checked) { const b = $('#tnextbtn'); if (b) b.focus(); }
  }

  /* ---------- Probetest ---------- */
  function buildTest(f, preset, seed) {
    const r = makeRng(seed), plan = PLAN[f][preset], tasks = [];
    const balanced = (list, n) => {            // gleichmäßig über die Themen, ohne Zusatzthemen
      const groups = {}; r.shuffle(list.filter((x) => String(x.t).indexOf('Zusatz') !== 0)).forEach((x) => { (groups[x.t] = groups[x.t] || []).push(x); });
      const keys = r.shuffle(Object.keys(groups)), out = [];
      for (let round = 0; out.length < n && round < 1000; round++) { let any = false; keys.forEach((k) => { if (out.length < n && groups[k][round]) { out.push(groups[k][round]); any = true; } }); if (!any) break; }
      return out;
    };
    r.shuffle(plan.gens.filter((k) => !topicOff(f, FACH[f].gens[k].topic))).forEach((k) => tasks.push(genTask(FACH[f].gens, k, r, { satz: 'blatt' })));
    balanced(D.mc[f].filter(isOn(f)), plan.mc).map((m) => mcInst(m, r)).forEach((m) => tasks.push({ kind: 'mc', topic: m.t, lbl: m.lbl, pts: 1, prompt: m.q, w: m.w, opts: m.fix ? m.o.map((t, i) => ({ t, c: i === m.a })) : r.shuffle(m.o.map((t, i) => ({ t, c: i === m.a }))), user: null }));
    balanced(D.self[f].filter(isOn(f)), plan.self).map((m) => selfInst(m, r)).forEach((m) => tasks.push({ kind: 'self', topic: m.t, pts: m.pts, prompt: m.q, model: m.m, user: '', rating: null }));
    tasks.forEach((t, i) => { t.n = i + 1; if (t.kind === 'input') t.user = ''; });
    return { phase: 'run', fach: f, preset, seed, name: plan.name, limit: plan.min, ask: null, tasks, total: tasks.reduce((a, t) => a + t.pts, 0), t0: Date.now(), timer: null };
  }
  const fmtT = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  function tick() {
    const pt = S[state.fach].pt, el = document.getElementById('timer');
    if (!pt || pt.phase !== 'run' || !el) return;
    const rem = pt.limit * 60 - Math.floor((Date.now() - pt.t0) / 1000);
    el.textContent = rem >= 0 ? 'Noch ' + fmtT(rem) : 'Zeit überschritten: +' + fmtT(-rem);
  }
  function stopTimer(pt) { if (pt && pt.timer) { clearInterval(pt.timer); pt.timer = null; } }
  function evalTask(t) {
    if (t.kind === 'input') return !!(String(t.user).trim() && t.check(t.user));
    if (t.kind === 'mc') return t.user !== null && t.opts[t.user].c;
    return null;
  }
  function score(pt) {
    let got = 0, open = 0;
    pt.tasks.forEach((t) => {
      if (t.kind === 'self') { if (t.rating === null) open++; else got += t.rating; } else if (evalTask(t)) got += t.pts;
    });
    return { got, open };
  }

  /* ---------- Ergebnisse in Baserow speichern (Probetest, Quiz, Rechentrainer) ---------- */
  // Alles, was Punkte berechnet, landet in derselben Tabelle; Feld „Anmerkungen“ nennt die Übungsart.
  // Probetest: Abgabe legt eine Zeile an (POST), jede spätere Selbstbewertung aktualisiert sie (PATCH).
  // Quiz: Am Ende jedes Durchgangs (auch „Falsche Fragen wiederholen“) wird eine Zeile angelegt.
  // Rechentrainer: Eine Zeile pro Sitzung; die erste geprüfte Aufgabe legt sie an, jede weitere
  // aktualisiert sie. Wechsel von Aufgabentyp oder Beitragssätzen beginnt eine neue Sitzung.
  // In „Anmerkungen“ steht am Ende die Liste der falsch beantworteten Aufgaben (Nr., Thema, Aufgabenart,
  // deine Antwort, richtige Antwort); Freitext unter voller Punktzahl mit ◐. „Code Version“ = Stand der Website.
  // Der Token darf nur erstellen und aktualisieren.
  // Code-Version: bei jeder Änderung an der Website hochzählen, wird in Baserow („Code Version“) mitgespeichert
  const CODE_VERSION = 'v7 · 08.12.2026';
  const BASEROW = {
    url: 'https://api.baserow.io/api/database/rows/table/1332609/',
    token: 'hu1mpYN2Vg0rOs0b0W71VpQML1dGKocX'
  };
  let ipPromise = null;
  function getIP() {
    if (!ipPromise) {
      ipPromise = fetch('https://api.ipify.org?format=json')
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => (j && j.ip) || 'unbekannt')
        .catch(() => 'unbekannt');
    }
    return ipPromise;
  }
  function zeitInfo(t0, t1) {
    const ende = t1 || Date.now(), d = new Date(ende), p2 = (n) => String(n).padStart(2, '0');
    const dauer = fmtT(Math.max(0, Math.round((ende - t0) / 1000)));
    return { dauer, zeit: `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())} · Dauer ${dauer} min` };
  }
  // Lesbare Kurzform für die Fehlerliste: HTML entfernen, Code-Blöcke als [Code], gekürzt
  function plain(h, max) {
    const t = String(h == null ? '' : h).replace(/<pre[\s\S]*?<\/pre>/g, ' [Code] ').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ' ')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    return max && t.length > max ? t.slice(0, max - 1) + '…' : t;
  }
  const solShort = (t) => plain(t.ans !== undefined ? t.ans : ((String(t.solution).match(/<b>([\s\S]*?)<\/b>/) || [0, t.solution])[1]), 80);
  // eine Zeile je Fehler: Nr. · Thema · Aufgabenart · deine Antwort · richtig
  const fehlerZeile = (nr, thema, art, dein, richtig) => `✗ ${nr ? 'Nr. ' + nr + ' · ' : ''}${thema}${art ? ' · ' + art : ''} · deine Antwort: „${dein}“ · richtig: „${richtig}“`;
  function fehlerBlock(zeilen) { return zeilen.length ? [`Falsch beantwortet (${zeilen.length}):`].concat(zeilen) : ['Falsch beantwortet: keine']; }
  function themenText(list) {        // list: [{ topic, got, pts }]
    const th = {};
    list.forEach((x) => { const k = x.topic || 'ohne Thema', y = th[k] || (th[k] = { got: 0, pts: 0 }); y.got += x.got; y.pts += x.pts; });
    return Object.keys(th).map((k) => `${k} ${th[k].got}/${th[k].pts}`).join(' · ');
  }
  function qzRow(q, ip) {
    const n = q.list.length, pct = Math.round(1000 * q.right / n) / 10, g = schulnote(pct), z = zeitInfo(q.t0, q.t1);
    const anm = [
      `Quiz${q.retry ? ' · Wiederholung der falschen Fragen' : ''} · Thema: ${q.retry ? 'gemischt' : q.topic} · ${n} Frage${n === 1 ? '' : 'n'}`,
      `${q.right} / ${n} richtig · ${fmtNum(pct, 1)} % · Note ${g.text} (${g.name})`,
      'Themen: ' + themenText(q.list.map((m) => ({ topic: m.t, got: m.ok ? 1 : 0, pts: 1 })))
    ].concat(fehlerBlock(q.wrong.map((m) => fehlerZeile(q.list.indexOf(m) + 1, m.t, m.lbl || plain(m.q, 90), plain(m.dein, 60), plain(m.opts.filter((o) => o.c)[0].t, 60)))));
    return { Zeit: z.zeit, Anmerkungen: anm.join('\n'), Bestanden: g.n <= 4, IP: ip, Fach: FACH[q.fach].label , 'Code Version': CODE_VERSION };
  }
  function trRow(tr, ip) {
    const f = tr.fach, gens = FACH[f].gens, pct = tr.n ? Math.round(1000 * tr.right / tr.n) / 10 : 0, g = schulnote(pct), z = zeitInfo(tr.t0, tr.t1);
    const pGot = tr.log.reduce((a, x) => a + (x.ok ? x.pts : 0), 0), pAll = tr.log.reduce((a, x) => a + x.pts, 0);
    const name = f === 'sud' ? 'Code-Trainer' : f === 'deu' ? 'Übungstrainer' : 'Rechentrainer';
    const anm = [
      `${name} · Aufgabentyp: ${tr.key === 'mix' ? 'Gemischt' : gens[tr.key].label}${f === 'wub' ? ` · Beitragssätze: ${tr.satz === 'aktuell' ? 'aktuell (2026)' : 'Arbeitsblatt (Stand 2024)'}` : ''}`,
      `${tr.right} / ${tr.n} Aufgaben gelöst · ${fmtNum(pct, 1)} % · Note ${g.text} (${g.name})`,
      `${pGot} / ${pAll} Punkte (Gewichtung wie im Probetest) · beste Serie ${tr.best}`,
      'Aufgaben: ' + themenText(tr.log.map((x) => ({ topic: x.label, got: x.ok ? 1 : 0, pts: 1 })))
    ].concat(fehlerBlock(tr.log.map((x, i) => (x.ok ? null : fehlerZeile(i + 1, x.label, '', x.shown ? 'Lösung angezeigt' : plain(x.dein, 60), x.richtig))).filter(Boolean)));
    return { Zeit: z.zeit, Anmerkungen: anm.join('\n'), Bestanden: g.n <= 4, IP: ip, Fach: FACH[f].label , 'Code Version': CODE_VERSION };
  }
  function ptRow(pt, ip) {
    const sc = score(pt), pct = Math.round(1000 * sc.got / pt.total) / 10, g = schulnote(pct);
    const { zeit, dauer } = zeitInfo(pt.t0, pt.t1);
    const themen = {};
    pt.tasks.forEach((t) => {
      const x = themen[t.topic || 'ohne Thema'] || (themen[t.topic || 'ohne Thema'] = { got: 0, pts: 0, open: 0 });
      x.pts += t.pts;
      if (t.kind === 'self') { if (t.rating === null) x.open++; else x.got += t.rating; } else if (evalTask(t)) x.got += t.pts;
    });
    const anm = [
      `Probetest · ${pt.name} · Test-Nr. ${pt.seed}`,
      `${sc.got} / ${pt.total} Punkte · ${fmtNum(pct, 1)} % · Note ${g.text} (${g.name})`,
      sc.open ? `Vorläufig: ${sc.open} Freitextaufgabe${sc.open > 1 ? 'n' : ''} noch nicht selbst bewertet` : 'Alle Freitextaufgaben bewertet',
      `Richtzeit ${pt.limit} min, gebraucht ${dauer} min`,
      'Themen: ' + Object.keys(themen).map((k) => `${k} ${themen[k].got}/${themen[k].pts}${themen[k].open ? ' (offen)' : ''}`).join(' · ')
    ].concat(fehlerBlock(pt.tasks.map((t) => {
      if (t.kind === 'input') return evalTask(t) ? null : fehlerZeile(t.n, t.topic, t.label, String(t.user).trim() ? plain(t.user, 60) : 'keine Antwort', solShort(t));
      if (t.kind === 'mc') return evalTask(t) ? null : fehlerZeile(t.n, t.topic, t.lbl || plain(t.prompt, 90), t.user === null ? 'keine Antwort' : plain(t.opts[t.user].t, 60), plain(t.opts.filter((o) => o.c)[0].t, 60));
      if (t.rating !== null && t.rating < t.pts) return `◐ Nr. ${t.n} · ${t.topic} · Freitext: ${plain(t.prompt, 90)} · selbst bewertet ${t.rating}/${t.pts}`;
      return null;
    }).filter(Boolean)));
    return {
      Zeit: zeit,
      Anmerkungen: anm.join('\n'),
      Bestanden: g.n <= 4,
      IP: ip,
      Fach: FACH[pt.fach].label,
      'Code Version': CODE_VERSION
    };
  }
  // Je Übungsart: Zeilenaufbau, Element-ID der Statuszeile, Aktion für „Erneut versuchen“, aktuelles Objekt
  const SAVE = {
    pt: { row: ptRow, el: 'ptsave', act: 'psave', cur: () => S[state.fach].pt },
    qz: { row: qzRow, el: 'qzsave', act: 'qzsave', cur: () => S[state.fach].qz },
    tr: { row: trRow, el: 'trsave', act: 'trsave', cur: () => S[state.fach].tr }
  };
  function saveText(o, art) {
    const sv = o.save;
    if (!sv) return art === 'tr' ? 'Wird nach der ersten geprüften Aufgabe gespeichert.' : 'Ergebnis wird gespeichert …';
    if (sv.status === 'busy') return 'Ergebnis wird gespeichert …';
    if (sv.status === 'ok') return sv.id ? 'Ergebnis gespeichert.' : 'Ergebnis gespeichert. Spätere Änderungen können nicht nachgetragen werden (keine Zeilen-ID erhalten).';
    return `Speichern fehlgeschlagen (${esc(sv.err)}). <button class="btn small ghost" data-act="${SAVE[art].act}">Erneut versuchen</button>`;
  }
  function showSave(o, art) { const el = document.getElementById(SAVE[art].el); if (el && SAVE[art].cur() === o) el.innerHTML = saveText(o, art); }
  const ptSave = (pt) => bsSave(pt, 'pt');
  async function bsSave(o, art) {
    const sv = o.save || (o.save = { id: null, busy: false, again: false, status: 'busy', err: '' });
    if (sv.busy) { sv.again = true; return; }          // läuft schon: danach noch einmal mit dem neuesten Stand
    if (sv.status === 'ok' && !sv.id && sv.sent) return;  // ohne ID kein Aktualisieren möglich
    sv.busy = true; sv.status = 'busy'; showSave(o, art);
    try {
      const body = JSON.stringify(SAVE[art].row(o, await getIP()));
      const neu = !sv.id;
      const res = await fetch(BASEROW.url + (neu ? '' : sv.id + '/') + '?user_field_names=true', {
        method: neu ? 'POST' : 'PATCH',
        headers: { Authorization: 'Token ' + BASEROW.token, 'Content-Type': 'application/json' },
        body
      });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + (await res.text()).slice(0, 160));
      if (neu) { const j = await res.json().catch(() => ({})); sv.id = j.id || null; sv.sent = true; }
      sv.status = 'ok';
    } catch (e) {
      sv.status = 'fehler'; sv.err = String((e && e.message) || e);
    }
    sv.busy = false;
    if (sv.again) { sv.again = false; return bsSave(o, art); }
    showSave(o, art);
  }
  function taskHTML(t, done) {
    const head = `<h5>Aufgabe ${t.n} · ${esc(t.topic)} · ${t.pts} Punkt${t.pts > 1 ? 'e' : ''}</h5>`;
    if (t.kind === 'input') {
      const ok = done ? evalTask(t) : null;
      return `<div class="task ${done ? (ok ? 'ok' : 'no') : ''}">${head}<div class="q">${t.prompt}</div>
        ${done ? `<p>Deine Antwort: <code>${esc(t.user) || '(leer)'}</code> ${ok ? '✓' : '✗'}</p><div class="sol"><b>Lösung:</b> ${t.solution}</div>`
        : `<div class="row"><input type="text" class="big" data-ti="${t.n - 1}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t.ph || '')}" value="${esc(t.user)}" aria-label="Antwort Aufgabe ${t.n}"></div>`}</div>`;
    }
    if (t.kind === 'mc') {
      const ok = done ? evalTask(t) : null;
      return `<div class="task ${done ? (ok ? 'ok' : 'no') : ''}">${head}<div class="q">${t.prompt}</div><div class="opts rlist">${t.opts.map((o, i) =>
        done ? `<div class="opt ${o.c ? 'right' : (t.user === i ? 'wrong' : '')}">${o.t}</div>`
          : `<label class="opt"><input type="radio" name="mc${t.n}" value="${i}" data-tm="${t.n - 1}" ${t.user === i ? 'checked' : ''}> <span>${o.t}</span></label>`).join('')}</div>
        ${done ? `<div class="sol">${t.w}</div>` : ''}</div>`;
    }
    const half = Math.round(t.pts / 2);
    return `<div class="task self">${head}<div class="q">${t.prompt}</div>
      ${done ? `<p class="muted">Deine Antwort:</p><div class="sol" style="margin-top:0">${esc(t.user).replace(/\n/g, '<br>') || '(leer)'}</div>
        <div class="sol"><b>Musterlösung:</b> ${t.model}</div>
        <div class="row"><span>Bewerte dich ehrlich:</span>
        <button class="btn small ${t.rating === t.pts ? '' : 'ghost'}" data-act="prate" data-i="${t.n - 1}" data-v="${t.pts}">voll (${t.pts})</button>
        ${t.pts > 1 ? `<button class="btn small ${t.rating === half ? '' : 'ghost'}" data-act="prate" data-i="${t.n - 1}" data-v="${half}">teilweise (${half})</button>` : ''}
        <button class="btn small ${t.rating === 0 ? 'bad' : 'ghost'}" data-act="prate" data-i="${t.n - 1}" data-v="0">nichts (0)</button></div>`
      : `<textarea data-ts="${t.n - 1}" placeholder="Deine Antwort in Stichpunkten oder ganzen Sätzen" aria-label="Antwort Aufgabe ${t.n}">${esc(t.user)}</textarea>`}</div>`;
  }
  function viewPT(v) {
    const f = state.fach, s = S[f], pt = s.pt;
    if (!pt || pt.phase === 'setup') {
      v.innerHTML = `<div class="card"><h3 style="margin-top:0">Probetest für ${FACH[f].label}</h3>
        <p class="muted">Aufgaben mit zufälligen Zahlen, Multiple Choice und Freitext wie in einer Klassenarbeit. Rechenaufgaben werden automatisch geprüft, Freitext bewertest du anhand der Musterlösung selbst. Die Note folgt dem Schlüssel 92/81/67/50/30 %.</p>
        <div class="choice">${['kurz', 'voll'].map((k) => { const p = PLAN[f][k]; const n = p.gens.filter((g) => !topicOff(f, FACH[f].gens[g].topic)).length + p.mc + p.self; return `<button class="btnc" data-act="pstart" data-v="${k}"><b>${p.name}</b><span>${n} Aufgaben · Richtzeit ${p.min} Minuten</span></button>`; }).join('')}</div>
        <div class="row"><label class="inl">Test-Nr. (optional, gleiche Nr. = gleicher Test) <input type="number" id="ptseed" placeholder="z. B. 123456" min="1" style="width:170px"></label></div></div>`;
      return;
    }
    const parts = [['input', f === 'sud' ? 'Teil A · Programme lesen: Was wird ausgegeben?' : f === 'deu' ? 'Teil A · Kurzaufgaben: zuordnen, wahr oder falsch' : 'Teil A · Rechen- und Codierungsaufgaben'], ['mc', 'Teil B · Multiple Choice'], ['self', 'Teil C · Freitext']];
    const body = parts.map(([k, name]) => { const ts = pt.tasks.filter((t) => t.kind === k); if (!ts.length) return ''; return `<h3 class="part">${name} (${ts.reduce((a, t) => a + t.pts, 0)} P.)</h3>` + ts.map((t) => taskHTML(t, pt.phase === 'done')).join(''); }).join('');
    if (pt.phase === 'run') {
      v.innerHTML = `<div class="card"><div class="row" style="margin-top:0;justify-content:space-between"><div><b>${pt.name}</b> · Test-Nr. ${pt.seed} · ${pt.total} Punkte</div><span class="timer" id="timer">Noch ${fmtT(pt.limit * 60)}</span></div></div>${body}
        ${pt.ask ? `<div class="fb no"><b>${pt.ask === 'submit' ? 'Test jetzt abgeben und auswerten?' : 'Test abbrechen? Deine Eingaben gehen verloren.'}</b>
        <div class="row"><button class="btn" data-act="pyes">Ja</button><button class="btn ghost" data-act="pno">Nein, weiter</button></div></div>`
        : `<div class="row center"><button class="btn" data-act="psubmit">Abgeben und auswerten</button><button class="btn ghost" data-act="pcancel">Abbrechen</button></div>`}`;
      tick(); return;
    }
    const sc = score(pt), pct = Math.round(1000 * sc.got / pt.total) / 10, g = schulnote(pct);
    v.innerHTML = `<div class="card result"><div class="big">${sc.got} / ${pt.total} Punkte</div><div class="note">${fmtNum(pct, 1)} % · Note <b>${g.text}</b> (${g.name})</div>
      ${sc.open ? `<p class="muted">Vorläufig: ${sc.open} Freitextaufgabe${sc.open > 1 ? 'n sind' : ' ist'} noch nicht bewertet.</p>` : ''}
      <p class="muted" id="ptsave">${saveText(pt, 'pt')}</p>
      <div class="row center"><button class="btn" data-act="pnew">Neuer Probetest</button><button class="btn ghost" data-act="pagain">Gleichen Test wiederholen (Nr. ${pt.seed})</button></div></div>${body}`;
  }

  /* ---------- Ereignisse ---------- */
  function onClick(e) {
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act, f = state.fach, s = S[f];
    switch (act) {
      case 'tab': state.tab = a.dataset.v; render(); return;
      case 'theme': { const cur = document.documentElement.getAttribute('data-theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); const n = cur === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', n); store.set('theme', n); return; }
      /* Karteikarten */
      case 'kkflip': kkState().flip = !kkState().flip; render(); return;
      case 'kkknow': { const kk = kkState(), c = D.cards[f][kk.queue[0]]; kk.known.add(c.q); kk.queue.shift(); kk.flip = false; kkSave(); render(); return; }
      case 'kkagain': { const kk = kkState(); kk.queue.push(kk.queue.shift()); kk.flip = false; render(); return; }
      case 'kktopic': kkState().topic = a.dataset.v; kkBuild(); render(); return;
      case 'kkshuf': kkBuild(); render(); return;
      case 'kkreset': { const kk = kkState(); D.cards[f].forEach((c) => { if (kk.topic === 'Alle' || c.t === kk.topic) kk.known.delete(c.q); }); kkSave(); kkBuild(); render(); return; }
      /* Quiz */
      case 'qzstart': { const q = s.qz; q.topic = $('#qz-topic').value; q.count = +$('#qz-count').value; qzStart(D.mc[f].filter(isOn(f)).filter((m) => q.topic === 'Alle' || m.t === q.topic), q.count); render(); return; }
      case 'qzpick': { const q = s.qz; if (q.picked !== null) return; q.picked = +a.dataset.i; const m = q.list[q.i]; m.dein = m.opts[q.picked].t; if (m.opts[q.picked].c) { q.right++; m.ok = true; } else q.wrong.push(m); render(); return; }
      case 'qznext': { const q = s.qz; if (q.i + 1 < q.list.length) { q.i++; q.picked = null; render(); } else { q.phase = 'done'; q.t1 = Date.now(); render(); bsSave(q, 'qz'); } window.scrollTo(0, 0); return; }
      case 'qzretry': { const q = s.qz, pool = q.wrong.map((m) => m.src); qzStart(pool, 0, true); render(); return; }
      case 'qzsave': if (s.qz && s.qz.phase === 'done') bsSave(s.qz, 'qz'); return;
      case 'qznew': s.qz.phase = 'setup'; render(); return;
      /* Trainer */
      case 'tcheck': { const tr = s.tr, val = $('#tin').value; if (!val.trim()) { $('#tin').focus(); return; } tr.val = val; tr.checked = true; tr.ok = !!tr.task.check(val); tr.n++; if (tr.ok) { tr.right++; tr.streak++; tr.best = Math.max(tr.best, tr.streak); } else tr.streak = 0; render(); trDone(tr); return; }
      case 'treveal': { const tr = s.tr; tr.revealed = true; tr.val = $('#tin').value; tr.checked = true; tr.ok = false; tr.n++; tr.streak = 0; render(); trDone(tr); return; }
      case 'trsave': if (s.tr && s.tr.n) bsSave(s.tr, 'tr'); return;
      case 'tnext': newTask(); render(); return;
      /* Probetest */
      case 'pstart': { const raw = $('#ptseed') && $('#ptseed').value; const seed = raw && +raw > 0 ? (Math.floor(+raw) % 2147483647 || 1) : rndSeed(); stopTimer(s.pt); s.pt = buildTest(f, a.dataset.v, seed); s.pt.timer = setInterval(tick, 1000); render(); window.scrollTo(0, 0); return; }
      case 'psubmit': s.pt.ask = 'submit'; render(); return;
      case 'pcancel': s.pt.ask = 'cancel'; render(); return;
      case 'pno': s.pt.ask = null; render(); return;
      case 'pyes': { const pt = s.pt; if (pt.ask === 'submit') { stopTimer(pt); pt.phase = 'done'; pt.ask = null; pt.t1 = Date.now(); render(); window.scrollTo(0, 0); ptSave(pt); } else { stopTimer(pt); s.pt = null; render(); } return; }
      case 'prate': { const t = s.pt.tasks[+a.dataset.i]; t.rating = +a.dataset.v; const y = window.scrollY; render(); window.scrollTo(0, y); ptSave(s.pt); return; }
      case 'psave': if (s.pt && s.pt.phase === 'done') ptSave(s.pt); return;
      case 'pnew': stopTimer(s.pt); s.pt = null; render(); window.scrollTo(0, 0); return;
      case 'pagain': { const old = s.pt; s.pt = buildTest(f, old.preset, old.seed); s.pt.timer = setInterval(tick, 1000); render(); window.scrollTo(0, 0); return; }
      default:
    }
  }
  function onInput(e) {
    const t = e.target, pt = S[state.fach].pt;
    if (t.dataset && t.dataset.ti !== undefined && pt) pt.tasks[+t.dataset.ti].user = t.value;
    if (t.dataset && t.dataset.ts !== undefined && pt) pt.tasks[+t.dataset.ts].user = t.value;
    if (t.id === 'tin') { const tr = S[state.fach].tr; if (tr && !tr.t0) tr.t0 = Date.now(); }   // Trainer-Dauer startet mit der ersten Eingabe
  }
  function onChange(e) {
    const t = e.target, f = state.fach, s = S[f];
    // Typwechsel beginnt eine neue Sitzung (Zähler auf 0, neue Baserow-Zeile), außer es wurde noch nichts geprüft
    if (t.dataset && t.dataset.topic !== undefined) { setTopic(f, t.dataset.topic, t.checked); render(); return; }
    if (t.id === 'tgen') { if (s.tr.n) s.tr = trNew(f, s.tr.key, s.tr.satz); s.tr.key = t.value; newTask(); render(); }
    if (t.id === 'tsatz') { if (s.tr.n) s.tr = trNew(f, s.tr.key, s.tr.satz); s.tr.satz = t.value; newTask(); render(); }
    if (t.dataset && t.dataset.tm !== undefined && s.pt) s.pt.tasks[+t.dataset.tm].user = +t.value;
  }
  function onKey(e) {
    const f = state.fach, s = S[f];
    if (e.key === 'Enter' && e.target.id === 'tin' && s.tr && !s.tr.checked) { e.preventDefault(); onClick({ target: { closest: () => ({ dataset: { act: 'tcheck' } }) } }); }
    else if (e.key === 'Enter' && s.tr && s.tr.checked && state.tab === 'tr' && e.target.tagName !== 'BUTTON') { e.preventDefault(); newTask(); render(); }
    if ((e.key === ' ' || e.key === 'Enter') && e.target.classList && e.target.classList.contains('flash')) { e.preventDefault(); kkState().flip = !kkState().flip; render(); const c = $('.flash'); if (c) c.focus(); }
  }

  // Thema aus der Übersicht für Karteikarten und Quiz vorwählen
  function waehleThema(thema) {
    const f = state.fach;
    if (!thema || !D.cards[f].some((c) => c.t === thema)) return;
    if (OPTIONAL[f] && OPTIONAL[f].indexOf(thema) >= 0) setTopic(f, thema, true);
    kkState().topic = thema;
    S[f].qz = { phase: 'setup', topic: thema, count: 10 };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const th = store.get('theme', null); if (th) document.documentElement.setAttribute('data-theme', th);
    const app = document.getElementById('app');
    app.addEventListener('click', onClick); app.addEventListener('input', onInput); app.addEventListener('change', onChange); app.addEventListener('keydown', onKey);
    waehleThema(params.get('thema'));
    render();
    const ziel = params.get('abschnitt') && document.getElementById('abschnitt-' + params.get('abschnitt'));
    if (ziel && state.tab === 'lern') ziel.scrollIntoView();
    // Ein laufender Probetest geht beim Verlassen der Seite verloren, deshalb nachfragen
    window.addEventListener('beforeunload', (e) => {
      const pt = S[state.fach].pt;
      if (pt && pt.phase === 'run') { e.preventDefault(); e.returnValue = ''; }
    });
  });
})();
