'use strict';
/* ===== Hilfsfunktionen ===== */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function makeRng(seed) {
  const r = mulberry32(seed >>> 0);
  return {
    next: r,
    int: (a, b) => a + Math.floor(r() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(r() * arr.length)],
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
  };
}
const bin = (n, w) => n.toString(2).padStart(w || 1, '0');
const hexs = (n, w) => n.toString(16).toUpperCase().padStart(w || 1, '0');
function grp(s) {
  const out = [];
  for (let i = s.length; i > 0; i -= 4) out.unshift(s.slice(Math.max(0, i - 4), i));
  return out.join(' ');
}
const cleanBits = (s) => String(s).replace(/[\s_.]/g, '');
function twos(n, bits) { return bin(n < 0 ? (1 << bits) + n : n, bits); }
function fromTwos(s) { const v = parseInt(s, 2); return s[0] === '1' ? v - Math.pow(2, s.length) : v; }
function invert(s) { return s.split('').map((c) => (c === '0' ? '1' : '0')).join(''); }
function powSum(n) {
  const parts = [];
  for (let i = 20; i >= 0; i--) if (n & (1 << i)) parts.push(String(1 << i));
  return parts.join(' + ');
}
function parseNum(s) {
  let t = String(s).trim().replace(/\u2212/g, '-').replace(/[€\s]|sek\.?|s$|byte|bit|mbit\/s|mb|minuten|min/gi, '');
  if (!t) return NaN;
  if (t.indexOf('.') >= 0 && t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
  else if (t.indexOf(',') >= 0) t = t.replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN;
}
const near = (s, v, tol) => { const x = parseNum(s); return !isNaN(x) && Math.abs(x - v) <= (tol === undefined ? 0.0001 : tol); };
function fmtNum(x, d) {
  return x.toLocaleString('de-DE', { minimumFractionDigits: d === undefined ? 0 : d, maximumFractionDigits: d === undefined ? 2 : d });
}
const eur = (cents) => (cents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const stripHex = (s) => String(s).trim().replace(/^0x/i, '').replace(/^#/, '').replace(/\s/g, '').toUpperCase();

/* ===== Aufgabenerzeugung ===== */
function genTask(table, key, r, opt) {
  const g = table[key], t = g.fn(r, opt);
  t.kind = 'input'; t.topic = g.topic; t.gen = key; t.label = g.label;
  return t;
}
function schulnote(pct) {
  const names = ['', 'sehr gut', 'gut', 'befriedigend', 'ausreichend', 'mangelhaft', 'ungenügend'];
  const bands = [[92, 1], [81, 2], [67, 3], [50, 4], [30, 5], [0, 6]];
  let hi = 100;
  for (const [lo, n] of bands) {
    if (pct >= lo) {
      const third = (hi - lo + 1) / 3, pos = pct - lo;
      let tend = pos >= 2 * third ? '+' : pos < third ? '\u2212' : '';
      if (n === 1 && tend === '+') tend = '';
      if (n === 6 && tend === '\u2212') tend = '';
      return { n, tend, text: n + tend, name: names[n] };
    }
    hi = lo - 1;
  }
  return { n: 6, tend: '', text: '6', name: names[6] };
}

/* ===== Register: jede Fach-Datei trägt sich hier ein ===== */
const D = { lern: {}, cards: {}, mc: {}, self: {} };
const FACH = {}, PLAN = {}, OPTIONAL = {};
const RAW = String.raw;
const jesc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tf = (t, q, ok, w) => ({ t, q: 'Stimmt diese Aussage? „' + q + '“', o: ['Richtig', 'Falsch'], a: ok ? 0 : 1, w, fix: true });
/* ======================= ZUFÄLLIG ERZEUGTE MULTIPLE-CHOICE- UND FREITEXTFRAGEN ======================= */
// Multiple Choice: gq(thema, kurzname, gen) – gen(r) liefert { q, ok, wrong: [...], w, fix?, java? }.
//   Die falschen Antworten werden aus typischen Denkfehlern berechnet, nicht zufällig gewürfelt.
//   java: { code, wrap: 'main' | 'class', expect } dient nur der Prüfung gegen echtes Java (Testskript).
// Freitext: gs(thema, punkte, gen) – gen(r) liefert { q, m } (Musterlösung mit den erzeugten Werten).
// Probetest: erzeugt mit dem Zufallsgenerator der Test-Nr. (gleiche Nr. = gleicher Test).
// Quiz: bei jedem Start neu; „Falsche Fragen wiederholen“ erzeugt neue Zahlen zur selben Frageart.
const gq = (t, lbl, gen) => ({ t, lbl, gen });
const gs = (t, pts, gen) => ({ t, pts, gen });
const optKey = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, '').toLowerCase();
function mcInst(m, r) {
  if (!m.gen) return m;
  const g = m.gen(r), seen = [optKey(g.ok)], wrong = [];
  g.wrong.forEach((x) => { const k = optKey(x); if (seen.indexOf(k) < 0) { seen.push(k); wrong.push(x); } });
  return { t: m.t, lbl: m.lbl, q: g.q, o: [g.ok].concat(wrong.slice(0, 3)), a: 0, w: g.w, fix: !!g.fix, java: g.java, src: m };
}
function selfInst(m, r) {
  if (!m.gen) return m;
  const g = m.gen(r);
  return { t: m.t, pts: m.pts, q: g.q, m: g.m, src: m };
}
const jc = (s) => '<code>' + jesc(String(s)) + '</code>';
const dez = (x, d) => fmtNum(x, d);                       // deutsche Schreibweise für Nicht-Java-Werte
const simLoop = (start, cmp, end, step) => { let n = 0; for (let i = start; cmp === '<' ? i < end : i <= end; i += step) n++; return n; };
