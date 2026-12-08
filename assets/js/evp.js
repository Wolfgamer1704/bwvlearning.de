'use strict';
/* ===== EVP-Generatoren ===== */
const EVP = {};

EVP.dez2bin = { label: 'Dezimal → Dual', topic: 'Zahlensysteme', fn(r) {
  const n = r.int(23, 250), b = bin(n);
  return { pts: 2, ph: 'z. B. 1011 0101',
    prompt: `Wandle <b>${n}</b> (dezimal) in eine Dualzahl um.`,
    check: (s) => { const c = cleanBits(s); return /^[01]+$/.test(c) && parseInt(c, 2) === n; },
    solution: `<b>${grp(b)}</b><br>Rechenweg: ${n} = ${powSum(n)} (jede verwendete Zweierpotenz ergibt eine 1, jede nicht verwendete eine 0).` };
} };

EVP.bin2dez = { label: 'Dual → Dezimal', topic: 'Zahlensysteme', fn(r) {
  const n = r.int(16, 255), b = bin(n, 8);
  return { pts: 2, ph: 'Dezimalzahl',
    prompt: `Wandle die Dualzahl <b>${grp(b)}</b> in eine Dezimalzahl um.`,
    check: (s) => near(s, n),
    solution: `<b>${n}</b><br>Rechenweg: ${powSum(n)} = ${n} (Stellenwerte der Einsen addieren).` };
} };

EVP.bin2hex = { label: 'Dual → Hexadezimal', topic: 'Zahlensysteme', fn(r) {
  const len = r.pick([2, 2, 3]), n = r.int(16, Math.pow(16, len) - 1), b = bin(n, len * 4);
  const h = hexs(n, len);
  return { pts: 2, ph: 'z. B. 3F',
    prompt: `Wandle <b>${grp(b)}</b> (dual) in das Hexadezimalsystem um.`,
    check: (s) => { const c = stripHex(s); return /^[0-9A-F]+$/.test(c) && parseInt(c, 16) === n; },
    solution: `<b>${h}</b><br>Rechenweg: je 4 Bit (Tetrade) = 1 Hex-Ziffer: ${grp(b).split(' ').map((t, i) => t + '→' + h[i]).join(', ')}.` };
} };

EVP.hex2bin = { label: 'Hexadezimal → Dual', topic: 'Zahlensysteme', fn(r) {
  const len = r.pick([2, 2, 3]), n = r.int(16, Math.pow(16, len) - 1), h = hexs(n, len);
  return { pts: 2, ph: 'z. B. 1010 0011',
    prompt: `Wandle <b>${h}</b> (hexadezimal) in eine Dualzahl um.`,
    check: (s) => { const c = cleanBits(s); return /^[01]+$/.test(c) && parseInt(c, 2) === n; },
    solution: `<b>${grp(bin(n, len * 4))}</b><br>Rechenweg: jede Hex-Ziffer einzeln in 4 Bit: ${h.split('').map((d) => d + '→' + bin(parseInt(d, 16), 4)).join(', ')}.` };
} };

EVP.dez2hex = { label: 'Dezimal → Hexadezimal', topic: 'Zahlensysteme', fn(r) {
  const n = r.int(40, 1000), h = hexs(n);
  const steps = []; let q = n;
  while (q > 0) { steps.push(`${q} : 16 = ${Math.floor(q / 16)} Rest ${q % 16}${q % 16 > 9 ? ' (=' + hexs(q % 16) + ')' : ''}`); q = Math.floor(q / 16); }
  return { pts: 3, ph: 'z. B. 1A4',
    prompt: `Wandle <b>${n}</b> (dezimal) in das Hexadezimalsystem um.`,
    check: (s) => { const c = stripHex(s); return /^[0-9A-F]+$/.test(c) && parseInt(c, 16) === n; },
    solution: `<b>${h}</b><br>Rechenweg (Reste von unten nach oben lesen):<br>${steps.join('<br>')}` };
} };

EVP.hex2dez = { label: 'Hexadezimal → Dezimal', topic: 'Zahlensysteme', fn(r) {
  const len = r.pick([2, 3]), n = r.int(32, Math.pow(16, len) - 1), h = hexs(n, len);
  const terms = h.split('').map((d, i) => `${parseInt(d, 16)}·${Math.pow(16, len - 1 - i)}`).join(' + ');
  return { pts: 3, ph: 'Dezimalzahl',
    prompt: `Wandle <b>${h}</b> (hexadezimal) in eine Dezimalzahl um.`,
    check: (s) => near(s, n),
    solution: `<b>${n}</b><br>Rechenweg: ${terms} = ${n}.` };
} };

EVP.zkDez2Bin = { label: 'Zweierkomplement: Dezimal → Dual (8 Bit)', topic: 'Zweierkomplement', fn(r) {
  const neg = r.next() < 0.75, m = r.int(2, 127), n = neg ? -m : m, ans = twos(n, 8);
  const sol = neg
    ? `<b>${grp(ans)}</b><br>Rechenweg: |${n}| = ${m} = ${grp(bin(m, 8))} → alle Bits invertieren: ${grp(invert(bin(m, 8)))} → +1: <b>${grp(ans)}</b>.`
    : `<b>${grp(ans)}</b><br>Positive Zahlen werden wie gewohnt dargestellt, nur auf 8 Stellen mit führenden Nullen aufgefüllt (Vorzeichenbit = 0).`;
  return { pts: 3, ph: '8 Bit, z. B. 1011 0011',
    prompt: `Stelle <b>${n}</b> als 8-Bit-Zahl im <b>Zweierkomplement</b> dar.`,
    check: (s) => cleanBits(s) === ans, solution: sol };
} };

EVP.zkMin = { label: 'Zweierkomplement: kleinstmögliche Bitzahl', topic: 'Zweierkomplement', fn(r) {
  let n = 0; while (n === 0) n = r.int(-200, 200);
  let k = 2; while (!(n >= -Math.pow(2, k - 1) && n <= Math.pow(2, k - 1) - 1)) k++;
  const ans = twos(n, k);
  return { pts: 3, ph: 'so viele Bits wie nötig',
    prompt: `Stelle <b>${n}</b> im Zweierkomplement mit der <b>kleinstmöglichen Bitanzahl</b> dar (das Vorzeichenbit zählt mit).`,
    check: (s) => cleanBits(s) === ans,
    solution: `<b>${grp(ans)}</b> (${k} Bit)<br>Bei ${k} Bit reicht der Wertebereich von ${-Math.pow(2, k - 1)} bis ${Math.pow(2, k - 1) - 1}; bei ${k - 1} Bit wäre ${n} nicht darstellbar. ${n < 0 ? 'Betrag ' + bin(-n, k) + ' → invertieren ' + invert(bin(-n, k)) + ' → +1.' : 'Positive Zahl: Betrag binär, vorne eine 0 als Vorzeichenbit.'}` };
} };

EVP.zkBin2Dez = { label: 'Zweierkomplement: Dual → Dezimal (8 Bit)', topic: 'Zweierkomplement', fn(r) {
  const n = r.next() < 0.75 ? r.int(-127, -2) : r.int(2, 127), b = twos(n, 8);
  const sol = n < 0
    ? `<b>${n}</b><br>Weg 1: Vorzeichenbit hat den Stellenwert −128: −128 + ${parseInt(b, 2) - 128} = ${n}.<br>Weg 2: invertieren ${grp(invert(b))} → +1 = ${grp(bin(-n, 8))} = ${-n}, also −${-n}.`
    : `<b>${n}</b><br>Vorzeichenbit 0 → positive Zahl, normal addieren: ${powSum(n)} = ${n}.`;
  return { pts: 3, ph: 'Dezimalzahl (mit Vorzeichen)',
    prompt: `Die 8-Bit-Zahl <b>${grp(b)}</b> steht im Zweierkomplement. Welche Dezimalzahl ist das?`,
    check: (s) => near(s, n), solution: sol };
} };

EVP.zkSub = { label: 'Zweierkomplement: Subtraktion (8 Bit)', topic: 'Zweierkomplement', fn(r) {
  let a = r.int(20, 110), b = r.int(20, 110); if (a === b) b += 3;
  const res = a - b, ans = twos(res, 8), nb = twos(-b, 8), sum = parseInt(bin(a, 8), 2) + parseInt(nb, 2);
  return { pts: 4, ph: '8 Bit, z. B. 1110 0100',
    prompt: `Berechne <b>${a} − ${b}</b> im 8-Bit-Zweierkomplement, indem du ${a} + (−${b}) addierst. Gib das Ergebnis <b>dual</b> an.`,
    check: (s) => cleanBits(s) === ans,
    solution: `<b>${grp(ans)}</b> (= ${res})<br>${a} = ${grp(bin(a, 8))}<br>−${b} = ${grp(nb)} (invertieren, +1)<br>Summe = ${sum > 255 ? '1 ' : ''}${grp(ans)}${sum > 255 ? ' → der Übertrag ganz links wird verworfen' : ''}.` };
} };

EVP.zkRange = { label: 'Zweierkomplement: Wertebereich', topic: 'Zweierkomplement', fn(r) {
  const k = r.int(3, 12), big = r.next() < 0.5, v = big ? Math.pow(2, k - 1) - 1 : -Math.pow(2, k - 1);
  return { pts: 2, ph: 'Dezimalzahl',
    prompt: `Welche ${big ? '<b>größte</b>' : '<b>kleinste</b>'} Zahl lässt sich mit <b>${k} Bit</b> im Zweierkomplement darstellen?`,
    check: (s) => near(s, v),
    solution: `<b>${v}</b><br>Wertebereich bei ${k} Bit: −2<sup>${k - 1}</sup> … 2<sup>${k - 1}</sup> − 1 = ${-Math.pow(2, k - 1)} … ${Math.pow(2, k - 1) - 1}.` };
} };

EVP.bitsNeeded = { label: 'Benötigte Bits', topic: 'Bits & Bytes', fn(r) {
  const pool = [['die 7 Wochentage', 7], ['die 12 Monate', 12], ['die 26 Buchstaben des Alphabets', 26], ['100 verschiedene Statuswerte', 100],
    ['365 Tage eines Jahres', 365], ['1 000 Artikelnummern', 1000], ['die 16 Hex-Ziffern', 16], ['4 000 Postleitzahlen', 4000], ['200 Ländercodes', 200], ['1 Million Kundennummern', 1000000]];
  const [txt, N] = r.pick(pool); let k = 0; while (Math.pow(2, k) < N) k++;
  return { pts: 3, ph: 'Anzahl Bit',
    prompt: `Wie viele Bit braucht man <b>mindestens</b>, um ${txt} zu codieren?`,
    check: (s) => near(s, k),
    solution: `<b>${k} Bit</b><br>2<sup>${k - 1}</sup> = ${Math.pow(2, k - 1).toLocaleString('de-DE')} ist zu wenig, 2<sup>${k}</sup> = ${Math.pow(2, k).toLocaleString('de-DE')} reicht für ${N.toLocaleString('de-DE')} Werte.` };
} };

EVP.prefix = { label: 'SI- und Binärpräfixe umrechnen', topic: 'Bits & Bytes', fn(r) {
  const kind = r.int(1, 5);
  if (kind === 5) {
    const [gb, ans] = r.pick([[250, 232.83], [500, 465.66], [1000, 931.32], [2000, 1862.65]]);
    return { pts: 3, ph: 'GiB (gerundet)',
      prompt: `Auf einer Festplatte steht laut Hersteller <b>${gb.toLocaleString('de-DE')} GB</b> (SI-Präfix, 1 GB = 10<sup>9</sup> Byte). Wie viele <b>GiB</b> (1 GiB = 2<sup>30</sup> Byte) zeigt das Betriebssystem ungefähr an? (±1 wird akzeptiert)`,
      check: (s) => near(s, ans, 1),
      solution: `<b>≈ ${fmtNum(ans, 2)} GiB</b><br>${gb} · 10<sup>9</sup> Byte ÷ 2<sup>30</sup> (= 1 073 741 824) ≈ ${fmtNum(ans, 2)}. Darum wirkt die Platte „kleiner“ als beworben.` };
  }
  const si = r.next() < 0.5, f = si ? 1000 : 1024;
  const units = si ? ['kB', 'MB', 'GB', 'TB'] : ['KiB', 'MiB', 'GiB', 'TiB'];
  const i = r.int(1, 3), v = r.int(2, 9);
  if (kind <= 3) { // große Einheit -> kleine
    return { pts: 2, ph: 'Zahl',
      prompt: `Rechne um: <b>${v} ${units[i]}</b> = ? ${units[i - 1]}`,
      check: (s) => near(s, v * f),
      solution: `<b>${(v * f).toLocaleString('de-DE')}</b><br>Eine Stufe tiefer heißt ·${f.toLocaleString('de-DE')} (${si ? 'SI: 10³' : 'Binär: 2¹⁰'}): ${v} · ${f.toLocaleString('de-DE')} = ${(v * f).toLocaleString('de-DE')}.` };
  }
  return { pts: 2, ph: 'Zahl',
    prompt: `Rechne um: <b>${(v * f).toLocaleString('de-DE')} ${units[i - 1]}</b> = ? ${units[i]}`,
    check: (s) => near(s, v),
    solution: `<b>${v}</b><br>Eine Stufe höher heißt ÷${f.toLocaleString('de-DE')}: ${(v * f).toLocaleString('de-DE')} ÷ ${f.toLocaleString('de-DE')} = ${v}.` };
} };

EVP.transfer = { label: 'Datenübertragung', topic: 'Bits & Bytes', fn(r) {
  const kind = r.int(1, 3);
  if (kind === 1) {
    let size, rate, t;
    do { size = r.pick([50, 100, 200, 250, 400, 500, 600, 1000]); rate = r.pick([10, 20, 25, 40, 50, 80, 100, 200]); t = size * 8 / rate; } while (Math.abs(t * 10 - Math.round(t * 10)) > 1e-9);
    return { pts: 3, ph: 'Sekunden',
      prompt: `Eine Datei mit <b>${size} MB</b> wird mit <b>${rate} Mbit/s</b> übertragen. Wie lange dauert das (in Sekunden)?`,
      check: (s) => near(s, t, 0.05),
      solution: `<b>${fmtNum(t, 1)} s</b><br>Erst Byte in Bit: ${size} MB · 8 = ${size * 8} Mbit. Dann t = Datenmenge ÷ Rate = ${size * 8} Mbit ÷ ${rate} Mbit/s = ${fmtNum(t, 1)} s.` };
  }
  if (kind === 2) {
    const rate = r.pick([8, 16, 40, 80, 100, 200]), t = r.pick([10, 20, 30, 60, 120]), size = rate * t / 8;
    return { pts: 3, ph: 'MB',
      prompt: `Eine Leitung überträgt <b>${rate} Mbit/s</b>. Wie viele <b>MB</b> sind nach <b>${t} s</b> angekommen?`,
      check: (s) => near(s, size, 0.01),
      solution: `<b>${fmtNum(size, 2)} MB</b><br>Datenmenge = Rate · Zeit = ${rate} Mbit/s · ${t} s = ${rate * t} Mbit; geteilt durch 8 ergibt ${fmtNum(size, 2)} MB.` };
  }
  const size = r.pick([50, 100, 250, 500]), t = r.pick([5, 10, 20, 40, 50]), rate = size * 8 / t;
  return { pts: 3, ph: 'Mbit/s',
    prompt: `<b>${size} MB</b> wurden in <b>${t} s</b> übertragen. Wie hoch war die Datenübertragungsrate (in Mbit/s)?`,
    check: (s) => near(s, rate, 0.01),
    solution: `<b>${fmtNum(rate, 2)} Mbit/s</b><br>${size} MB · 8 = ${size * 8} Mbit; Rate = ${size * 8} Mbit ÷ ${t} s = ${fmtNum(rate, 2)} Mbit/s.` };
} };

EVP.ascii = { label: 'ASCII-Code', topic: 'Codes', fn(r) {
  const k = r.int(1, 3), code = r.int(66, 90), ch = String.fromCharCode(code);
  const hint = ' (Hilfe: „A“ = 65 = 0100 0001)';
  if (k === 1) return { pts: 2, ph: 'Dezimalzahl', prompt: `Wie lautet der ASCII-Code (dezimal) des Zeichens <b>„${ch}“</b>?${hint}`,
    check: (s) => near(s, code), solution: `<b>${code}</b><br>„${ch}“ ist der ${code - 64}. Buchstabe, also 64 + ${code - 64} = ${code}.` };
  if (k === 2) return { pts: 2, ph: 'ein Zeichen', prompt: `Welches Zeichen gehört zum ASCII-Code <b>${code}</b>?${hint}`,
    check: (s) => String(s).replace(/["„“'‚‘]/g, '').trim().toUpperCase() === ch, solution: `<b>${ch}</b><br>65 = A, daher ${code} = A + ${code - 65} = ${ch}.` };
  return { pts: 2, ph: '8 Bit', prompt: `Gib den ASCII-Code von <b>„${ch}“</b> als 8-Bit-Dualzahl an.${hint}`,
    check: (s) => { const c = cleanBits(s); return /^[01]{7,8}$/.test(c) && parseInt(c, 2) === code; },
    solution: `<b>${grp(bin(code, 8))}</b><br>${code} = ${powSum(code)} (Hex: ${hexs(code)}).` };
} };

EVP.parity = { label: 'Parität', topic: 'Codes', fn(r) {
  const k = r.int(1, 3), data = bin(r.int(1, 127), 7), ones = data.split('').filter((c) => c === '1').length;
  if (k <= 2) {
    const even = k === 1, bit = even ? ones % 2 : (ones + 1) % 2;
    return { pts: 3, ph: '0 oder 1',
      prompt: `Bilde das Paritätsbit für die 7 Datenbits <b>${data}</b> bei <b>${even ? 'gerader' : 'ungerader'}</b> Parität.`,
      check: (s) => String(s).trim() === String(bit),
      solution: `<b>${bit}</b><br>Die Daten enthalten ${ones} Einsen. Bei ${even ? 'gerader' : 'ungerader'} Parität muss die Gesamtzahl der Einsen (inklusive Paritätsbit) ${even ? 'gerade' : 'ungerade'} sein → Paritätsbit ${bit}; Ergebnis ${data}${bit}.` };
  }
  const ok = r.next() < 0.5; let byte = data + String(ones % 2);
  if (!ok) { const p = r.int(0, 7); byte = byte.slice(0, p) + (byte[p] === '0' ? '1' : '0') + byte.slice(p + 1); }
  const total = byte.split('').filter((c) => c === '1').length;
  return { pts: 3, ph: 'ja oder nein',
    prompt: `Es wird <b>gerade Parität</b> verwendet. Das letzte Bit ist das Paritätsbit. Wurde das Byte <b>${grp(byte)}</b> fehlerfrei übertragen? (ja/nein)`,
    check: (s) => { const t = String(s).trim().toLowerCase(); return ok ? /^(ja|fehlerfrei|ok)$/.test(t) : /^(nein|fehler|fehlerhaft)$/.test(t); },
    solution: `<b>${ok ? 'Ja (kein Fehler erkennbar)' : 'Nein (Fehler erkannt)'}</b><br>Das Byte enthält ${total} Einsen, das ist ${total % 2 === 0 ? 'gerade' : 'ungerade'} → ${ok ? 'Parität stimmt.' : 'Parität verletzt, also mindestens ein Bit ist gekippt.'}` };
} };

EVP.image = { label: 'Bildcodierung / Speicherbedarf', topic: 'Codes', fn(r) {
  const k = r.int(1, 4);
  if (k === 4) { const d = r.pick([1, 2, 4, 8, 16]);
    return { pts: 2, ph: 'Anzahl Farben', prompt: `Wie viele verschiedene Farben lassen sich mit einer Farbtiefe von <b>${d} Bit</b> pro Pixel darstellen?`,
      check: (s) => near(s, Math.pow(2, d)), solution: `<b>${Math.pow(2, d).toLocaleString('de-DE')}</b><br>Mit ${d} Bit gibt es 2<sup>${d}</sup> Kombinationen.` }; }
  const [w, h] = r.pick([[8, 8], [16, 16], [64, 64], [100, 100], [640, 480], [800, 600]]), d = r.pick([1, 8, 24]), bytes = w * h * d / 8;
  return { pts: 3, ph: 'Byte',
    prompt: `Ein unkomprimiertes Bild hat <b>${w} × ${h} Pixel</b> bei einer Farbtiefe von <b>${d} Bit</b>. Wie groß ist es in <b>Byte</b>?`,
    check: (s) => near(s, bytes),
    solution: `<b>${bytes.toLocaleString('de-DE')} Byte</b><br>Pixelanzahl ${w} · ${h} = ${(w * h).toLocaleString('de-DE')}; Bits gesamt ${(w * h).toLocaleString('de-DE')} · ${d} = ${(w * h * d).toLocaleString('de-DE')}; geteilt durch 8 = ${bytes.toLocaleString('de-DE')} Byte.` };
} };

EVP.protocol = { label: 'Protokoll dekodieren', topic: 'Codes', fn(r) {
  const typ = r.int(1, 15), len = r.int(1, 15), code = r.int(65, 90), ch = String.fromCharCode(code);
  const pkt = bin(typ, 4) + bin(len, 4) + bin(code, 8), ask = r.int(1, 3);
  const spec = 'Aufbau eines 16-Bit-Pakets: Bit 1–4 = Typ (dezimal), Bit 5–8 = Länge (dezimal), Bit 9–16 = Nutzdaten (ein ASCII-Zeichen; „A“ = 65).';
  const q = ask === 1 ? 'den <b>Typ</b> (dezimal)' : ask === 2 ? 'die <b>Länge</b> (dezimal)' : 'das <b>Zeichen</b> in den Nutzdaten';
  return { pts: 3, ph: ask === 3 ? 'ein Zeichen' : 'Dezimalzahl',
    prompt: `${spec}<br>Empfangen wurde: <b>${grp(pkt)}</b>. Wie lautet ${q}?`,
    check: (s) => ask === 1 ? near(s, typ) : ask === 2 ? near(s, len) : String(s).trim().toUpperCase() === ch,
    solution: `<b>${ask === 1 ? typ : ask === 2 ? len : ch}</b><br>Aufteilen: <b>${bin(typ, 4)}</b> | <b>${bin(len, 4)}</b> | <b>${bin(code, 8)}</b> → Typ ${typ}, Länge ${len}, Nutzdaten ${code} = „${ch}“.` };
} };

/* ======================= EVP – LERNHILFE ======================= */
D.lern.evp = [
{ id: 'zs', title: '1 · Zahlensysteme (Dezimal, Dual, Hexadezimal)', open: true, html: `
<div class="box"><b>Stellenwertsystem:</b> Der Wert einer Ziffer ist <b>Ziffer × Basis<sup>Position</sup></b>. Die Position zählt von rechts und beginnt bei 0.
Dezimal hat die Basis 10, Dual (Binär) die Basis 2, Hexadezimal die Basis 16.</div>

<h4>Zweierpotenzen (auswendig bis 2<sup>10</sup>, der Rest hilft)</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Potenz</th><th>2⁰</th><th>2¹</th><th>2²</th><th>2³</th><th>2⁴</th><th>2⁵</th><th>2⁶</th><th>2⁷</th><th>2⁸</th><th>2⁹</th><th>2¹⁰</th></tr></thead>
<tbody><tr><th>Wert</th><td>1</td><td>2</td><td>4</td><td>8</td><td>16</td><td>32</td><td>64</td><td>128</td><td>256</td><td>512</td><td>1024</td></tr></tbody></table></div>
<p class="muted">Weiter: 2¹¹ = 2048 · 2¹² = 4096 · 2¹³ = 8192 · 2¹⁴ = 16384 · 2¹⁵ = 32768 · 2¹⁶ = 65536</p>

<h4>Hex-Tabelle (0 bis 15), vollständig</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Dez</th><th>Dual</th><th>Hex</th><th>Dez</th><th>Dual</th><th>Hex</th></tr></thead><tbody>
<tr><td>0</td><td>0000</td><td>0</td><td>8</td><td>1000</td><td>8</td></tr>
<tr><td>1</td><td>0001</td><td>1</td><td>9</td><td>1001</td><td>9</td></tr>
<tr><td>2</td><td>0010</td><td>2</td><td>10</td><td>1010</td><td><b>A</b></td></tr>
<tr><td>3</td><td>0011</td><td>3</td><td>11</td><td>1011</td><td><b>B</b></td></tr>
<tr><td>4</td><td>0100</td><td>4</td><td>12</td><td>1100</td><td><b>C</b></td></tr>
<tr><td>5</td><td>0101</td><td>5</td><td>13</td><td>1101</td><td><b>D</b></td></tr>
<tr><td>6</td><td>0110</td><td>6</td><td>14</td><td>1110</td><td><b>E</b></td></tr>
<tr><td>7</td><td>0111</td><td>7</td><td>15</td><td>1111</td><td><b>F</b></td></tr></tbody></table></div>

<h4>Die vier Umrechnungen mit Beispiel (alle mit der Zahl 181)</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Richtung</th><th>Vorgehen</th><th>Beispiel</th></tr></thead><tbody>
<tr><td><b>Dual → Dezimal</b></td><td>Stellenwerte der Einsen addieren</td><td>1011 0101 = 128 + 32 + 16 + 4 + 1 = <b>181</b></td></tr>
<tr><td><b>Dezimal → Dual</b></td><td>Von der größten passenden Zweierpotenz abwärts: passt sie, dann 1 schreiben und abziehen, sonst 0.<br><i>Alternative:</i> immer durch 2 teilen, Reste von unten nach oben lesen.</td>
<td>181 − 128 = 53 (1) · 64 passt nicht (0) · 53 − 32 = 21 (1) · 21 − 16 = 5 (1) · 8 passt nicht (0) · 5 − 4 = 1 (1) · 2 passt nicht (0) · 1 (1) → <b>1011 0101</b></td></tr>
<tr><td><b>Dual → Hex</b></td><td>Von rechts in 4er-Gruppen (Tetraden) teilen, jede Gruppe ergibt eine Hex-Ziffer. Links mit Nullen auffüllen.</td><td>1011 | 0101 → B | 5 = <b>B5</b></td></tr>
<tr><td><b>Hex → Dual</b></td><td>Jede Hex-Ziffer einzeln in 4 Bit schreiben</td><td>B5 → 1011 | 0101</td></tr>
<tr><td><b>Dezimal → Hex</b></td><td>Immer durch 16 teilen, Reste (als Hex-Ziffer) von unten nach oben</td><td>181 : 16 = 11 Rest 5 → 11 : 16 = 0 Rest 11 (B) → <b>B5</b></td></tr>
<tr><td><b>Hex → Dezimal</b></td><td>Jede Ziffer × 16<sup>Position</sup></td><td>B5 = 11 · 16 + 5 = <b>181</b></td></tr>
</tbody></table></div>

<div class="box"><b>Warum Hex in der Informatik?</b> Eine Hex-Ziffer entspricht genau 4 Bit, ein Byte also genau 2 Hex-Ziffern. Binärzahlen werden dadurch <b>kurz und gut lesbar</b>, und die Umrechnung Dual ↔ Hex geht ohne Rechnen. Typische Einsatzorte: Farbcodes (#FF8800), MAC-Adressen, Speicheradressen, Fehlercodes.</div>
<div class="warn"><b>Typische Fehler:</b> Tetraden von links statt von rechts bilden · „A“ bis „F“ mit 11 bis 16 statt 10 bis 15 belegen · beim Dezimal-Dual-Weg eine Zweierpotenz überspringen.</div>`},

{ id: 'bb', title: '2 · Bits & Bytes, Präfixe, Datenübertragung', html: `
<div class="box"><b>1 Byte = 8 Bit.</b> Mit <b>n Bit</b> lassen sich <b>2ⁿ verschiedene Werte</b> darstellen. Ohne Vorzeichen reichen 8 Bit von 0 bis 255.</div>

<h4>Wie viele Bit brauche ich für N Zustände?</h4>
<p>Gesucht ist das <b>kleinste k mit 2<sup>k</sup> ≥ N</b>. Beispiel: 100 Zustände → 2⁶ = 64 ist zu klein, 2⁷ = 128 reicht → <b>7 Bit</b>. Bei genau einer Zweierpotenz (z. B. 16 Zustände) reicht k = 4.</p>

<h4>SI-Präfixe und Binärpräfixe</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>SI (Zehnerpotenz)</th><th>Wert</th><th>Binär (Zweierpotenz)</th><th>Wert</th></tr></thead><tbody>
<tr><td>kilo (kB)</td><td>10³ = 1 000</td><td>Kibi (KiB)</td><td>2¹⁰ = 1 024</td></tr>
<tr><td>Mega (MB)</td><td>10⁶</td><td>Mebi (MiB)</td><td>2²⁰ = 1 048 576</td></tr>
<tr><td>Giga (GB)</td><td>10⁹</td><td>Gibi (GiB)</td><td>2³⁰</td></tr>
<tr><td>Tera (TB)</td><td>10¹²</td><td>Tebi (TiB)</td><td>2⁴⁰</td></tr></tbody></table></div>
<p><b>Umrechnen:</b> pro Stufe mit 1 000 (SI) bzw. 1 024 (binär) malnehmen oder teilen. SI und binär dürfen nicht gemischt werden: 1 GiB ≠ 1 GB.</p>
<div class="box"><b>Warum zeigt der PC weniger Speicher an?</b> Der Hersteller rechnet SI (1 TB = 10¹² Byte). Das Betriebssystem teilt durch 1024er-Potenzen: 10¹² ÷ 2³⁰ ≈ <b>931 GiB</b>. Windows schreibt dafür oft trotzdem „GB“.</div>

<h4>Datenübertragung</h4>
<div class="box"><b>t = Datenmenge ÷ Übertragungsrate</b> (Rate = Datenmenge pro Zeit).<br>
<b>Vorher die Einheiten angleichen:</b> Raten stehen in <b>Bit</b>/s (Mbit/s), Dateien in <b>Byte</b> (MB). 1 Byte = 8 Bit, also <b>1 MB/s = 8 Mbit/s</b>.</div>
<p>Beispiel: 500 MB über 100 Mbit/s → 500 · 8 = 4 000 Mbit → 4 000 ÷ 100 = <b>40 s</b>.<br>
Umgestellt: Datenmenge = Rate · Zeit, Rate = Datenmenge ÷ Zeit.</p>
<div class="warn"><b>Typische Fehler:</b> Großes B (Byte) und kleines b (Bit) verwechseln · MB direkt durch Mbit/s teilen, ohne mal 8 · SI- mit Binärpräfixen mischen.</div>`},

{ id: 'co', title: '3 · Codes: ASCII, Parität, Protokolle, Bilder', html: `
<h4>ASCII</h4>
<p>7-Bit-Code mit 128 Zeichen (0 bis 127), erweitert auf 8 Bit mit 256 Zeichen. Merkpunkte reichen, den Rest zählst du ab:</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Zeichen</th><th>Dezimal</th><th>Hex</th><th>Dual (8 Bit)</th></tr></thead><tbody>
<tr><td>Leerzeichen</td><td>32</td><td>20</td><td>0010 0000</td></tr>
<tr><td>„0“ bis „9“</td><td>48 bis 57</td><td>30 bis 39</td><td>„0“ = 0011 0000</td></tr>
<tr><td>„A“ bis „Z“</td><td>65 bis 90</td><td>41 bis 5A</td><td>„A“ = 0100 0001</td></tr>
<tr><td>„a“ bis „z“</td><td>97 bis 122</td><td>61 bis 7A</td><td>„a“ = 0110 0001</td></tr></tbody></table></div>
<p><b>Klein = Groß + 32</b> (genau ein Bit unterscheidet sich). Beispiel „E“: 65 + 4 = 69. Der Buchstabe ist der 5. des Alphabets, also 64 + 5.</p>

<h4>Parität</h4>
<div class="box">Ein <b>Paritätsbit</b> wird an die Daten angehängt. <b>Gerade Parität:</b> die Gesamtzahl der Einsen (inklusive Paritätsbit) ist gerade. <b>Ungerade Parität:</b> sie ist ungerade.</div>
<p><b>Bilden:</b> Einsen zählen, dann das Bit so setzen, dass die Regel stimmt. Beispiel „a“ = 110 0001 hat 3 Einsen, bei gerader Parität kommt eine 1 dazu: 1100 0011.<br>
<b>Prüfen:</b> Einsen im ganzen empfangenen Byte zählen. Passt die Regel, ist kein Fehler erkennbar; passt sie nicht, ist mindestens ein Bit gekippt.</p>
<div class="warn"><b>Grenzen:</b> erkennt <b>1-Bit-Fehler</b> (allgemein eine ungerade Zahl von Fehlern), erkennt <b>keine 2-Bit-Fehler</b>, kann den Fehler weder lokalisieren noch korrigieren.</div>

<h4>Protokolle dekodieren</h4>
<p>Bei Dekodierungsaufgaben bekommst du eine <b>Anleitung</b> (Feldlängen und Bedeutung). Vorgehen: 1. Bitfolge nach den Feldlängen <b>aufteilen</b>, 2. jedes Feld <b>einzeln</b> nach Vorschrift umrechnen (dezimal, Hex, ASCII), 3. Ergebnis zusammensetzen.</p>
<p>Beispiel Paket (Typ 4 Bit | Länge 4 Bit | Zeichen 8 Bit): <code>0011 0001 0100 0100</code> → Typ 0011 = 3, Länge 0001 = 1, Zeichen 0100 0100 = 68 = „D“.</p>
<p>Beispiel IPv4-Adresse: 32 Bit = vier Bytes, jeweils dezimal und mit Punkt geschrieben. <code>C0 A8 01 0A</code> (Hex) → 192 . 168 . 1 . 10, denn C0 = 12·16 = 192, A8 = 10·16 + 8 = 168.</p>

<h4>Bilder codieren</h4>
<div class="box">Ein Bild ist ein Raster aus <b>Pixeln</b>. Jeder Pixel speichert einen Farbwert mit der <b>Farbtiefe</b> (Bit pro Pixel).<br>
<b>Speicherbedarf = Breite × Höhe × Farbtiefe ÷ 8</b> (in Byte, unkomprimiert). <b>Anzahl Farben = 2<sup>Farbtiefe</sup></b>.</div>
<div class="scroll"><table class="tbl"><thead><tr><th>Farbtiefe</th><th>Farben</th><th>Typisch</th></tr></thead><tbody>
<tr><td>1 Bit</td><td>2</td><td>Schwarz/Weiß</td></tr><tr><td>8 Bit</td><td>256</td><td>Graustufen oder Farbpalette</td></tr>
<tr><td>24 Bit</td><td>ca. 16,7 Mio.</td><td>True Color: 3 · 8 Bit für Rot, Grün, Blau</td></tr></tbody></table></div>
<p>Beispiel: 1920 × 1080 Pixel mit 24 Bit = 2 073 600 · 24 ÷ 8 = 6 220 800 Byte ≈ <b>6,2 MB</b>.<br>
Schwarz/Weiß-Bild als Hex-Zeilen: jede Hex-Ziffer sind 4 Pixel (1 = schwarz, 0 = weiß, sofern in der Aufgabe so festgelegt). Aus <code>3C</code> wird 0011 1100.</p>
<p class="muted">Hinweis: Zur Aufgabe AB S. 278/18 habe ich nur den Titel gesehen. Bildaufgaben immer nach der Anleitung der Aufgabe lösen.</p>`},

{ id: 'zk', title: '4 · Zweierkomplement (negative Zahlen)', html: `
<div class="box"><b>Zweierkomplement</b> stellt negative ganze Zahlen dar. Das erste Bit (MSB) ist das <b>Vorzeichenbit</b>: 0 = positiv oder null, 1 = negativ. <b>Wichtig:</b> Die Bitbreite muss feststehen (meist 8 Bit), sonst ist die Zahl nicht eindeutig.</div>

<h4>Wertebereich bei n Bit: −2<sup>n−1</sup> … 2<sup>n−1</sup> − 1</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Bits</th><th>kleinste Zahl</th><th>größte Zahl</th><th>Anzahl Werte</th></tr></thead><tbody>
<tr><td>4</td><td>−8</td><td>+7</td><td>16</td></tr><tr><td>8</td><td>−128</td><td>+127</td><td>256</td></tr><tr><td>16</td><td>−32 768</td><td>+32 767</td><td>65 536</td></tr></tbody></table></div>
<p>Es gibt eine negative Zahl mehr als positive, weil die Null auf der positiven Seite liegt.</p>

<h4>Negative Zahl bilden (drei Schritte)</h4>
<ol><li>Betrag als Dualzahl mit allen n Stellen schreiben (links mit Nullen füllen).</li><li><b>Alle Bits invertieren</b> (0 wird 1, 1 wird 0). Das ist das Einerkomplement.</li><li><b>1 addieren</b> → Zweierkomplement.</li></ol>
<p>Beispiel aus dem Unterricht, −77 mit 8 Bit: 77 = 0100 1101 → invertiert 1011 0010 → +1 = <b>1011 0011</b>. <br>
Zum Vergleich: Vorzeichen-Betrag ergäbe 1100 1101, das Einerkomplement 1011 0010. Beide haben zwei Nullen (+0 und −0) und rechnen schlechter, das Zweierkomplement hat nur eine Null.</p>

<h4>Zweierkomplement-Zahl lesen</h4>
<p><b>Weg 1:</b> Das MSB hat den <b>negativen Stellenwert −2<sup>n−1</sup></b>, alle anderen positiv. 1011 0011 = −128 + 32 + 16 + 2 + 1 = <b>−77</b>.<br>
<b>Weg 2:</b> Ist das MSB 1: invertieren, +1, Ergebnis ist der Betrag, davor ein Minus.</p>

<h4>Subtraktion = Addition der negativen Zahl</h4>
<p>a − b wird zu a + (−b). So braucht der Prozessor nur <b>ein Rechenwerk</b> (Addierer). Ein <b>Übertrag aus der höchsten Stelle wird verworfen</b>.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Beispiel</th><th>Rechnung (8 Bit)</th></tr></thead><tbody>
<tr><td>10 + (−3) (Folie)</td><td>0000 1010 + 1111 1101 = 1 0000 0111 → Übertrag weg → 0000 0111 = <b>+7</b></td></tr>
<tr><td>34 − 62</td><td>34 = 0010 0010 · 62 = 0011 1110 → −62 = 1100 0010<br>0010 0010 + 1100 0010 = 1110 0100 = −128 + 64 + 32 + 4 = <b>−28</b></td></tr></tbody></table></div>

<h4>Überlauf (Overflow)</h4>
<p>Passt das Ergebnis nicht in den Wertebereich, ist es falsch. Beispiel 100 + 50 mit 8 Bit: 0110 0100 + 0011 0010 = 1001 0110 = −106 statt 150. <b>Erkennen:</b> zwei positive Zahlen ergeben ein negatives Ergebnis (oder zwei negative ein positives).</p>

<div class="warn"><b>Typische Fehler:</b> Bitbreite vergessen · die führende 0 (Vorzeichenbit) bei positiven Zahlen weglassen, etwa 30 = 0 1 1 1 1 0 (6 Bit), nicht 11110 · „+1“ vergessen · 1000 0000 ist <b>−128</b> (kein positives Gegenstück) · Übertrag nicht verworfen.</div>

<div class="warn"><b>Achtung beim Tabellenblatt „Vorzeichenbehaftete Dualzahlen“ (Lernfeld 5):</b> Ich habe die Einträge nachgerechnet. Einige stimmen nicht und sollten nicht gelernt werden:
30 → <i>11110</i> (richtig: 011110) · 103 → <i>10011001</i> (das ist −103; richtig: 0110 0111) · 222 → <i>11011110</i> (richtig: 0 1101 1110) · 240 für 1000 1000 (das ist −120) · −239 für 1001 0001 (das ist −111) · 800 → <i>1100100000</i> (richtig: 01100100000) · −111 für 1111 1011 1010 1001 (das ist −1111) · außerdem passt die Zeile 1 343 243 nicht zum Dualwert daneben (der ist 671 627). Die übrigen Zeilen habe ich geprüft, sie stimmen.</div>

<h4>Bit-Spielwiese</h4>
<p>Klicke die Bits an und beobachte, wie sich die Werte ändern. Das MSB (ganz links) hat im Zweierkomplement den Stellenwert −128.</p>
<div id="bitplay" class="bitplay"></div>`}
];

/* ======================= EVP – KARTEIKARTEN ======================= */
D.cards.evp = [
{ t: 'Zahlensysteme', q: 'Wie ist ein Stellenwertsystem aufgebaut?', a: 'Wert einer Ziffer = Ziffer × Basis<sup>Position</sup> (Position von rechts, ab 0). Dezimal: Basis 10, Dual: 2, Hex: 16.' },
{ t: 'Zahlensysteme', q: 'Welche Ziffern gibt es im Hexadezimalsystem?', a: '0 bis 9 und A bis F. A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.' },
{ t: 'Zahlensysteme', q: 'Warum nutzt die Informatik das Hexadezimalsystem?', a: 'Eine Hex-Ziffer = genau 4 Bit, ein Byte = 2 Hex-Ziffern. Kurz, gut lesbar, Umrechnung Dual ↔ Hex ohne Rechnen.' },
{ t: 'Zahlensysteme', q: 'Zweierpotenzen 2⁰ bis 2¹⁰?', a: '1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024' },
{ t: 'Zahlensysteme', q: 'Wie wandelt man Dezimal in Dual um?', a: 'Von der größten passenden Zweierpotenz abwärts: passt sie → 1 und abziehen, sonst 0. Oder: durch 2 teilen, Reste von unten nach oben lesen.' },
{ t: 'Zahlensysteme', q: 'Wie wandelt man Dual in Hex um?', a: 'Von rechts in 4er-Gruppen teilen (links mit Nullen auffüllen), jede Gruppe ergibt eine Hex-Ziffer. 1011 0101 → B5.' },
{ t: 'Zahlensysteme', q: 'Wie wandelt man Dezimal in Hex um?', a: 'Immer durch 16 teilen, die Reste (als Hex-Ziffer) von unten nach oben lesen. 181 : 16 = 11 Rest 5 → B5. Oder über Dual.' },
{ t: 'Zahlensysteme', q: '1010 1111 (dual) in Hex?', a: 'AF (1010 = A, 1111 = F)' },
{ t: 'Zahlensysteme', q: 'Größter Wert mit n Bit (ohne Vorzeichen)?', a: '2ⁿ − 1. Bei 8 Bit also 255, bei 16 Bit 65 535.' },
{ t: 'Zahlensysteme', q: 'FF (hex) dezimal?', a: '255 = 15 · 16 + 15' },
{ t: 'Bits & Bytes', q: 'Wie viele Bit hat ein Byte, wie viele Werte kann es darstellen?', a: '8 Bit, 256 Werte (0 bis 255 ohne Vorzeichen).' },
{ t: 'Bits & Bytes', q: 'Wie viele Bit brauche ich für N Zustände?', a: 'Kleinstes k mit 2<sup>k</sup> ≥ N. Beispiel 100 Zustände → 7 Bit (2⁷ = 128).' },
{ t: 'Bits & Bytes', q: 'SI-Präfixe von kilo bis Tera?', a: 'k = 10³, M = 10⁶, G = 10⁹, T = 10¹². Beispiel: 1 kB = 1 000 Byte.' },
{ t: 'Bits & Bytes', q: 'Binärpräfixe von Kibi bis Tebi?', a: 'Ki = 2¹⁰ = 1 024, Mi = 2²⁰, Gi = 2³⁰, Ti = 2⁴⁰. Also 1 KiB = 1 024 Byte.' },
{ t: 'Bits & Bytes', q: 'Warum zeigt Windows bei 1 TB nur ca. 931 GB?', a: 'Hersteller: 1 TB = 10¹² Byte (SI). Betriebssystem teilt durch 2³⁰: 10¹² ÷ 1 073 741 824 ≈ 931 GiB, schreibt aber oft „GB“.' },
{ t: 'Bits & Bytes', q: 'Was ist der Unterschied zwischen b und B, Mbit/s und MB/s?', a: 'b = Bit, B = Byte (8 Bit). 1 MB/s = 8 Mbit/s. Übertragungsraten sind meist in Bit pro Sekunde angegeben.' },
{ t: 'Bits & Bytes', q: 'Was bedeutet die Datenübertragungsrate? Formel für die Zeit?', a: 'Datenmenge pro Zeit (z. B. Mbit/s). t = Datenmenge ÷ Rate. Vorher Einheiten angleichen (Byte → Bit).' },
{ t: 'Bits & Bytes', q: '500 MB bei 100 Mbit/s: Wie lange?', a: '500 · 8 = 4 000 Mbit → 4 000 ÷ 100 = 40 s' },
{ t: 'Codes', q: 'Was ist ASCII?', a: '7-Bit-Code für 128 Zeichen (0 bis 127), erweitert auf 8 Bit mit 256 Zeichen. Er ordnet jedem Zeichen eine Zahl zu.' },
{ t: 'Codes', q: 'ASCII-Anker: A, a, 0, Leerzeichen?', a: '„A“ = 65, „a“ = 97, „0“ = 48, Leerzeichen = 32. Klein = Groß + 32.' },
{ t: 'Codes', q: 'Wie funktioniert ein Paritätsbit?', a: 'Zusatzbit, das die Zahl der Einsen auf gerade (gerade Parität) bzw. ungerade (ungerade Parität) ergänzt – inklusive Paritätsbit gezählt.' },
{ t: 'Codes', q: 'Was kann Parität erkennen, was nicht?', a: 'Erkennt 1-Bit-Fehler (allgemein ungerade Fehlerzahl). Erkennt keine 2-Bit-Fehler, kann nichts lokalisieren und nichts korrigieren.' },
{ t: 'Codes', q: 'Paritätsbit (gerade) für 110 0001?', a: '3 Einsen → es fehlt eine 1 → Paritätsbit 1, Ergebnis 1100 0011.' },
{ t: 'Codes', q: 'Wie dekodiert man ein Protokoll-Paket?', a: 'Nach der Anleitung in Felder aufteilen (Feldlängen), jedes Feld einzeln umrechnen (dezimal, Hex, ASCII), Ergebnis zusammensetzen.' },
{ t: 'Codes', q: 'Aufbau einer IPv4-Adresse?', a: '32 Bit = 4 Bytes, dezimal mit Punkten: 192.168.1.10. In Hex: C0 A8 01 0A.' },
{ t: 'Codes', q: 'Wie wird ein Bild codiert?', a: 'Als Raster aus Pixeln. Jeder Pixel hat einen Farbwert mit Farbtiefe (Bit pro Pixel). Zeilenweise gespeichert.' },
{ t: 'Codes', q: 'Speicherbedarf eines Bildes?', a: 'Breite × Höhe × Farbtiefe ÷ 8 = Byte (unkomprimiert). 800 × 600 × 24 Bit = 1 440 000 Byte.' },
{ t: 'Codes', q: 'Farbtiefen 1, 8, 24 Bit: Farben?', a: '1 Bit: 2 Farben (Schwarz/Weiß). 8 Bit: 256. 24 Bit: ca. 16,7 Mio. (True Color, 3 · 8 Bit RGB). Allgemein 2<sup>Farbtiefe</sup>.' },
{ t: 'Zweierkomplement', q: 'Wozu dient das Zweierkomplement?', a: 'Darstellung negativer ganzer Zahlen. Vorteil: Subtraktion wird zur Addition, ein Rechenwerk genügt, nur eine Null.' },
{ t: 'Zweierkomplement', q: 'Wertebereich bei n Bit im Zweierkomplement?', a: '−2<sup>n−1</sup> bis 2<sup>n−1</sup> − 1. 4 Bit: −8 … 7. 8 Bit: −128 … 127. 16 Bit: −32 768 … 32 767.' },
{ t: 'Zweierkomplement', q: 'Negative Zahl bilden: die drei Schritte?', a: '1. Betrag mit n Stellen als Dualzahl. 2. Alle Bits invertieren. 3. 1 addieren.' },
{ t: 'Zweierkomplement', q: '−77 mit 8 Bit?', a: '77 = 0100 1101 → invertiert 1011 0010 → +1 = 1011 0011.' },
{ t: 'Zweierkomplement', q: 'Wie liest man 1011 0011 als Zweierkomplement?', a: 'MSB hat Stellenwert −128: −128 + 32 + 16 + 2 + 1 = −77. Oder invertieren + 1 = 0100 1101 = 77, also −77.' },
{ t: 'Zweierkomplement', q: 'Wie subtrahiert man im Zweierkomplement?', a: 'a − b = a + (−b). Den Übertrag aus der höchsten Stelle verwerfen. Beispiel: 10 + (−3) = 0000 1010 + 1111 1101 = (1) 0000 0111 = 7.' },
{ t: 'Zweierkomplement', q: 'Was ist ein Überlauf (Overflow) und woran erkennt man ihn?', a: 'Ergebnis liegt außerhalb des Wertebereichs. Zwei positive Zahlen ergeben ein negatives Ergebnis (oder umgekehrt). 100 + 50 mit 8 Bit = −106.' },
{ t: 'Zweierkomplement', q: 'Was ist 1000 0000 im 8-Bit-Zweierkomplement?', a: '−128, die kleinste Zahl. Sie hat kein positives Gegenstück (+128 passt nicht in 8 Bit).' },
{ t: 'Zweierkomplement', q: 'Drei Darstellungen von −77: Vorzeichen-Betrag, Einerkomplement, Zweierkomplement?', a: 'Vorzeichen-Betrag: 1100 1101 · Einerkomplement: 1011 0010 · Zweierkomplement: 1011 0011. Nur das Zweierkomplement hat eine einzige Null.' },
{ t: 'Zweierkomplement', q: 'Warum ist die Bitbreite beim Zweierkomplement so wichtig?', a: 'Ohne feste Breite ist das Vorzeichenbit nicht eindeutig. 30 = 011110 (6 Bit) oder 0001 1110 (8 Bit), aber nie 11110 (das wäre −2).' }
];

/* ======================= EVP – QUIZ (Multiple Choice) ======================= */
D.mc.evp = [
{ t: 'Zahlensysteme', q: 'Wie viele Bit entsprechen einer Hex-Ziffer?', o: ['4', '2', '8', '16'], a: 0, w: '16 = 2⁴, also genügen 4 Bit für eine Hex-Ziffer.' },
{ t: 'Zahlensysteme', q: 'Wie wandelt man Dual in Hex am einfachsten um?', o: ['Von rechts in 4er-Gruppen teilen', 'Von links in 3er-Gruppen teilen', 'Erst durch 10 teilen', 'Jedes Bit einzeln in eine Hex-Ziffer'], a: 0, w: 'Tetraden von rechts; jede Gruppe ergibt eine Hex-Ziffer.' },
{ t: 'Bits & Bytes', q: 'Was bedeutet 1 KiB?', o: ['1 024 Byte', '1 000 Byte', '1 024 Bit', '1 000 Bit'], a: 0, w: 'Ki = Kibi = 2¹⁰ = 1 024, B = Byte.' },
{ t: 'Bits & Bytes', q: 'Warum zeigt das Betriebssystem bei einer 1-TB-Festplatte nur ca. 931 GB an?', o: ['Hersteller rechnen mit 10er-, das System mit 2er-Potenzen', 'Ein Teil der Platte ist immer defekt', 'Das Dateisystem belegt 7 % pauschal', 'Windows rechnet in Bit statt Byte'], a: 0, w: '10¹² Byte ÷ 2³⁰ ≈ 931 GiB.' },
{ t: 'Bits & Bytes', q: 'Wie viele Mbit/s entsprechen 1 MB/s?', o: ['8', '1', '1 024', '0,125'], a: 0, w: '1 Byte = 8 Bit.' },
{ t: 'Bits & Bytes', q: 'Welche Formel stimmt?', o: ['Zeit = Datenmenge ÷ Rate', 'Zeit = Rate ÷ Datenmenge', 'Zeit = Datenmenge · Rate', 'Zeit = Rate − Datenmenge'], a: 0, w: 'Dividiert man Menge durch Menge pro Zeit, bleibt die Zeit übrig.' },
{ t: 'Codes', q: 'Wie viele Zeichen kennt der 7-Bit-ASCII-Code?', o: ['128', '256', '127', '64'], a: 0, w: '2⁷ = 128 Zeichen (0 bis 127).' },
{ t: 'Codes', q: 'Was kann ein einzelnes Paritätsbit?', o: ['Einzelbitfehler erkennen, aber nicht korrigieren', 'Jeden Fehler erkennen und korrigieren', 'Fehler lokalisieren', 'Nur 2-Bit-Fehler erkennen'], a: 0, w: 'Es erkennt eine ungerade Anzahl gekippter Bits, mehr nicht.' },
{ t: 'Codes', q: 'Was bedeutet eine Farbtiefe von 24 Bit?', o: ['3 Byte pro Pixel (je 8 Bit für Rot, Grün, Blau)', '24 Byte pro Pixel', '24 Farben', '2 Byte pro Pixel'], a: 0, w: '3 · 8 Bit = 24 Bit = 3 Byte, ca. 16,7 Mio. Farben.' },
{ t: 'Codes', q: 'Wie berechnet man den Speicherbedarf eines unkomprimierten Bildes?', o: ['Breite × Höhe × Farbtiefe ÷ 8 (in Byte)', 'Breite + Höhe + Farbtiefe', 'Breite × Höhe ÷ Farbtiefe', 'Farbtiefe² × 8'], a: 0, w: 'Pixelzahl mal Bit pro Pixel, geteilt durch 8 ergibt Byte.' },
{ t: 'Codes', q: 'Eine IPv4-Adresse besteht aus wie vielen Bit?', o: ['32', '16', '64', '8'], a: 0, w: 'Vier Bytes zu je 8 Bit = 32 Bit.' },
{ t: 'Zweierkomplement', q: 'Welchen Wertebereich hat eine 8-Bit-Zahl im Zweierkomplement?', o: ['−128 bis +127', '−127 bis +128', '−255 bis +255', '0 bis 255'], a: 0, w: '−2⁷ bis 2⁷ − 1.' },
{ t: 'Zweierkomplement', q: 'Warum nutzt man das Zweierkomplement?', o: ['Subtraktion wird zur Addition, ein Rechenwerk genügt', 'Weil es weniger Bits braucht', 'Weil es schneller ist als Dualzahlen', 'Es gibt zwei Nullen'], a: 0, w: 'a − b = a + (−b). Außerdem hat es nur eine Null.' },
{ t: 'Zweierkomplement', q: 'Was passiert beim Addieren im Zweierkomplement mit dem Übertrag aus der höchsten Stelle?', o: ['Er wird verworfen', 'Er wird zum Ergebnis addiert', 'Er wird zum Vorzeichenbit', 'Das Ergebnis ist dann ungültig'], a: 0, w: 'Bei 10 + (−3) steht links ein „discarded“-Übertrag; das Ergebnis 0000 0111 = 7 ist richtig.' },
{ t: 'Zweierkomplement', q: 'Welche Zahl steht in 8 Bit als 1000 0000?', o: ['−128', '+128', '−0', '−127'], a: 0, w: 'Nur das MSB ist gesetzt: Stellenwert −128.' }
];

/* ======================= EVP – FREITEXTAUFGABEN (Selbstbewertung) ======================= */
D.self.evp = [
{ t: 'Zahlensysteme', pts: 2, q: 'Erkläre, warum die Informatik das Hexadezimalsystem verwendet.',
  m: 'Eine Hex-Ziffer entspricht genau 4 Bit, ein Byte genau zwei Hex-Ziffern. Dadurch sind lange Binärzahlen kurz und für Menschen lesbar, und die Umrechnung zwischen Dual und Hex geht ohne Rechnen (Tetraden). <i>1 P. für den Zusammenhang 4 Bit ↔ 1 Ziffer, 1 P. für den Nutzen (kurz/lesbar).</i>' },
{ t: 'Bits & Bytes', pts: 2, q: 'Nenne den Unterschied zwischen SI-Präfixen und Binärpräfixen und gib ein Beispiel.',
  m: 'SI-Präfixe sind Zehnerpotenzen (1 kB = 1 000 Byte, 1 GB = 10⁹ Byte), Binärpräfixe Zweierpotenzen (1 KiB = 1 024 Byte, 1 GiB = 2³⁰ Byte). Beispiel: Eine „1 TB“-Platte hat 10¹² Byte und zeigt im Betriebssystem ≈ 931 GiB. <i>1 P. Unterschied, 1 P. Beispiel.</i>' },
{ t: 'Codes', pts: 2, q: 'Was kann ein Paritätsbit erkennen und was nicht?',
  m: 'Erkennt einen Ein-Bit-Fehler (allgemein eine ungerade Anzahl gekippter Bits). Erkennt keine zwei Fehler (gerade Anzahl), kann den Fehler nicht lokalisieren und nicht korrigieren. <i>1 P. erkennt, 1 P. Grenzen.</i>' },
{ t: 'Zweierkomplement', pts: 2, q: 'Nenne zwei Vorteile des Zweierkomplements gegenüber Vorzeichen-Betrag.',
  m: 'Subtraktion wird zur Addition (a − b = a + (−b)), daher genügt ein Rechenwerk. Es gibt nur eine Darstellung der Null (kein +0/−0). Auch das normale Addierwerk funktioniert ohne Sonderbehandlung des Vorzeichens. <i>Je 1 P. für einen genannten Vorteil.</i>' },
{ t: 'Bits & Bytes', pts: 3, q: 'Warum muss man bei Übertragungsaufgaben „MB“ erst in „Mbit“ umrechnen? Zeige es an einem Beispiel mit 250 MB und 100 Mbit/s.',
  m: 'Datenmengen werden meist in Byte, Raten in Bit pro Sekunde angegeben; man kann nur gleiche Einheiten teilen. 250 MB · 8 = 2 000 Mbit, 2 000 Mbit ÷ 100 Mbit/s = <b>20 s</b>. <i>1 P. Begründung, 1 P. ·8, 1 P. Ergebnis.</i>' }
];

/* ======================= EVP – CCNA MODUL 1: HEUTIGE NETZWERKE (Kann-Liste 2.01) ======================= */
D.lern.evp.push({ id: 'ccna1', title: '5 · CCNA Modul 1: Heutige Netzwerke', open: false, html: `
<div class="box"><b>Darum geht es:</b> Aus welchen Bausteinen ein Netzwerk besteht, wie man es zeichnet, welche Netzarten es gibt
und was ein zuverlässiges, sicheres Netzwerk ausmacht. Grundlage ist die Kann-Liste 2.01 in Moodle (Abschluss am 17.11.).</div>

<h4>1. Die drei Bausteine eines Netzwerks</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Baustein</th><th>Was ist das?</th><th>Beispiele</th></tr></thead><tbody>
<tr><td><b>Endgeräte</b> (Hosts)</td><td>Quelle oder Ziel einer Nachricht. Jedes Endgerät hat eine Adresse.</td><td>PC, Laptop, Smartphone, Tablet, Drucker, VoIP-Telefon, Server, Überwachungskamera</td></tr>
<tr><td><b>Zwischengeräte</b> (aktive Netzwerkkomponenten)</td><td>Verbinden Endgeräte miteinander und leiten Daten weiter.</td><td>Switch, Router, WLAN-Router/Access Point, Firewall</td></tr>
<tr><td><b>Netzwerkmedien</b></td><td>Der Kanal, über den die Daten transportiert werden.</td><td>Kupferkabel, Glasfaser, Funk (WLAN)</td></tr>
</tbody></table></div>

<p><b>Client und Server:</b> Ein <b>Server</b> stellt Dienste bereit (z. B. Web-, Mail- oder Dateiserver), ein <b>Client</b> fragt sie an (z. B. der Browser).
Ein Computer kann beides gleichzeitig sein.</p>
<p><b>Peer-to-Peer:</b> Kleine Netze ohne eigenen Server, jeder Rechner ist Client und Server zugleich.
Vorteile: einfach, billig, für einfache Aufgaben (Dateien teilen, Drucker freigeben). Nachteile: keine zentrale Verwaltung, schlecht skalierbar, weniger sicher, langsamer.</p>

<h4>Was Zwischengeräte tun</h4>
<ul>
<li>Signale <b>regenerieren</b> und weitergeben</li>
<li>Wissen, welche <b>Pfade</b> es durch das Netz gibt</li>
<li>Andere Geräte über <b>Fehler</b> und Ausfälle informieren</li>
<li>Bei einem Ausfall Daten über <b>alternative Pfade</b> leiten</li>
<li>Nachrichten nach <b>Priorität</b> einordnen (QoS)</li>
<li>Datenverkehr anhand von <b>Sicherheitsregeln</b> erlauben oder blockieren</li>
</ul>

<h4>Netzwerkmedien im Vergleich</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Medium</th><th>Signal</th><th>Typisch</th></tr></thead><tbody>
<tr><td>Kupfer (Metalldraht)</td><td>elektrische Impulse</td><td>Netzwerkkabel im Büro (Twisted Pair)</td></tr>
<tr><td>Glasfaser</td><td>Lichtimpulse</td><td>große Entfernungen, hohe Geschwindigkeit, unempfindlich gegen Störungen</td></tr>
<tr><td>Drahtlos (Funk)</td><td>elektromagnetische Wellen</td><td>WLAN, Mobilfunk, Satellit</td></tr>
</tbody></table></div>
<p><b>Auswahlkriterien für ein Medium:</b> maximale Entfernung, Umgebung (Störquellen), benötigte Datenmenge und Geschwindigkeit, Kosten für Medium und Installation.</p>

<h4>2. Netzwerke darstellen</h4>
<ul>
<li><b>NIC</b> (Netzwerkkarte): verbindet ein Gerät mit dem Netz</li>
<li><b>Physischer Port:</b> Anschluss an einem Gerät, in den ein Kabel gesteckt wird</li>
<li><b>Schnittstelle</b> (Interface): spezieller Port an einem Zwischengerät, der an ein Netz angeschlossen ist</li>
</ul>
<div class="scroll"><table class="tbl"><thead><tr><th>Physische Topologie</th><th>Logische Topologie</th></tr></thead><tbody>
<tr><td>Zeigt, <b>wo</b> die Geräte stehen und wie die Kabel verlegt sind (Raum, Etage, Gebäude, Schrank).</td>
<td>Zeigt die <b>Geräte, Ports und Adressen</b> (IP-Adressierung), also wie die Daten fließen.</td></tr>
</tbody></table></div>
<p class="muted">Packet Tracer: Physischer Modus = Räume, Racks, Kabel. Logischer Modus = Geräte und Verbindungen.</p>

<h4>3. Arten von Netzwerken</h4>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>LAN (Local Area Network)</th><th>WAN (Wide Area Network)</th></tr></thead><tbody>
<tr><th>Fläche</th><td>kleiner Bereich: Wohnung, Büro, Schule, Gebäude</td><td>große Fläche: Städte, Länder, Kontinente</td></tr>
<tr><th>Verwaltung</th><td>eine Person oder eine Organisation</td><td>meist mehrere Dienstanbieter (ISPs)</td></tr>
<tr><th>Geschwindigkeit</th><td>hohe Bandbreite</td><td>meist langsamer als im LAN</td></tr>
</tbody></table></div>
<ul>
<li><b>Internet:</b> weltweiter Verbund vieler miteinander verbundener Netze. Es gehört niemandem. Organisationen wie IETF, ICANN und IAB entwickeln Standards und verwalten Adressen.</li>
<li><b>Intranet:</b> privates Netz einer Organisation, nur für deren <b>eigene Mitglieder</b> (z. B. Mitarbeiterportal).</li>
<li><b>Extranet:</b> geschützter Zugang für <b>externe Partner</b> (z. B. Lieferanten, Kunden). Beispiele: Lieferantenportal einer Firma, Buchungssystem eines Krankenhauses für Ärzte.</li>
</ul>
<p><b>Internetanschlüsse privat:</b> Kabel, DSL, Mobilfunk, Satellit, Einwahl (Modem).
<b>Geschäftlich:</b> Standleitung (dedizierte Mietleitung), Metro Ethernet, Business DSL, Satellit.</p>

<h4>4. Zuverlässige Netzwerke</h4>
<div class="box"><b>Konvergentes Netzwerk:</b> Daten, Sprache (Telefonie) und Video laufen über <b>ein</b> gemeinsames Netz.
Früher gab es dafür getrennte Netze (Telefonnetz, TV-Netz, Computernetz).</div>
<div class="scroll"><table class="tbl"><thead><tr><th>Merkmal</th><th>Bedeutung</th></tr></thead><tbody>
<tr><td><b>Fehlertoleranz</b></td><td>Bei einem Ausfall läuft das Netz weiter. Dafür braucht es <b>Redundanz</b>, also mehrere Wege. Paketvermittlung schickt Pakete über den jeweils besten Weg.</td></tr>
<tr><td><b>Skalierbarkeit</b></td><td>Das Netz kann wachsen (neue Nutzer, Geräte, Standorte), ohne dass die vorhandenen Dienste schlechter werden.</td></tr>
<tr><td><b>Dienstgüte (QoS)</b></td><td>Bei Überlastung bekommt wichtiger, zeitkritischer Verkehr Vorrang (Sprache, Video vor E-Mail oder Downloads).</td></tr>
<tr><td><b>Sicherheit</b></td><td>Schutz der <b>Infrastruktur</b> (Geräte, Räume) und der <b>Informationen</b>.</td></tr>
</tbody></table></div>
<p><b>Die drei Sicherheitsziele</b> (Merkwort <b>CIA</b>):</p>
<ul>
<li><b>Vertraulichkeit</b> (Confidentiality): Nur Berechtigte dürfen die Daten lesen.</li>
<li><b>Integrität</b> (Integrity): Daten werden auf dem Weg nicht verändert.</li>
<li><b>Verfügbarkeit</b> (Availability): Berechtigte kommen jederzeit an Daten und Dienste.</li>
</ul>

<h4>5. Netzwerktrends</h4>
<ul>
<li><b>BYOD</b> (Bring Your Own Device): eigene Geräte im Firmen- oder Schulnetz</li>
<li><b>Online-Zusammenarbeit:</b> gemeinsam an Dokumenten arbeiten, z. B. Teams oder Moodle</li>
<li><b>Videokommunikation:</b> Videokonferenzen und -anrufe</li>
<li><b>Cloud Computing:</b> Daten und Programme liegen im Rechenzentrum statt auf dem eigenen Gerät. Arten: öffentlich (Public), privat (Private), hybrid, Community-Cloud.</li>
<li><b>Smart Home:</b> vernetzte Geräte im Haushalt (Heizung, Licht, Kühlschrank)</li>
<li><b>Powerline:</b> Netzwerk über die Stromleitung</li>
<li><b>Drahtloses Breitband:</b> Internet per Funk, z. B. über einen WISP (Wireless Internet Service Provider) oder Mobilfunk</li>
</ul>

<h4>6. Netzwerksicherheit</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Externe Bedrohungen</th><th>Interne Bedrohungen</th></tr></thead><tbody>
<tr><td>Viren, Würmer, Trojaner · Spyware und Adware · Zero-Day-Angriffe (Lücke noch ohne Patch) · Angriffe durch Bedrohungsakteure (Hacker) · Denial of Service (DoS, Dienst lahmlegen) · Abfangen und Diebstahl von Daten · Identitätsdiebstahl</td>
<td>verlorene oder gestohlene Geräte · versehentlicher Missbrauch durch Mitarbeitende · böswillige Mitarbeitende</td></tr>
</tbody></table></div>
<div class="scroll"><table class="tbl"><thead><tr><th>Heimnetz (Minimum)</th><th>Unternehmen (zusätzlich)</th></tr></thead><tbody>
<tr><td>Antivirus und Antispyware · Firewall-Filterung (z. B. im Router)</td>
<td>Dedizierte Firewall · Zugriffssteuerungslisten (ACL) · Intrusion Prevention System (IPS) · Virtuelle private Netze (VPN)</td></tr>
</tbody></table></div>
<p class="muted">Sicherheit funktioniert nur in <b>Schichten</b>: Eine einzelne Maßnahme reicht nie aus.</p>`
});

D.cards.evp = D.cards.evp.concat([
{ t: 'Netzwerke', q: 'Was ist ein Endgerät (Host)? Nenne Beispiele.', a: 'Quelle oder Ziel einer Nachricht im Netz, mit eigener Adresse. Beispiele: PC, Laptop, Smartphone, Drucker, VoIP-Telefon, Server.' },
{ t: 'Netzwerke', q: 'Was sind Zwischengeräte (aktive Netzwerkkomponenten)? Beispiele?', a: 'Geräte, die Endgeräte verbinden und Daten weiterleiten: Switch, Router, WLAN-Access-Point, Firewall.' },
{ t: 'Netzwerke', q: 'Nenne vier Aufgaben von Zwischengeräten.', a: 'Signale regenerieren · Pfade kennen · Fehler melden · alternative Pfade nutzen · nach Priorität (QoS) weiterleiten · Verkehr nach Sicherheitsregeln erlauben/blockieren.' },
{ t: 'Netzwerke', q: 'Welche drei Netzwerkmedien gibt es und welches Signal nutzen sie?', a: 'Kupfer: elektrische Impulse · Glasfaser: Lichtimpulse · Drahtlos: elektromagnetische Wellen.' },
{ t: 'Netzwerke', q: 'Nach welchen Kriterien wählt man ein Netzwerkmedium?', a: 'Maximale Entfernung, Umgebung (Störungen), Datenmenge und Geschwindigkeit, Kosten für Medium und Installation.' },
{ t: 'Netzwerke', q: 'Client, Server und Peer-to-Peer: Was ist der Unterschied?', a: 'Server stellt Dienste bereit, Client fragt sie an. Bei Peer-to-Peer ist jeder Rechner beides, es gibt keinen eigenen Server (einfach und billig, aber schlecht skalierbar und weniger sicher).' },
{ t: 'Netzwerke', q: 'NIC, physischer Port, Schnittstelle: Was ist was?', a: 'NIC = Netzwerkkarte, verbindet ein Gerät mit dem Netz. Physischer Port = Anschluss für ein Kabel. Schnittstelle = Port eines Zwischengeräts, der mit einem Netz verbunden ist.' },
{ t: 'Netzwerke', q: 'Physische vs. logische Topologie?', a: 'Physisch: wo Geräte stehen und wie Kabel verlegt sind. Logisch: Geräte, Ports und IP-Adressen, also wie die Daten fließen.' },
{ t: 'Netzwerke', q: 'Unterschiede zwischen LAN und WAN?', a: 'LAN: kleiner Bereich, eine Organisation verwaltet es, hohe Bandbreite. WAN: große Fläche, meist von mehreren ISPs betrieben, meist langsamer.' },
{ t: 'Netzwerke', q: 'Intranet vs. Extranet?', a: 'Intranet: privates Netz nur für Mitglieder der eigenen Organisation. Extranet: geschützter Zugang für externe Partner wie Lieferanten oder Kunden.' },
{ t: 'Netzwerke', q: 'Was ist das Internet?', a: 'Ein weltweiter Verbund vieler miteinander verbundener Netze. Es gehört niemandem. IETF, ICANN und IAB kümmern sich um Standards und Adressen.' },
{ t: 'Netzwerke', q: 'Was ist ein konvergentes Netzwerk?', a: 'Ein Netz, über das Daten, Sprache und Video gemeinsam laufen. Früher gab es dafür getrennte Netze.' },
{ t: 'Netzwerke', q: 'Welche vier Merkmale hat eine zuverlässige Netzwerkarchitektur?', a: 'Fehlertoleranz, Skalierbarkeit, Dienstgüte (QoS), Sicherheit.' },
{ t: 'Netzwerke', q: 'Was bedeutet Fehlertoleranz?', a: 'Das Netz läuft bei einem Ausfall weiter, weil es redundante Wege gibt. Paketvermittlung leitet Pakete um.' },
{ t: 'Netzwerke', q: 'Was bedeutet QoS (Dienstgüte)?', a: 'Bei Überlastung bekommt zeitkritischer Verkehr wie Sprache und Video Vorrang vor E-Mail oder Downloads.' },
{ t: 'Netzwerke', q: 'Welche drei Sicherheitsziele gibt es?', a: 'Vertraulichkeit, Integrität, Verfügbarkeit (CIA).' },
{ t: 'Netzwerke', q: 'Nenne vier aktuelle Netzwerktrends.', a: 'BYOD, Online-Zusammenarbeit, Videokommunikation, Cloud Computing (dazu Smart Home, Powerline, drahtloses Breitband).' },
{ t: 'Netzwerke', q: 'Welche Arten von Cloud gibt es?', a: 'Öffentliche (Public), private, hybride und Community-Cloud.' },
{ t: 'Netzwerke', q: 'Nenne vier externe Bedrohungen für ein Netzwerk.', a: 'Viren/Würmer/Trojaner, Spyware/Adware, Zero-Day-Angriffe, Hacker-Angriffe, DoS, Datendiebstahl, Identitätsdiebstahl.' },
{ t: 'Netzwerke', q: 'Welche Sicherheitslösungen braucht ein Unternehmen zusätzlich zum Heimnetz?', a: 'Dedizierte Firewall, Zugriffssteuerungslisten (ACL), Intrusion Prevention System (IPS), VPN. Heimnetz: Antivirus/Antispyware und Firewall-Filterung.' }
]);

D.mc.evp = D.mc.evp.concat([
{ t: 'Netzwerke', q: 'Welches Gerät ist ein Zwischengerät?', o: ['Switch', 'Drucker', 'Smartphone', 'Webserver'], a: 0, w: 'Switches verbinden Endgeräte und leiten Daten weiter. Drucker, Smartphone und Server sind Endgeräte.' },
{ t: 'Netzwerke', q: 'Welches Medium überträgt Daten mit Lichtimpulsen?', o: ['Glasfaser', 'Kupferkabel', 'WLAN', 'Powerline'], a: 0, w: 'Glasfaser nutzt Licht, Kupfer elektrische Impulse, WLAN elektromagnetische Wellen.' },
{ t: 'Netzwerke', q: 'Was zeigt ein logisches Topologiediagramm?', o: ['Geräte, Ports und IP-Adressen', 'Den Verlauf der Kabel im Gebäude', 'Die Raumnummern der Geräte', 'Die Kosten der Verkabelung'], a: 0, w: 'Kabelverlauf und Standorte gehören zur physischen Topologie.' },
{ t: 'Netzwerke', q: 'Eine Firma gibt ihren Lieferanten geschützten Zugriff auf das Bestellsystem. Was ist das?', o: ['Extranet', 'Intranet', 'LAN', 'Peer-to-Peer-Netz'], a: 0, w: 'Zugang für externe Partner = Extranet. Ein Intranet ist nur für die eigenen Mitarbeitenden.' },
{ t: 'Netzwerke', q: 'Welche Aussage über ein WAN stimmt?', o: ['Es verbindet LANs über große Entfernungen und wird meist von Dienstanbietern betrieben.', 'Es wird immer von einer einzigen Person verwaltet.', 'Es ist immer schneller als ein LAN.', 'Es ist auf ein Gebäude begrenzt.'], a: 0, w: 'Große Fläche, mehrere ISPs, meist geringere Bandbreite als im LAN.' },
{ t: 'Netzwerke', q: 'Welches Merkmal sorgt dafür, dass ein Netz bei einem Kabelbruch weiterläuft?', o: ['Fehlertoleranz', 'Skalierbarkeit', 'QoS', 'Vertraulichkeit'], a: 0, w: 'Fehlertoleranz durch redundante Wege.' },
{ t: 'Netzwerke', q: 'Bei Überlastung soll ein Videoanruf Vorrang vor einem Download haben. Welches Merkmal ist das?', o: ['Quality of Service (QoS)', 'Skalierbarkeit', 'Fehlertoleranz', 'Integrität'], a: 0, w: 'QoS priorisiert zeitkritischen Verkehr.' },
{ t: 'Netzwerke', q: 'Welches Sicherheitsziel ist verletzt, wenn Daten unterwegs verändert werden?', o: ['Integrität', 'Vertraulichkeit', 'Verfügbarkeit', 'Skalierbarkeit'], a: 0, w: 'Integrität = Daten bleiben unverändert.' },
{ t: 'Netzwerke', q: 'Was ist ein konvergentes Netzwerk?', o: ['Ein Netz für Daten, Sprache und Video gemeinsam', 'Ein Netz nur für Telefonie', 'Ein Netz ohne Router', 'Ein reines Funknetz'], a: 0, w: 'Konvergent = alle Dienste über ein gemeinsames Netz.' },
{ t: 'Netzwerke', q: 'Was bedeutet BYOD?', o: ['Mitarbeitende nutzen eigene Geräte im Firmennetz', 'Die Firma stellt alle Geräte', 'Daten werden in der Cloud gespeichert', 'Netzwerk über die Stromleitung'], a: 0, w: 'Bring Your Own Device.' },
{ t: 'Netzwerke', q: 'Was ist ein Zero-Day-Angriff?', o: ['Ein Angriff auf eine Lücke, für die es noch keinen Patch gibt', 'Ein Angriff, der genau einen Tag dauert', 'Ein Angriff, der den Dienst lahmlegt', 'Ein Angriff durch einen Mitarbeiter'], a: 0, w: 'Dienst lahmlegen = DoS. Zero-Day = Lücke noch unbekannt bzw. ungepatcht.' },
{ t: 'Netzwerke', q: 'Welche Lösung gehört typischerweise NICHT zum Mindestschutz eines Heimnetzes, sondern zum Unternehmensnetz?', o: ['Intrusion Prevention System (IPS)', 'Antivirus-Software', 'Firewall-Filterung im Router', 'Antispyware'], a: 0, w: 'IPS, ACL, VPN und dedizierte Firewalls sind zusätzliche Unternehmenslösungen.' }
]);

D.self.evp = D.self.evp.concat([
{ t: 'Netzwerke', pts: 3, q: 'Nenne die drei Bausteine eines Netzwerks und gib zu jedem ein Beispiel.',
  m: 'Endgeräte (z. B. PC, Smartphone, Drucker), Zwischengeräte bzw. aktive Netzwerkkomponenten (z. B. Switch, Router), Netzwerkmedien (z. B. Kupferkabel, Glasfaser, Funk). <i>Je 1 P. pro Baustein mit Beispiel.</i>' },
{ t: 'Netzwerke', pts: 2, q: 'Erkläre den Unterschied zwischen einer physischen und einer logischen Topologie.',
  m: 'Physisch: Standort der Geräte und Verlauf der Kabel (Raum, Gebäude, Rack). Logisch: Geräte, Ports und Adressierung, also wie die Daten fließen. <i>Je 1 P.</i>' },
{ t: 'Netzwerke', pts: 3, q: 'Vergleiche LAN und WAN anhand von drei Merkmalen.',
  m: 'Fläche: LAN klein (Gebäude), WAN groß (Städte/Länder). Verwaltung: LAN eine Organisation, WAN meist mehrere ISPs. Geschwindigkeit: LAN hohe Bandbreite, WAN meist langsamer. <i>Je 1 P.</i>' },
{ t: 'Netzwerke', pts: 2, q: 'Erkläre Intranet und Extranet und gib zu beidem ein Beispiel.',
  m: 'Intranet: privates Netz nur für Mitglieder der Organisation, z. B. Mitarbeiterportal. Extranet: geschützter Zugang für externe Partner, z. B. Lieferantenportal. <i>Je 1 P.</i>' },
{ t: 'Netzwerke', pts: 4, q: 'Nenne und erläutere die vier Merkmale einer zuverlässigen Netzwerkarchitektur.',
  m: 'Fehlertoleranz (weiterlaufen bei Ausfall durch Redundanz), Skalierbarkeit (wachsen ohne Leistungsverlust), QoS (Vorrang für zeitkritischen Verkehr), Sicherheit (Schutz von Infrastruktur und Informationen). <i>Je 1 P.</i>' },
{ t: 'Netzwerke', pts: 3, q: 'Nenne die drei Sicherheitsziele und erkläre sie kurz.',
  m: 'Vertraulichkeit: nur Berechtigte lesen die Daten. Integrität: Daten werden nicht verändert. Verfügbarkeit: Daten und Dienste sind für Berechtigte erreichbar. <i>Je 1 P.</i>' },
{ t: 'Netzwerke', pts: 2, q: 'Was versteht man unter einem konvergenten Netzwerk? Nenne ein Beispiel.',
  m: 'Ein gemeinsames Netz für Daten, Sprache und Video statt getrennter Netze. Beispiel: VoIP-Telefon, Videokonferenz und E-Mail laufen über dasselbe Firmennetz. <i>1 P. Definition, 1 P. Beispiel.</i>' }
]);


D.lern.evp.forEach((s) => { s.open = false; });
D.lern.evp.unshift({ id: 'ov', title: 'Überblick: Was kommt im EVP-Test dran?', open: true, html: `
<p>Grundlage ist deine Themenliste (alle Punkte bei dir abgehakt) plus die Folien zum Zweierkomplement:</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Thema</th><th>Inhalte</th><th>In dieser Seite</th></tr></thead><tbody>
<tr><td><b>Zahlensysteme</b></td><td>Stellenwertsystem, Dezimal ↔ Dual ↔ Hexadezimal, Besonderheit des Hexadezimalsystems</td><td>Abschnitt 1</td></tr>
<tr><td><b>1.02 Bits &amp; Bytes</b></td><td>Byte = 8 Bit, SI- und Binärpräfixe (kilo bis Tera), benötigte Bits, Datenübertragungsrate und -dauer</td><td>Abschnitt 2</td></tr>
<tr><td><b>1.03 Codes</b></td><td>ASCII, Parität bilden und prüfen, Protokolle dekodieren (z. B. IP), Bilder codieren</td><td>Abschnitt 3</td></tr>
<tr><td><b>Zweierkomplement</b></td><td>Negative Zahlen, Wertebereich, Subtraktion, Überlauf (Folien; Arbeitsblatt S. 268, Aufgabe 5)</td><td>Abschnitt 4</td></tr></tbody></table></div>
<div class="box"><b>Empfohlener Lernweg:</b> 1. Abschnitt lesen und die Beispiele selbst nachrechnen · 2. Karteikarten, bis jede Karte „gewusst“ ist · 3. Rechentrainer: je Aufgabentyp etwa 10 Aufgaben, bis du ohne Rechenweg richtig liegst · 4. Quiz · 5. Probetest unter Zeit, danach alle Fehler noch einmal rechnen.</div>
<div class="warn"><b>Was ich nicht gesehen habe:</b> die Moodle-Aufgabenblätter (AB S. 265ff, S. 269/7, S. 278/18, S. 486/3 und 4) und deren Lösungen. Rechne sie zusätzlich durch, besonders die Bild- und Protokollaufgaben. Ich habe diese Themen nach allgemeinem Vorgehen aufgebaut; die Anleitung steht im Test in der Aufgabe.</div>` });

/* ---------- EVP ---------- */
const flipBit = (n, k) => n ^ (1 << k);
const revBits = (n, w) => parseInt(bin(n, w).split('').reverse().join(''), 2);
D.mc.evp.push(
gq('Zahlensysteme', 'Dual → Dezimal', (r) => {
  const n = r.int(65, 254), k = r.int(0, 6);
  return { q: `Welche Dezimalzahl ist ${grp(bin(n, 8))} (dual)?`, ok: String(n), wrong: [String(flipBit(n, k)), String(revBits(n, 8)), String(n + 8), String(n - 2)],
    w: `${powSum(n)} = ${n}.` };
}),
gq('Zahlensysteme', 'Dual → Hex', (r) => {
  let n; do { n = r.int(26, 254); } while ((n >> 4) === (n & 15));
  const h = hexs(n, 2), hi = n >> 4, lo = n & 15, sw = hexs(lo * 16 + hi, 2);
  return { q: `Welche Hex-Zahl entspricht ${grp(bin(n, 8))}?`, ok: h, wrong: [sw, hexs(((hi + 1) & 15) * 16 + lo, 2), hexs(hi * 16 + ((lo + 15) & 15), 2), `${hi}${lo}`],
    w: `Von rechts in 4er-Gruppen (Tetraden): ${bin(hi, 4)} = ${hexs(hi)}, ${bin(lo, 4)} = ${hexs(lo)}, also ${h}.` };
}),
gq('Zahlensysteme', 'Hex → Dezimal', (r) => {
  const hi = r.int(1, 15), lo = r.int(0, 15), n = hi * 16 + lo, h = hexs(n, 2);
  return { q: `Welcher Dezimalwert gehört zu Hex ${h}?`, ok: String(n), wrong: [String(hi * 10 + lo), String(lo * 16 + hi), String(n + 1), String(hi + lo), String(n - 16)],
    w: `${hexs(hi)} · 16 + ${hexs(lo)}${lo > 9 ? ' (= ' + lo + ')' : ''}${hi > 9 ? `, wobei ${hexs(hi)} = ${hi}` : ''}: ${hi} · 16 + ${lo} = ${n}.` };
}),
gq('Zahlensysteme', 'Dezimal → Hex', (r) => {
  const hi = r.int(1, 15), lo = r.int(0, 15), n = hi * 16 + lo, h = hexs(n, 2);
  return { q: `Wie lautet die Dezimalzahl ${n} als Hex-Zahl?`, ok: h, wrong: [hexs(lo * 16 + hi, 2), String(n).length <= 2 ? String(n) : hexs(n + 1, 2), hexs(n + 16, 2), hexs(n - 1, 2)],
    w: `${n} : 16 = ${hi} Rest ${lo}. ${hi} = ${hexs(hi)}, ${lo} = ${hexs(lo)}, also ${h}.` };
}),
gq('Zahlensysteme', 'Dezimal → Dual', (r) => {
  const n = r.int(33, 250), k = r.int(0, 6);
  return { q: `Wie lautet ${n} (dezimal) als Dualzahl?`, ok: grp(bin(n, 8)), wrong: [grp(bin(flipBit(n, k), 8)), grp(bin(revBits(n, 8), 8)), grp(bin(n + 2 > 255 ? n - 2 : n + 2, 8)), grp(bin(n ^ 0x30, 8))],
    w: `${n} = ${powSum(n)} → ${grp(bin(n, 8))}.` };
}),
gq('Bits & Bytes', 'Bits für N Zustände', (r) => {
  const N = r.int(5, 2000), bits = Math.ceil(Math.log2(N));
  return { q: `Wie viele Bit braucht man mindestens, um ${fmtNum(N, 0)} verschiedene Zustände darzustellen?`, ok: String(bits), wrong: [String(bits - 1), String(bits + 1), String(bits + 2)],
    w: `2<sup>${bits - 1}</sup> = ${fmtNum(Math.pow(2, bits - 1), 0)} ist zu wenig, 2<sup>${bits}</sup> = ${fmtNum(Math.pow(2, bits), 0)} reicht.` };
}),
gq('Bits & Bytes', 'Werte mit n Bit', (r) => {
  const n = r.int(3, 16), v = Math.pow(2, n);
  return { q: `Wie viele verschiedene Werte kann man mit ${n} Bit (ohne Vorzeichen) darstellen?`, ok: fmtNum(v, 0), wrong: [fmtNum(v - 1, 0), fmtNum(2 * n, 0), fmtNum(n * n, 0), fmtNum(v / 2, 0)],
    w: `2<sup>${n}</sup> = ${fmtNum(v, 0)} Werte (0 bis ${fmtNum(v - 1, 0)}). ${fmtNum(v - 1, 0)} ist der größte Wert, nicht die Anzahl.` };
}),
gq('Bits & Bytes', 'Übertragungsdauer', (r) => {
  const rate = r.pick([10, 16, 20, 25, 40, 50, 80, 100, 200]); let mb, t; do { mb = r.int(5, 500); t = mb * 8 / rate; } while (!Number.isInteger(t));
  return { q: `Eine Datei mit ${mb} MB wird mit ${rate} Mbit/s übertragen. Wie lange dauert das (ohne Overhead)?`, ok: `${fmtNum(t, 0)} s`,
    wrong: [`${dez(mb / rate, 2)} s`, `${dez(mb * rate / 8, 2)} s`, `${fmtNum(t * 8, 0)} s`, `${dez(t / 60, 2)} s`],
    w: `${mb} MB · 8 = ${fmtNum(mb * 8, 0)} Mbit; ${fmtNum(mb * 8, 0)} Mbit ÷ ${rate} Mbit/s = ${fmtNum(t, 0)} s. Byte und Bit nicht verwechseln: 1 Byte = 8 Bit.` };
}),
gq('Codes', 'ASCII-Code', (r) => {
  const f = r.int(0, 2), ch = f === 2 ? String(r.int(0, 9)) : String.fromCharCode((f === 0 ? 65 : 97) + r.int(0, 25)), c = ch.charCodeAt(0);
  const other = f === 0 ? c + 32 : f === 1 ? c - 32 : Number(ch);
  return { q: `Welchen dezimalen ASCII-Code hat „${ch}“?`, ok: String(c), wrong: [String(other), String(c + 1), String(c - 1), String(c + 16)],
    w: `Merkpunkte: „A“ = 65, „a“ = 97 (Unterschied 32), „0“ = 48. „${ch}“ = ${f === 2 ? '48 + ' + ch : f === 0 ? '65 + ' + (c - 65) : '97 + ' + (c - 97)} = ${c}.` };
}),
gq('Codes', 'Paritätsbit', (r) => {
  const n = r.int(1, 126), b = bin(n, 7), ones = b.split('').filter((x) => x === '1').length, even = r.int(0, 1) === 1;
  const p = even ? ones % 2 : 1 - ones % 2;
  return { q: `Ein Zeichen hat den 7-Bit-Code ${b}. Welches Paritätsbit ergibt <b>${even ? 'gerade' : 'ungerade'}</b> Parität?`, ok: String(p), wrong: [String(1 - p), `Keins, die Anzahl der Einsen passt schon`, String(ones)],
    w: `${b} hat ${ones} Einsen. Für ${even ? 'gerade' : 'ungerade'} Parität muss die Gesamtzahl der Einsen ${even ? 'gerade' : 'ungerade'} sein, also Paritätsbit <b>${p}</b>.` };
}),
gq('Codes', 'Fehlerhaftes Byte (Parität)', (r) => {
  const even = r.int(0, 1) === 1, cnt = (n) => bin(n, 8).split('').filter((x) => x === '1').length;
  const okPar = (n) => (cnt(n) % 2 === 0) === even, bytes = [];
  let badB; do { badB = r.int(1, 254); } while (okPar(badB));
  while (bytes.length < 3) { const x = r.int(1, 254); if (okPar(x) && bytes.indexOf(x) < 0 && x !== badB) bytes.push(x); }
  return { q: `Welches Byte ist bei <b>${even ? 'gerader' : 'ungerader'}</b> Parität FEHLERHAFT?`, ok: grp(bin(badB, 8)), wrong: bytes.map((x) => grp(bin(x, 8))),
    w: `${grp(bin(badB, 8))} hat ${cnt(badB)} Einsen (${cnt(badB) % 2 ? 'ungerade' : 'gerade'}), die anderen haben ${bytes.map(cnt).join(', ')}.` };
}),
gq('Codes', 'Bildgröße', (r) => {
  const W = r.pick([8, 16, 32, 64, 100, 128, 200, 640]), H = r.pick([8, 16, 32, 48, 100, 120, 480]), d = r.pick([1, 4, 8, 16, 24]);
  const bits = W * H * d, by = bits / 8;
  return { q: `Wie viele Byte belegt ein unkomprimiertes Bild mit ${W} × ${H} Pixeln bei ${d} Bit Farbtiefe?`, ok: fmtNum(by, 0), wrong: [fmtNum(bits, 0), fmtNum(W * H, 0), fmtNum(by * 8 * 8, 0), fmtNum(W * H * d / 1024, 2)],
    w: `${W} · ${H} · ${d} Bit = ${fmtNum(bits, 0)} Bit ÷ 8 = ${fmtNum(by, 0)} Byte.` };
}),
gq('Zweierkomplement', 'Zweierkomplement: negative Zahl', (r) => {
  const w = r.pick([4, 8, 8]), x = r.int(1, w === 4 ? 7 : 127), tw = twos(-x, w), pos = bin(x, w);
  return { q: `Wie lautet −${x} im ${w}-Bit-Zweierkomplement?`, ok: grp(tw), wrong: [grp(invert(pos)), grp('1' + pos.slice(1)), grp(pos), grp(twos(-(x + 1), w))],
    w: `${x} = ${grp(pos)} → invertiert ${grp(invert(pos))} → +1 = <b>${grp(tw)}</b>. (Nur invertieren wäre das Einerkomplement.)` };
}),
gq('Zweierkomplement', 'Zweierkomplement: negative Zahl', (r) => {
  const w = r.pick([4, 8, 8]), x = r.int(1, w === 4 ? 7 : 127), tw = twos(-x, w), pos = bin(x, w);
  return { q: `Wie lautet −${x} im ${w}-Bit-Zweierkomplement?`, ok: grp(tw), wrong: [grp(invert(pos)), grp('1' + pos.slice(1)), grp(pos), grp(twos(-(x - 1 || 2), w))],
    w: `${x} = ${grp(pos)} → invertiert ${grp(invert(pos))} → +1 = <b>${grp(tw)}</b>.` };
}),
gq('Zweierkomplement', 'Zweierkomplement → Dezimal', (r) => {
  const n = r.int(128, 255), s = bin(n, 8), v = fromTwos(s);
  return { q: `Welche Dezimalzahl ist ${grp(s)} im 8-Bit-Zweierkomplement?`, ok: String(v), wrong: [String(n), String(-(n & 127)), String(v - 1), String(v + 1)],
    w: `Das MSB hat den Stellenwert −128: −128 + ${n - 128} = <b>${v}</b>. (${n} wäre der Wert ohne Vorzeichen.)` };
}),
gq('Zweierkomplement', 'Zweierkomplement: Addition/Überlauf', (r) => {
  const over = r.int(0, 1) === 1; let a, b;
  if (over) { a = r.int(40, 120); b = r.int(128 - a, 127); } else { a = r.int(10, 120); b = -r.int(1, 120); }
  const raw = (a + b) & 255, s = bin(raw, 8), v = fromTwos(s), sum = a + b;
  const ok = over ? `Überlauf: ${grp(s)} = ${v}` : `${grp(s)} = ${v}`;
  return { q: `Was ergibt ${grp(twos(a, 8))} + ${grp(twos(b, 8))} (also ${a} + (${b})) im 8-Bit-Zweierkomplement?`, ok,
    wrong: over ? [`${grp(s)} = +${raw}`, `${grp(bin(sum & 127, 8))} = +${sum & 127}`, 'Es passt genau in 8 Bit'] : [`Überlauf: ${grp(s)} = ${v}`, `${grp(bin((sum + 1) & 255, 8))} = ${sum + 1}`, `${grp(bin(Math.abs(sum) & 255, 8))} = ${-sum}`],
    w: over ? `${a} + ${b} = ${sum} liegt über +127. Das Ergebnis kippt ins Negative (${grp(s)} = ${v}): <b>Überlauf</b>.` : `${a} + (${b}) = ${sum} liegt im Bereich −128 bis +127, der Übertrag aus der höchsten Stelle wird verworfen.` };
}),
gq('Zweierkomplement', 'Einerkomplement', (r) => {
  const n = r.int(1, 254), s = bin(n, 8);
  return { q: `Welche Dualzahl ist das Einerkomplement von ${grp(s)}?`, ok: grp(invert(s)), wrong: [grp(twos(-n, 8)), grp(s), grp(s.split('').reverse().join('')), grp(bin(n ^ 15, 8)), grp(bin(n ^ 240, 8))],
    w: `Einerkomplement: alle Bits invertieren. Mit +1 ergäbe sich das Zweierkomplement ${grp(twos(-n, 8))}.` };
})
);
D.self.evp.push(
gs('Zweierkomplement', 3, (r) => {
  const x = r.int(20, 127), pos = bin(x, 8), inv = invert(pos), tw = twos(-x, 8);
  return { q: `Stelle −${x} im 8-Bit-Zweierkomplement dar und beschreibe die Schritte.`,
    m: `1. Betrag: ${x} = ${grp(pos)} (${powSum(x)}). 2. Invertieren: ${grp(inv)}. 3. +1: <b>${grp(tw)}</b>. Probe: −128 + ${128 - x} = −${x}. <i>1 P. je Schritt/Ergebnis.</i>` };
}),
gs('Codes', 3, (r) => {
  const [W, H] = r.pick([[1920, 1080], [1280, 720], [800, 600], [1024, 768], [2560, 1440], [3840, 2160], [640, 480]]), d = r.pick([8, 16, 24, 32]);
  const px = W * H, bits = px * d, by = bits / 8;
  return { q: `Ein Bild hat ${W} × ${H} Pixel bei ${d} Bit Farbtiefe (unkomprimiert). Berechne den Speicherbedarf in Byte und ungefähr in MB.`,
    m: `${W} · ${H} = ${fmtNum(px, 0)} Pixel · ${d} Bit = ${fmtNum(bits, 0)} Bit ÷ 8 = <b>${fmtNum(by, 0)} Byte</b> ≈ ${dez(by / 1e6, 1)} MB (SI), das sind etwa ${dez(by / 1048576, 2)} MiB. <i>1 P. Pixelzahl, 1 P. Bit→Byte, 1 P. Ergebnis.</i>` };
}),
gs('Codes', 3, (r) => {
  const ip = [r.pick([10, 172, 192]), r.int(0, 255), r.int(0, 255), r.int(1, 254)];
  return { q: `Eine IPv4-Adresse steht als Hex-Folge ${ip.map((x) => hexs(x, 2)).join(' ')}. Schreibe sie in der üblichen Punktschreibweise und erkläre den Aufbau.`,
    m: `${ip.map((x) => `${hexs(x, 2)} = ${x}`).join(', ')} → <b>${ip.join('.')}</b>. Eine IPv4-Adresse hat 32 Bit = 4 Bytes (Oktette), jedes Byte wird dezimal (0 bis 255) geschrieben und durch Punkte getrennt. <i>2 P. Adresse, 1 P. Aufbau.</i>` };
})
);

/* ===== Einstellungen ===== */
FACH.evp = { label: 'EVP-Test', titel: 'EVP LF3 · Informationsdarstellung und Netzwerke', sub: 'Zahlensysteme · Bits & Bytes · Codes · Zweierkomplement · Netzwerke (CCNA 1)', gens: EVP };
PLAN.evp = {
      kurz: { name: 'Kurztest', min: 30, gens: ['dez2bin', 'bin2hex', 'hex2dez', 'bitsNeeded', 'prefix', 'transfer', 'parity', 'image', 'zkDez2Bin', 'zkSub'], mc: 4, self: 2 },
      voll: { name: 'Vollständiger Test', min: 90, gens: ['dez2bin', 'bin2dez', 'bin2hex', 'hex2bin', 'dez2hex', 'hex2dez', 'bitsNeeded', 'prefix', 'transfer', 'transfer', 'ascii', 'parity', 'parity', 'protocol', 'image', 'zkDez2Bin', 'zkMin', 'zkBin2Dez', 'zkSub', 'zkRange'], mc: 10, self: 6 }
    };
