'use strict';
/* ===== SUD-Generatoren (Java-Code nachvollziehen) ===== */
const SUD = {};
const jpre = (src) => '<pre class="code"><code>' + jesc(src) + '</code></pre>';
const dstr = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const intsOf = (s) => (String(s).replace(/\u2212/g, '-').match(/-?\d+/g) || []).map(Number);
const sameInts = (s, arr) => { const x = intsOf(s); return x.length === arr.length && x.every((v, i) => v === arr[i]); };
const stripQ = (s) => String(s).trim().replace(/^["'„“”]+|["'„“”]+$/g, '').replace(/\s+/g, '');
const sameOut = (s, e) => stripQ(s) === String(e).replace(/\s+/g, '');
const jnear = (s, v, tol) => {
  const t = String(s).trim().replace(/\u2212/g, '-').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(t) && Math.abs(parseFloat(t) - v) <= (tol === undefined ? 1e-6 : tol);
};
const jlist = (arr) => '{' + arr.join(', ') + '}';
const uniqInts = (r, n, lo, hi) => { const out = []; while (out.length < n) { const v = r.int(lo, hi); if (out.indexOf(v) < 0) out.push(v); } return out; };

SUD.intDiv = { label: 'Division und Rest (int)', topic: 'Variablen & Operatoren', fn(r) {
  const b = r.int(2, 9), q = r.int(2, 14), rest = r.int(0, b - 1), a = q * b + rest, op = r.pick(['/', '%']);
  const v = op === '/' ? q : rest;
  const code = `int a = ${a};\nint b = ${b};\nSystem.out.println(a ${op} b);`;
  return { pts: 2, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: op === '/'
      ? `<b>${v}</b><br>Beide Operanden sind <code>int</code>: ganzzahlige Division, die Nachkommastellen entfallen. ${a} : ${b} = ${q} Rest ${rest}, ausgegeben wird ${q}.`
      : `<b>${v}</b><br><code>%</code> liefert den Rest der Ganzzahldivision: ${a} : ${b} = ${q} Rest <b>${rest}</b>.` };
} };

SUD.typeMix = { label: 'int, double und Cast', topic: 'Variablen & Operatoren', fn(r) {
  const form = r.int(0, 2);
  let a, b, line, v, why;
  if (form === 0) {
    b = r.int(2, 8); a = r.int(b + 1, 40); v = Math.trunc(a / b); line = 'double c = a / b;';
    why = `<code>a / b</code> wird zuerst als <code>int</code>-Division gerechnet: ${a} / ${b} = ${v}. Erst danach wird das Ergebnis in <code>double</code> umgewandelt, also ${dstr(v)}.`;
  } else if (form === 1) {
    b = r.pick([2, 4, 5, 8]); a = r.int(1, 39); v = a / b; line = 'double c = (double) a / b;';
    why = `Der Cast gilt nur für <code>a</code> und macht die Division zur Gleitkommadivision: ${a} / ${b} = ${dstr(v)}.`;
  } else {
    b = r.int(2, 8); a = r.int(b + 1, 40); v = Math.trunc(a / b); line = 'double c = (double) (a / b);';
    why = `Die Klammer wird zuerst berechnet: ${a} / ${b} ist eine <code>int</code>-Division = ${v}. Der Cast auf <code>double</code> kommt zu spät, Ergebnis ${dstr(v)}.`;
  }
  const code = `int a = ${a};\nint b = ${b};\n${line}\nSystem.out.println(c);`;
  return { pts: 2, ph: 'z. B. 2.5', code, wrap: 'main', expect: dstr(v), ans: dstr(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${dstr(v)}</b><br>${why}` };
} };

SUD.incDec = { label: 'Inkrement und Dekrement', topic: 'Variablen & Operatoren', fn(r) {
  const x = r.int(3, 12);
  const forms = [
    { line: 'int b = a++;', res: [x + 1, x], why: `Postfix: <code>a++</code> liefert zuerst den alten Wert (${x}) und erhöht danach a auf ${x + 1}. Also b = ${x}.` },
    { line: 'int b = ++a;', res: [x + 1, x + 1], why: `Präfix: <code>++a</code> erhöht zuerst (a = ${x + 1}) und liefert dann den neuen Wert. Also b = ${x + 1}.` },
    { line: 'int b = a++ + ++a;', res: [x + 2, 2 * x + 2], why: `Von links nach rechts: <code>a++</code> liefert ${x}, a wird ${x + 1}. Dann <code>++a</code> macht a zu ${x + 2} und liefert ${x + 2}. b = ${x} + ${x + 2} = ${2 * x + 2}.` },
    { line: 'int b = a-- - --a;', res: [x - 2, 2], why: `<code>a--</code> liefert ${x}, a wird ${x - 1}. Dann <code>--a</code> macht a zu ${x - 2} und liefert ${x - 2}. b = ${x} − ${x - 2} = 2.` },
    { line: 'int b = a++ * 2;', res: [x + 1, 2 * x], why: `<code>a++</code> liefert den alten Wert ${x}, danach ist a = ${x + 1}. b = ${x} · 2 = ${2 * x}.` },
    { line: 'int b = --a + a--;', res: [x - 2, 2 * x - 2], why: `<code>--a</code> macht a zu ${x - 1} und liefert ${x - 1}. <code>a--</code> liefert ${x - 1}, danach ist a = ${x - 2}. b = ${x - 1} + ${x - 1} = ${2 * x - 2}.` }
  ];
  const f = r.pick(forms);
  const code = `int a = ${x};\n${f.line}\nSystem.out.println(a + " " + b);`;
  const out = f.res[0] + ' ' + f.res[1];
  return { pts: 3, ph: 'z. B. 4 7 (erst a, dann b)', code, wrap: 'main', expect: out, ans: out,
    prompt: `Was gibt das Programm aus? Die Ausgabe zeigt zuerst <code>a</code>, dann <code>b</code>.${jpre(code)}`,
    check: (s) => sameInts(s, f.res),
    solution: `<b>${out}</b><br>${f.why}` };
} };

SUD.compound = { label: 'Zusammengesetzte Zuweisung', topic: 'Variablen & Operatoren', fn(r) {
  const x0 = r.int(3, 20), A = r.int(2, 9), B = r.int(2, 5), C = r.int(1, 9), D = r.int(2, 4), last = r.pick(['/=', '%=']);
  let x = x0; const st = [`x = ${x0}`];
  x += A; st.push(`x += ${A} → ${x}`);
  x *= B; st.push(`x *= ${B} → ${x}`);
  x -= C; st.push(`x -= ${C} → ${x}`);
  const before = x; x = last === '/=' ? Math.trunc(x / D) : x % D;
  st.push(`x ${last} ${D} → ${before} ${last === '/=' ? ':' : 'mod'} ${D} = ${x}`);
  const code = `int x = ${x0};\nx += ${A};\nx *= ${B};\nx -= ${C};\nx ${last} ${D};\nSystem.out.println(x);`;
  return { pts: 2, ph: 'Zahl', code, wrap: 'main', expect: String(x), ans: String(x),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, x),
    solution: `<b>${x}</b><br>Schritt für Schritt: ${st.join(' · ')}.${last === '/=' ? ' Die letzte Division ist eine <code>int</code>-Division (abschneiden).' : ' <code>%=</code> speichert den Rest.'}` };
} };

SUD.strConcat = { label: 'Text und Zahlen verketten', topic: 'Variablen & Operatoren', fn(r) {
  const form = r.int(0, 6), a = r.int(1, 9), b = r.int(1, 9), w = r.pick(['x', 'cm', 'kg']), n = r.int(1, 9);
  const cc = r.pick(['a', 'c', 'f', 'k', 'm']), ci = cc.charCodeAt(0);
  let decl, expr, out, why;
  if (form <= 3) decl = `int a = ${a};\nint b = ${b};\n`;
  else decl = `char c = '${cc}';\nint n = ${n};\n`;
  if (form === 0) { expr = `a + b + "${w}" + a + b`; out = String(a + b) + w + a + b; why = `Links nach rechts: ${a} + ${b} = ${a + b} (noch Zahlen), dann „${w}“ angehängt, danach wird a und b als Text angehängt: ${out}.`; }
  else if (form === 1) { expr = `"${w}" + a + b`; out = w + a + b; why = `Sobald links ein String steht, wird alles danach angehängt, nicht addiert: „${w}“ + ${a} + ${b} = ${out}.`; }
  else if (form === 2) { expr = `"${w}" + (a + b)`; out = w + (a + b); why = `Die Klammer wird zuerst berechnet: ${a} + ${b} = ${a + b}, dann angehängt: ${out}.`; }
  else if (form === 3) { expr = `a + b + "${w}"`; out = String(a + b) + w; why = `${a} + ${b} wird erst addiert (beides <code>int</code>) = ${a + b}, dann kommt „${w}“ dazu: ${out}.`; }
  else if (form === 4) { expr = 'c + n'; out = String(ci + n); why = `<code>char</code> + <code>int</code> rechnet mit dem Zeichencode: '${cc}' = ${ci}, ${ci} + ${n} = ${ci + n}. Das Ergebnis ist ein <code>int</code>.`; }
  else if (form === 5) { expr = '(char) (c + n)'; out = String.fromCharCode(ci + n); why = `'${cc}' = ${ci}, plus ${n} = ${ci + n}. Der Cast <code>(char)</code> macht daraus wieder das Zeichen „${out}“.`; }
  else { expr = '"" + c + n'; out = cc + n; why = `Der leere String macht alles zu Text: „${cc}“ und „${n}“ werden angehängt: ${out}.`; }
  const code = `${decl}System.out.println(${expr});`;
  return { pts: 2, ph: 'Ausgabe', code, wrap: 'main', expect: out, ans: out,
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => sameOut(s, out),
    solution: `<b>${jesc(out)}</b><br>${why}` };
} };

SUD.castRound = { label: 'Cast, Runden, Zeichen', topic: 'Variablen & Operatoren', fn(r) {
  const form = r.int(0, 5), d0 = r.int(11, 99) / 10, d = Number.isInteger(d0) ? d0 + 0.3 : d0, ch = r.pick(['A', 'B', 'K', 'M', 'Z']), k = r.int(1, 5), nn = r.int(65, 90);
  let expr, out, why, numeric = true;
  if (form === 0) { expr = `(int) ${d}`; out = Math.trunc(d); why = `Der Cast auf <code>int</code> schneidet die Nachkommastellen ab, er rundet nicht.`; }
  else if (form === 1) { expr = `(int) -${d}`; out = Math.trunc(-d); why = `Abschneiden in Richtung null: −${d} wird zu ${out}.`; }
  else if (form === 2) { expr = `Math.round(${d})`; out = Math.round(d); why = `<code>Math.round</code> rundet kaufmännisch auf die nächste ganze Zahl (ab ,5 aufwärts).`; }
  else if (form === 3) { expr = `(int) '${ch}'`; out = ch.charCodeAt(0); why = `Der Cast liefert den ASCII-Code des Zeichens: '${ch}' = ${out}.`; }
  else if (form === 4) { expr = `(char) ${nn}`; out = String.fromCharCode(nn); numeric = false; why = `Der Code ${nn} gehört zum Zeichen „${out}“.`; }
  else { expr = `(char) ('${ch}' + ${k})`; out = String.fromCharCode(ch.charCodeAt(0) + k); numeric = false; why = `'${ch}' = ${ch.charCodeAt(0)}, plus ${k} = ${ch.charCodeAt(0) + k}, als <code>char</code> „${out}“.`; }
  const code = `System.out.println(${expr});`;
  return { pts: 2, ph: numeric ? 'Zahl' : 'Zeichen', code, wrap: 'main', expect: String(out), ans: String(out),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: numeric ? ((s) => jnear(s, out)) : ((s) => sameOut(s, out)),
    solution: `<b>${out}</b><br>${why}` };
} };

SUD.forCount = { label: 'for-Schleife auswerten', topic: 'Schleifen', fn(r) {
  const form = r.int(0, 2);
  let code, v, why;
  if (form === 0) {
    const S = r.int(0, 5), K = r.int(2, 4), E = S + K * r.int(3, 8) + r.int(0, K - 1); let c = 0;
    for (let i = S; i < E; i += K) c++;
    v = c; code = `int count = 0;\nfor (int i = ${S}; i < ${E}; i += ${K}) {\n    count++;\n}\nSystem.out.println(count);`;
    why = `i läuft ${S}, ${S + K}, ${S + 2 * K} … solange i &lt; ${E}. Das sind <b>${c}</b> Durchläufe.`;
  } else if (form === 1) {
    const S = r.int(1, 4), K = r.int(1, 3), E = S + K * r.int(3, 7); let s = 0; const parts = [];
    for (let i = S; i <= E; i += K) { s += i; parts.push(i); }
    v = s; code = `int sum = 0;\nfor (int i = ${S}; i <= ${E}; i += ${K}) {\n    sum += i;\n}\nSystem.out.println(sum);`;
    why = `i nimmt die Werte ${parts.join(', ')} an (bei <code>&lt;=</code> zählt die Obergrenze mit). Summe = <b>${s}</b>.`;
  } else {
    const E = r.int(2, 5), S = E + r.int(4, 12), K = r.int(2, 3); let s = 0; const parts = [];
    for (let i = S; i > E; i -= K) { s += i; parts.push(i); }
    v = s; code = `int sum = 0;\nfor (int i = ${S}; i > ${E}; i -= ${K}) {\n    sum += i;\n}\nSystem.out.println(sum);`;
    why = `i zählt abwärts: ${parts.join(', ')} (Bedingung <code>i &gt; ${E}</code>). Summe = <b>${s}</b>.`;
  }
  return { pts: 2, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

SUD.whileTrace = { label: 'while-Schleife auswerten', topic: 'Schleifen', fn(r) {
  const form = r.int(0, 2);
  let code, v, why;
  if (form === 0) {
    let n = r.int(20, 200), steps = 0; const n0 = n, seq = [n];
    while (n > 1) { n = Math.trunc(n / 2); steps++; seq.push(n); }
    v = steps; code = `int n = ${n0};\nint steps = 0;\nwhile (n > 1) {\n    n = n / 2;\n    steps++;\n}\nSystem.out.println(steps);`;
    why = `n halbiert sich (ganzzahlig): ${seq.join(' → ')}. Das sind <b>${steps}</b> Schritte.`;
  } else if (form === 1) {
    let x = r.int(1, 5); const L = r.int(50, 300), seq = [x];
    const x0 = x; while (x < L) { x = x * 2 + 1; seq.push(x); }
    v = x; code = `int x = ${x0};\nwhile (x < ${L}) {\n    x = x * 2 + 1;\n}\nSystem.out.println(x);`;
    why = `Werte von x: ${seq.join(' → ')}. Sobald x ≥ ${L}, bricht die Schleife ab: <b>${x}</b>.`;
  } else {
    let n = r.int(10, 30), s = 0; const K = r.int(3, 7), n0 = n, parts = [];
    while (n > 0) { s += n; parts.push(n); n -= K; }
    v = s; code = `int n = ${n0};\nint s = 0;\nwhile (n > 0) {\n    s += n;\n    n -= ${K};\n}\nSystem.out.println(s);`;
    why = `n nimmt ${parts.join(', ')} an, solange n &gt; 0. Summe = <b>${s}</b>.`;
  }
  return { pts: 3, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

SUD.doWhile = { label: 'while oder do-while?', topic: 'Schleifen', fn(r) {
  const T = r.int(3, 8), S = T + r.int(0, 6), foot = r.next() < 0.5;
  const code = foot ? `int i = ${S};\ndo {\n    i++;\n} while (i < ${T});\nSystem.out.println(i);` : `int i = ${S};\nwhile (i < ${T}) {\n    i++;\n}\nSystem.out.println(i);`;
  const v = foot ? S + 1 : S;
  return { pts: 2, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: foot
      ? `<b>${v}</b><br><code>do-while</code> ist fußgesteuert: der Rumpf läuft <b>mindestens einmal</b>, erst danach wird <code>${S + 1} &lt; ${T}</code> geprüft (falsch, Ende).`
      : `<b>${v}</b><br><code>while</code> ist kopfgesteuert: die Bedingung <code>${S} &lt; ${T}</code> ist schon am Anfang falsch, der Rumpf läuft <b>gar nicht</b>. i bleibt ${S}.` };
} };

SUD.digitSum = { label: 'Ziffern-Schleifen (% 10, / 10)', topic: 'Schleifen', fn(r) {
  const form = r.int(0, 2);
  let n = r.int(100, 99999); if (n % 10 === 0) n += r.int(1, 9);
  const digits = String(n).split('').map(Number);
  let code, v, why;
  if (form === 0) {
    v = digits.reduce((a, b) => a + b, 0);
    code = `int n = ${n};\nint sum = 0;\nwhile (n > 0) {\n    sum += n % 10;\n    n /= 10;\n}\nSystem.out.println(sum);`;
    why = `Jede Runde: letzte Ziffer mit <code>% 10</code> addieren, mit <code>/ 10</code> abschneiden. Ziffern ${digits.reverse().join(', ')} → Quersumme <b>${v}</b>.`;
  } else if (form === 1) {
    v = digits.length;
    code = `int n = ${n};\nint count = 0;\nwhile (n > 0) {\n    n /= 10;\n    count++;\n}\nSystem.out.println(count);`;
    why = `Pro Runde fällt eine Stelle weg. ${n} hat <b>${v}</b> Stellen.`;
  } else {
    v = Number(digits.slice().reverse().join(''));
    code = `int n = ${n};\nint rev = 0;\nwhile (n > 0) {\n    rev = rev * 10 + n % 10;\n    n /= 10;\n}\nSystem.out.println(rev);`;
    why = `Die Ziffern werden von hinten nach vorn angehängt: Ergebnis <b>${v}</b> (Zahl rückwärts).`;
  }
  return { pts: 3, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

SUD.nested = { label: 'Geschachtelte Schleifen zählen', topic: 'Schleifen', fn(r) {
  const form = r.int(0, 2), R = r.int(3, 8), C = r.int(2, 7);
  let code, v, why;
  if (form === 0) {
    v = R * C; code = `int count = 0;\nfor (int i = 0; i < ${R}; i++) {\n    for (int j = 0; j < ${C}; j++) {\n        count++;\n    }\n}\nSystem.out.println(count);`;
    why = `Außen ${R} Runden, innen jedes Mal ${C}: ${R} · ${C} = <b>${v}</b>.`;
  } else if (form === 1) {
    v = R * (R + 1) / 2; code = `int count = 0;\nfor (int i = 1; i <= ${R}; i++) {\n    for (int j = 1; j <= i; j++) {\n        count++;\n    }\n}\nSystem.out.println(count);`;
    why = `Die innere Schleife läuft in Runde i genau i-mal: 1 + 2 + … + ${R} = <b>${v}</b>.`;
  } else {
    v = R * (R - 1) / 2; code = `int count = 0;\nfor (int i = 0; i < ${R}; i++) {\n    for (int j = 0; j < i; j++) {\n        count++;\n    }\n}\nSystem.out.println(count);`;
    why = `Innen läuft j von 0 bis i−1, also i-mal: 0 + 1 + … + ${R - 1} = <b>${v}</b>.`;
  }
  return { pts: 3, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

SUD.switchFall = { label: 'switch mit und ohne break', topic: 'Verzweigungen', fn(r) {
  const n = r.int(3, 4), v0 = r.int(1, 3), letters = r.shuffle(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']).slice(0, n + 1);
  const vals = [], brk = []; for (let i = 0; i < n; i++) { vals.push(v0 + i); brk.push(i < n - 1 && r.next() < 0.5); }
  const withDef = r.next() < 0.6, defL = letters[n];
  const hit = r.next() < 0.75 || !withDef;
  const inp = hit ? r.pick(vals) : v0 + n + r.int(1, 3);
  let out = '', start = hit ? vals.indexOf(inp) : n;
  for (let i = start; i < n; i++) { out += letters[i]; if (brk[i]) break; }
  let stopped = false; for (let i = start; i < n; i++) if (brk[i]) { stopped = true; break; }
  if (!stopped && withDef) out += defL;
  let code = `int n = ${inp};\nswitch (n) {\n`;
  for (let i = 0; i < n; i++) { code += `    case ${vals[i]}:\n        System.out.print("${letters[i]}");\n` + (brk[i] ? '        break;\n' : ''); }
  if (withDef) code += `    default:\n        System.out.print("${defL}");\n`;
  code += '}';
  return { pts: 3, ph: 'Buchstaben ohne Trennzeichen', code, wrap: 'main', expect: out, ans: out,
    prompt: `Was gibt das Programm aus? (<code>print</code> macht keinen Zeilenumbruch.)${jpre(code)}`,
    check: (s) => sameOut(s, out),
    solution: `<b>${out}</b><br>${hit ? `Der Einsprung erfolgt bei <code>case ${inp}</code>.` : `Kein <code>case</code> passt, es geht bei <code>default</code> weiter.`} Ohne <code>break</code> laufen die folgenden Fälle einfach mit (Fall-through), bis ein <code>break</code> kommt oder der switch endet.` };
} };

SUD.arrIndex = { label: 'Array: Index und Länge', topic: 'Arrays', fn(r) {
  const len = r.int(4, 7), a = uniqInts(r, len, 2, 40), form = r.int(0, 3);
  let expr, v, why;
  if (form === 0) { expr = 'a[a.length - 1]'; v = a[len - 1]; why = `<code>a.length</code> ist ${len}, der letzte Index ist ${len - 1}. a[${len - 1}] = ${v}.`; }
  else if (form === 1) { expr = 'a.length'; v = len; why = `<code>length</code> ist die Anzahl der Elemente (ohne Klammern bei Arrays): ${len}.`; }
  else if (form === 2) { expr = 'a[1] + a[3]'; v = a[1] + a[3]; why = `Index zählt ab 0: a[1] = ${a[1]}, a[3] = ${a[3]}. Summe ${v}.`; }
  else { expr = 'a[a.length / 2]'; v = a[Math.trunc(len / 2)]; why = `${len} / 2 = ${Math.trunc(len / 2)} (<code>int</code>-Division), also a[${Math.trunc(len / 2)}] = ${v}.`; }
  const code = `int[] a = ${jlist(a)};\nSystem.out.println(${expr});`;
  return { pts: 2, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

SUD.arrLoop = { label: 'Array und Schleife auswerten', topic: 'Arrays', fn(r) {
  const len = r.int(4, 7), a = uniqInts(r, len, 1, 30), form = r.int(0, 5);
  let body, tail, v, why; const T = r.pick([8, 10, 12, 15, 18]);
  if (form === 0) {
    let s = 0; const used = []; for (let i = 0; i < len; i += 2) { s += a[i]; used.push(a[i]); }
    v = s; body = 'int sum = 0;\nfor (int i = 0; i < a.length; i += 2) {\n    sum += a[i];\n}\n'; tail = 'sum';
    why = `Es werden die Indizes 0, 2, 4 … addiert: ${used.join(' + ')} = <b>${s}</b>.`;
  } else if (form === 1) {
    const c = a.filter((x) => x > T).length;
    v = c; body = `int count = 0;\nfor (int v : a) {\n    if (v > ${T}) {\n        count++;\n    }\n}\n`; tail = 'count';
    why = `Gezählt werden die Elemente größer als ${T}: ${a.filter((x) => x > T).join(', ') || 'keine'} → <b>${c}</b>.`;
  } else if (form === 2) {
    const b = a.slice(); for (let i = 1; i < len; i++) b[i] += b[i - 1];
    v = b[len - 1]; body = 'for (int i = 1; i < a.length; i++) {\n    a[i] = a[i] + a[i - 1];\n}\n'; tail = 'a[a.length - 1]';
    why = `Jedes Element wird zur Summe aller davor: ${jlist(b)}. Das letzte Element ist die Gesamtsumme <b>${v}</b>.`;
  } else if (form === 3) {
    v = a[len - 1]; body = 'int[] b = new int[a.length];\nfor (int i = 0; i < a.length; i++) {\n    b[a.length - 1 - i] = a[i];\n}\n'; tail = 'b[0]';
    why = `Die Reihenfolge wird umgedreht, b[0] bekommt a[${len - 1}] = <b>${v}</b>.`;
  } else if (form === 4) {
    v = a[2] * 2; body = 'for (int i = 0; i < a.length; i++) {\n    a[i] *= 2;\n}\n'; tail = 'a[2]';
    why = `Jedes Element wird verdoppelt (Zugriff über den Index ändert das Array): ${a[2]} · 2 = <b>${v}</b>.`;
  } else {
    v = a[0]; body = 'for (int v : a) {\n    v = v * 2;\n}\n'; tail = 'a[0]';
    why = `Falle: In der for-each-Schleife ist <code>v</code> nur eine <b>Kopie</b> des Elements. Das Array bleibt unverändert, a[0] = <b>${v}</b>.`;
  }
  const code = `int[] a = ${jlist(a)};\n${body}System.out.println(${tail});`;
  return { pts: 3, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

SUD.arrMaxIdx = { label: 'Maximum und Index suchen', topic: 'Arrays', fn(r) {
  const len = r.int(5, 8), a = uniqInts(r, len, 1, 60), askIdx = r.next() < 0.5, useMin = r.next() < 0.4;
  const cmp = useMin ? '<' : '>';
  let m = 0; for (let i = 1; i < len; i++) if (useMin ? a[i] < a[m] : a[i] > a[m]) m = i;
  const code = `int[] a = ${jlist(a)};\nint best = 0;\nfor (int i = 1; i < a.length; i++) {\n    if (a[i] ${cmp} a[best]) {\n        best = i;\n    }\n}\nSystem.out.println(${askIdx ? 'best' : 'a[best]'});`;
  const v = askIdx ? m : a[m];
  return { pts: 3, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus? (<code>best</code> speichert einen <b>Index</b>.)${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>Gesucht ist der Index des ${useMin ? 'kleinsten' : 'größten'} Elements: ${useMin ? 'Minimum' : 'Maximum'} ${a[m]} steht an Index ${m}. ${askIdx ? 'Ausgegeben wird der Index.' : 'Ausgegeben wird das Element a[best].'}` };
} };

SUD.arrSize = { label: 'Array: Größe und Standardwerte', topic: 'Arrays', fn(r) {
  const form = r.int(0, 2);
  let code, v, why, ph = 'Zahl', check, ans;
  if (form === 0) {
    const N = r.int(3, 12); v = N - 1; ans = String(v);
    code = `int[] a = new int[${N}];\nSystem.out.println(a.length - 1);`;
    why = `Das Array hat ${N} Elemente, die Indizes laufen von 0 bis ${N - 1}. Das ist der höchste gültige Index.`;
    check = (s) => jnear(s, v);
  } else if (form === 1) {
    const R = r.int(2, 6), C = r.int(2, 6); v = R * C; ans = String(v);
    code = `int[][] m = new int[${R}][${C}];\nSystem.out.println(m.length * m[0].length);`;
    why = `<code>m.length</code> = ${R} Zeilen, <code>m[0].length</code> = ${C} Spalten → ${R} · ${C} = ${v} Elemente.`;
    check = (s) => jnear(s, v);
  } else {
    const T = r.pick([['int', '0'], ['double', '0.0'], ['boolean', 'false'], ['String', 'null']]);
    v = T[1]; ans = T[1]; ph = 'Ausgabe';
    code = `${T[0]}[] a = new ${T[0]}[3];\nSystem.out.println(a[0]);`;
    why = `Neue Arrays werden automatisch mit Standardwerten gefüllt: Zahlen 0 bzw. 0.0, <code>boolean</code> false, Referenztypen wie <code>String</code> <code>null</code>.`;
    check = (s) => (T[0] === 'int' || T[0] === 'double' ? jnear(s, 0) : stripQ(s).toLowerCase() === T[1]);
  }
  return { pts: 2, ph, code, wrap: 'main', expect: String(v), ans,
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check,
    solution: `<b>${v}</b><br>${why}` };
} };

SUD.arr2d = { label: 'Zweidimensionales Array', topic: 'Arrays', fn(r) {
  const R = r.int(2, 4), C = r.int(3, 5), ri = r.int(0, R - 1), ci = r.int(0, C - 1), form = r.int(0, 2);
  const fs = [['i * ' + C + ' + j', (i, j) => i * C + j, `Jede Zeile beginnt bei i · ${C}, dann wird j addiert.`], ['i + j', (i, j) => i + j, 'Summe aus Zeilen- und Spaltenindex.'], ['i * j', (i, j) => i * j, 'Produkt aus Zeilen- und Spaltenindex (Zeile 0 und Spalte 0 ergeben immer 0).']];
  const f = fs[form], v = f[1](ri, ci);
  const code = `int[][] m = new int[${R}][${C}];\nfor (int i = 0; i < ${R}; i++) {\n    for (int j = 0; j < ${C}; j++) {\n        m[i][j] = ${f[0]};\n    }\n}\nSystem.out.println(m[${ri}][${ci}]);`;
  return { pts: 3, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus? (Der erste Index ist die Zeile, der zweite die Spalte.)${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>m[${ri}][${ci}] = ${f[0].replace(/i/g, ri).replace(/j/g, ci)} = ${v}. ${f[2]}` };
} };

SUD.callByValue = { label: 'Parameterübergabe (call-by-value)', topic: 'Methoden', fn(r) {
  const form = r.int(0, 4), K = r.int(2, 9), N = r.int(3, 20), V = r.int(50, 99), F = r.int(1, 9);
  let code, v, why;
  if (form === 0) {
    v = N; code = `static void change(int x) {\n    x = x + ${K};\n}\n\npublic static void main(String[] args) {\n    int n = ${N};\n    change(n);\n    System.out.println(n);\n}`;
    why = `Bei primitiven Typen wird der <b>Wert kopiert</b> (call-by-value). Die Methode ändert nur ihre eigene Kopie x, n bleibt ${N}.`;
  } else if (form === 1) {
    v = N + K; code = `static int change(int x) {\n    return x + ${K};\n}\n\npublic static void main(String[] args) {\n    int n = ${N};\n    n = change(n);\n    System.out.println(n);\n}`;
    why = `Das Ergebnis wird mit <code>return</code> zurückgegeben und <code>n</code> zugewiesen: ${N} + ${K} = ${v}.`;
  } else if (form === 2) {
    v = V; code = `static void fill(int[] a) {\n    a[0] = ${V};\n}\n\npublic static void main(String[] args) {\n    int[] arr = {${F}, 2, 3};\n    fill(arr);\n    System.out.println(arr[0]);\n}`;
    why = `Bei Arrays wird die <b>Referenz</b> kopiert. Beide Variablen zeigen auf dasselbe Array, die Änderung am Element ist also auch in main sichtbar: ${V}.`;
  } else if (form === 3) {
    v = F; code = `static void reset(int[] a) {\n    a = new int[]{0, 0, 0};\n}\n\npublic static void main(String[] args) {\n    int[] arr = {${F}, 2, 3};\n    reset(arr);\n    System.out.println(arr[0]);\n}`;
    why = `In der Methode wird nur die <b>lokale Referenz</b> a auf ein neues Array umgebogen. Das Array in main bleibt unberührt: arr[0] = ${F}.`;
  } else {
    v = N; code = `static int twice(int x) {\n    return x * 2;\n}\n\npublic static void main(String[] args) {\n    int n = ${N};\n    twice(n);\n    System.out.println(n);\n}`;
    why = `Der Rückgabewert wird nicht gespeichert, er verfällt. n ändert sich nie (call-by-value), Ausgabe ${N}.`;
  }
  return { pts: 3, ph: 'Zahl', code, wrap: 'class', expect: String(v), ans: String(v),
    prompt: `Was gibt <code>main</code> aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

const SUD_WIDEN = ['char', 'int', 'long', 'float', 'double'];
SUD.overload = { label: 'Überladung: welche Methode wird gerufen?', topic: 'Methoden', fn(r) {
  const lits = { int: String(r.int(2, 99)), char: "'" + r.pick(['a', 'k', 'x', 'z', 'm']) + "'", long: r.int(2, 99) + 'L', float: (r.int(11, 99) / 10 + 0.05).toFixed(2).replace(/0$/, '') + 'f', double: (r.int(11, 99) / 10 + 0.5).toFixed(1), String: '"' + r.pick(['hi', 'abc', 'Java', 'ok']) + '"' };
  const mn = r.pick(['show', 'print2', 'test', 'ausgabe']);
  let overloads, argT, best;
  for (let guard = 0; guard < 200; guard++) {
    const pool = r.shuffle(['int', 'long', 'double', 'String']).slice(0, 3);
    overloads = ['int', 'long', 'double', 'String'].filter((p) => pool.indexOf(p) >= 0);
    argT = r.pick(['int', 'char', 'long', 'float', 'double', 'String']);
    const appl = overloads.filter((p) => (argT === 'String' ? p === 'String' : p !== 'String' && SUD_WIDEN.indexOf(p) >= SUD_WIDEN.indexOf(argT)));
    if (!appl.length) continue;
    best = appl.slice().sort((x, y) => SUD_WIDEN.indexOf(x) - SUD_WIDEN.indexOf(y))[0];
    if (argT === 'String') best = 'String';
    break;
  }
  const lit = lits[argT];
  const code = overloads.map((p) => `static void ${mn}(${p} x) {\n    System.out.println("${p}");\n}`).join('\n\n') + `\n\npublic static void main(String[] args) {\n    ${mn}(${lit});\n}`;
  const exact = best === argT;
  return { pts: 3, ph: 'int, long, double oder String', code, wrap: 'class', expect: best, ans: best,
    prompt: `Welche Zeile gibt das Programm aus?${jpre(code)}`,
    check: (s) => String(s).trim().toLowerCase().replace(/["']/g, '') === best.toLowerCase(),
    solution: `<b>${best}</b><br>Das Argument <code>${jesc(lit)}</code> hat den Typ <code>${argT}</code>. ${exact ? 'Es gibt eine Methode mit genau passendem Parametertyp, die wird gewählt.' : `Eine genau passende Methode fehlt, der Compiler wählt deshalb die <b>nächstgrößere</b> passende Variante (Reihenfolge: char → int → long → float → double): <code>${best}</code>.`} Der Rückgabetyp spielt bei der Auswahl keine Rolle.` };
} };

const ZB = { rules: 'Preis je Zahnbürste 2,50 €. Rabatte und Aufschläge wirken nacheinander, jeweils auf den schon veränderten Preis: <b>Menge</b> ab 500 Stück −5 %, ab 20.000 Stück −10 % (statt −5 %) · <b>Kategorie w (weich)</b> mit <b>Griff k (klein)</b> −5 %; <b>m oder h</b> mit <b>k</b> −2 % · <b>w</b> mit <b>n (normal)</b> oder <b>g (groß)</b> −1 % · <b>h (hart)</b> mit <b>n</b> +2,5 %, <b>h</b> mit <b>g</b> +5 %.' };
const zbCalc = (menge, kat, griff) => {
  let p = menge * 2.5; const st = [`${menge} · 2,50 € = ${fmtNum(p, 2)} €`];
  if (menge >= 20000) { p *= 0.9; st.push(`Menge ≥ 20.000: −10 % → ${fmtNum(p, 3)} €`); }
  else if (menge >= 500) { p *= 0.95; st.push(`Menge ≥ 500: −5 % → ${fmtNum(p, 3)} €`); }
  if (griff === 'k') { if (kat === 'w') { p *= 0.95; st.push(`w und k: −5 % → ${fmtNum(p, 3)} €`); } else { p *= 0.98; st.push(`${kat} und k: −2 % → ${fmtNum(p, 3)} €`); } }
  if (kat === 'w' && (griff === 'n' || griff === 'g')) { p *= 0.99; st.push(`w und ${griff}: −1 % → ${fmtNum(p, 3)} €`); }
  if (kat === 'h' && griff === 'n') { p *= 1.025; st.push(`h und n: +2,5 % → ${fmtNum(p, 3)} €`); }
  if (kat === 'h' && griff === 'g') { p *= 1.05; st.push(`h und g: +5 % → ${fmtNum(p, 3)} €`); }
  return { p, st };
};
SUD.zahnbuerste = { label: 'Black-Box-Test: Erwartungswert berechnen', topic: 'Testen', fn(r) {
  const menge = r.pick([r.int(20, 499), 499, 500, r.int(501, 19999), 19999, 20000, r.int(20001, 40000), 500, 20000]);
  const kat = r.pick(['w', 'm', 'h']), griff = r.pick(['g', 'n', 'k']);
  const names = { w: 'weich', m: 'mittelhart', h: 'hart', g: 'groß', n: 'normal', k: 'klein' };
  const c = zbCalc(menge, kat, griff), v = Math.round(c.p * 100) / 100;
  return { pts: 3, ph: 'Betrag in €', code: null, wrap: null, expect: String(v), ans: String(v),
    prompt: `<div class="muted">${ZB.rules}</div>Berechne den <b>erwarteten Endpreis</b> (auf Cent gerundet) für den Testfall: Menge <b>${fmtNum(menge, 0)}</b>, Kategorie <b>${kat}</b> (${names[kat]}), Griff <b>${griff}</b> (${names[griff]}).`,
    check: (s) => near(s, v, 0.011),
    solution: `<b>${fmtNum(v, 2)} €</b><br>${c.st.join('<br>')}<br><small>Zwischenwerte nicht runden, erst das Endergebnis auf Cent. Grenzwerte (499/500 und 19.999/20.000) gehören immer in einen Black-Box-Test.</small>` };
} };


/* ===== SUD-Generatoren: Sortieren, Rekursion, Quicksort (LS07) ===== */
// Schreibweise wie auf den Folien des Lehrers: Bubblesort vergleicht arr[i - 1] mit arr[i],
// Selectionsort mit Einfügeposition i und minPos, Insertionsort mit temp und j,
// Quicksort mit pivot = letztes Element, i von links, j ab dem vorletzten Element.
const SORT_START = [43, 2, 47, 17, 4, 8, 15];
const swapA = (a, x, y) => { const t = a[x]; a[x] = a[y]; a[y] = t; };
const spaced = (a) => a.join(' ');

function bubbleTrace(src, variante) { // 'klassisch' | 'einfach' | 'zweifach'
  const a = src.slice(), n = a.length, passes = []; let cmp = 0, swaps = 0;
  for (let j = 1; j < n; j++) {
    let getauscht = false, sw = 0; const end = variante === 'zweifach' ? n - j : n - 1;
    for (let i = 1; i <= end; i++) { cmp++; if (a[i - 1] > a[i]) { swapA(a, i - 1, i); swaps++; sw++; getauscht = true; } }
    passes.push({ arr: a.slice(), sw, bis: end });
    if (!getauscht && variante !== 'klassisch') break;
  }
  return { passes, cmp, swaps, result: a };
}
function selectionTrace(src) {
  const a = src.slice(), n = a.length, passes = []; let cmp = 0;
  for (let i = 0; i < n - 1; i++) {
    let minPos = i;
    for (let j = i + 1; j < n; j++) { cmp++; if (a[j] < a[minPos]) minPos = j; }
    const tausch = [a[i], a[minPos]];
    swapA(a, i, minPos);
    passes.push({ arr: a.slice(), i, minPos, tausch });
  }
  return { passes, cmp, result: a };
}
function insertionTrace(src) {
  const a = src.slice(), n = a.length, passes = []; let shifts = 0;
  for (let i = 1; i < n; i++) {
    const temp = a[i]; let j = i;
    while (j !== 0 && temp < a[j - 1]) { a[j] = a[j - 1]; j--; shifts++; }
    a[j] = temp;
    passes.push({ arr: a.slice(), i, temp, ziel: j, verschoben: i - j });
  }
  return { passes, shifts, result: a };
}
function teileJS(a, links, rechts, log) {
  const pivot = a[rechts]; let i = links, j = rechts - 1;
  while (i <= j) {
    while (i <= j && a[i] <= pivot) i++;
    while (j >= i && a[j] > pivot) j--;
    if (i < j) { if (log) log.push(`tausche feld[${i}] = ${a[i]} mit feld[${j}] = ${a[j]}`); swapA(a, i, j); }
  }
  if (log) log.push(`i = ${i} &gt; j = ${j}: Pivot ${pivot} mit feld[${i}] = ${a[i]} tauschen`);
  swapA(a, i, rechts);
  return i;
}
function quickTrace(src) {
  const a = src.slice(), calls = [];
  const qs = (l, r, tiefe) => {
    if (l < r) {
      const vor = a.slice(l, r + 1), log = [], p = teileJS(a, l, r, log);
      calls.push({ l, r, tiefe, vor, pivot: a[p], p, nach: a.slice(), log });
      qs(l, p - 1, tiefe + 1); qs(p + 1, r, tiefe + 1);
    }
  };
  qs(0, a.length - 1, 1);
  return { calls, result: a, tiefe: calls.reduce((m, c) => Math.max(m, c.tiefe), 0) };
}
/* Tabellen für Lernhilfe und Lösungen */
function passTable(start, rows, head, cells) {
  return `<div class="scroll"><table class="tbl"><thead><tr><th>${head}</th><th>Array danach</th><th>Was ist passiert?</th></tr></thead><tbody>
    <tr><td>Start</td><td><code>${jlist(start)}</code></td><td></td></tr>${rows.map((p, k) => `<tr><td>${k + 1}</td><td><code>${jlist(p.arr)}</code></td><td>${cells(p, k)}</td></tr>`).join('')}</tbody></table></div>`;
}
const bubbleTable = (src, v) => passTable(src, bubbleTrace(src, v).passes, 'Durchlauf j', (p, k) => `Vergleiche bis i = ${p.bis}, ${p.sw} Vertauschung${p.sw === 1 ? '' : 'en'}${p.sw === 0 ? ' → <b>kein Tausch, fertig</b>' : ''}`);
const selectionTable = (src) => passTable(src, selectionTrace(src).passes, 'Durchlauf', (p) => `i = ${p.i}, minPos = ${p.minPos}: ${p.i === p.minPos ? `${p.tausch[0]} ist schon das Minimum (tauscht mit sich selbst)` : `tausche ${p.tausch[0]} und ${p.tausch[1]}`}`);
const insertionTable = (src) => passTable(src, insertionTrace(src).passes, 'Durchlauf', (p) => `i = ${p.i}, temp = ${p.temp}: ${p.verschoben === 0 ? 'bleibt stehen (größer gleich dem linken Nachbarn)' : `${p.verschoben} Element${p.verschoben === 1 ? '' : 'e'} nach rechts geschoben, temp an Index ${p.ziel}`}`);
function quickTable(src) {
  const t = quickTrace(src);
  return `<div class="scroll"><table class="tbl"><thead><tr><th>Aufruf</th><th>Tiefe</th><th>Teilfolge vorher</th><th>Pivot</th><th>Ablauf</th><th>Array danach</th></tr></thead><tbody>${t.calls.map((c, k) =>
    `<tr><td>quickSort(feld, ${c.l}, ${c.r})</td><td>${c.tiefe}</td><td><code>${jlist(c.vor)}</code></td><td>${c.pivot} → Index ${c.p}</td><td>${c.log.join('<br>')}</td><td><code>${jlist(c.nach)}</code></td></tr>`).join('')}</tbody></table></div>
    <p class="muted">Ergebnis: <code>${jlist(t.result)}</code> · Aufruftiefe ${t.tiefe}. Teilfolgen mit weniger als 2 Elementen werden nicht mehr bearbeitet (<code>links &lt; rechts</code> ist falsch).</p>`;
}
const SORT_CODE = {
  bubble: (k) => `for (int j = 1; j <= ${k}; j++) {            // nur ${k} Durchl${k === 1 ? 'auf' : 'äufe'}\n    for (int i = 1; i <= a.length - j; i++) {\n        if (a[i - 1] > a[i]) {\n            int temp = a[i - 1];\n            a[i - 1] = a[i];\n            a[i] = temp;\n        }\n    }\n}`,
  selection: (k) => `for (int i = 0; i < ${k}; i++) {             // nur ${k} Durchl${k === 1 ? 'auf' : 'äufe'}\n    int minPos = i;\n    for (int j = i + 1; j < a.length; j++) {\n        if (a[j] < a[minPos]) {\n            minPos = j;\n        }\n    }\n    int temp = a[i];\n    a[i] = a[minPos];\n    a[minPos] = temp;\n}`,
  insertion: (k) => `for (int i = 1; i <= ${k}; i++) {            // nur ${k} Durchl${k === 1 ? 'auf' : 'äufe'}\n    int temp = a[i];\n    int j = i;\n    while (j != 0 && temp < a[j - 1]) {\n        a[j] = a[j - 1];\n        j--;\n    }\n    a[j] = temp;\n}`
};
const PRINT_ARR = 'for (int v : a) {\n    System.out.print(v + " ");\n}';
function sortRunGen(alg, name) {
  return function (r) {
    const a = uniqInts(r, r.int(6, 7), 1, 60), k = r.int(1, 2);
    const tr = alg === 'bubble' ? bubbleTrace(a, 'zweifach') : alg === 'selection' ? selectionTrace(a) : insertionTrace(a);
    const res = tr.passes[Math.min(k, tr.passes.length) - 1].arr;
    const code = `int[] a = ${jlist(a)};\n${SORT_CODE[alg](k)}\n${PRINT_ARR}`;
    const table = alg === 'bubble' ? bubbleTable(a, 'zweifach') : alg === 'selection' ? selectionTable(a) : insertionTable(a);
    const why = alg === 'bubble' ? `Pro Durchlauf werden benachbarte Elemente verglichen und getauscht, wenn der Vorgänger größer ist. Das größte Element „blubbert“ dabei ganz nach rechts.`
      : alg === 'selection' ? `Pro Durchlauf wird das kleinste Element des unsortierten Rests gesucht (minPos) und mit der Einfügeposition i getauscht.`
      : `Pro Durchlauf wird a[i] in temp gemerkt, größere Elemente links davon werden nach rechts geschoben und temp in die Lücke gesetzt.`;
    return { pts: 3, ph: 'Zahlen mit Leerzeichen, z. B. 2 4 8', code, wrap: 'main', expect: spaced(res), ans: spaced(res),
      prompt: `Was gibt das Programm aus? (${name}, nur ${k} Durchl${k === 1 ? 'auf' : 'äufe'})${jpre(code)}`,
      check: (s) => sameInts(s, res),
      solution: `<b>${spaced(res)}</b><br>${why} Die Tabelle zeigt alle Durchläufe, gefragt war Zeile ${k}:${table}` };
  };
}
SUD.bubbleRun = { label: 'Bubblesort: Zwischenstand', topic: 'Sortieren', fn: sortRunGen('bubble', 'Bubblesort') };
SUD.selectionRun = { label: 'Selectionsort: Zwischenstand', topic: 'Sortieren', fn: sortRunGen('selection', 'Selectionsort') };
SUD.insertionRun = { label: 'Insertionsort: Zwischenstand', topic: 'Sortieren', fn: sortRunGen('insertion', 'Insertionsort') };

const ALG_NAMES = { bubble: 'Bubblesort', selection: 'Selectionsort', insertion: 'Insertionsort' };
const algOf = (s) => { const n = String(s).toLowerCase().replace(/[^a-z]/g, ''); const hit = []; if (/bubb|blase/.test(n)) hit.push('bubble'); if (/sel|auswahl|minim/.test(n)) hit.push('selection'); if (/ins|einf|karte/.test(n)) hit.push('insertion'); return hit.length === 1 ? hit[0] : null; };
SUD.sortWhich = { label: 'Welcher Sortieralgorithmus war das?', topic: 'Sortieren', fn(r) {
  let a, k, res, alg, tries = 0;
  do {
    a = uniqInts(r, 6, 1, 60); k = r.int(1, 2);
    res = { bubble: bubbleTrace(a, 'zweifach').passes, selection: selectionTrace(a).passes, insertion: insertionTrace(a).passes };
    for (const x in res) res[x] = (res[x][k - 1] || res[x][res[x].length - 1]).arr.join(',');
    tries++;
  } while ((res.bubble === res.selection || res.bubble === res.insertion || res.selection === res.insertion) && tries < 200);
  alg = r.pick(['bubble', 'selection', 'insertion']);
  const st = res[alg].split(',').map(Number);
  return { pts: 2, ph: 'Bubblesort, Selectionsort oder Insertionsort', ans: ALG_NAMES[alg],
    prompt: `Ein Array wird aufsteigend sortiert. Nach dem <b>${k}. Durchlauf</b> sieht es so aus. Welcher Algorithmus wurde verwendet?<div class="q2">Start: <code>${jlist(a)}</code><br>Nach ${k} Durchl${k === 1 ? 'auf' : 'äufen'}: <code>${jlist(st)}</code></div>`,
    check: (s) => algOf(s) === alg,
    solution: `<b>${ALG_NAMES[alg]}</b><br>Nach ${k} Durchl${k === 1 ? 'auf' : 'äufen'} ergäbe Bubblesort <code>{${res.bubble.replace(/,/g, ', ')}}</code>, Selectionsort <code>{${res.selection.replace(/,/g, ', ')}}</code> und Insertionsort <code>{${res.insertion.replace(/,/g, ', ')}}</code>.<br><small>Erkennungszeichen: <b>Bubblesort</b> hat das <b>größte</b> Element ganz rechts. <b>Selectionsort</b> hat das <b>kleinste</b> Element ganz links, sonst wurde nur ein Paar getauscht. <b>Insertionsort</b> hat nur die <b>ersten k + 1 Elemente</b> umsortiert, der Rest ist unverändert.</small>` };
} };

SUD.sortCount = { label: 'Sortieren: Vergleiche, Tausche, Durchläufe zählen', topic: 'Sortieren', fn(r) {
  const form = r.int(0, 3), n = r.int(5, 7), a = uniqInts(r, n, 1, 60);
  let code, v, why;
  if (form === 0) {
    const t = bubbleTrace(a, 'zweifach'); v = t.swaps;
    code = `int[] a = ${jlist(a)};\nint tausche = 0;\nfor (int j = 1; j < a.length; j++) {\n    for (int i = 1; i <= a.length - j; i++) {\n        if (a[i - 1] > a[i]) {\n            int temp = a[i - 1];\n            a[i - 1] = a[i];\n            a[i] = temp;\n            tausche++;\n        }\n    }\n}\nSystem.out.println(tausche);`;
    why = `Durchläufe einzeln abzählen: ${t.passes.map((p, k) => `${k + 1}. Durchlauf ${p.sw}`).join(', ')}. Summe ${v}.<br><small>Trick: Bubblesort tauscht genau so oft, wie es „falsch herum“ stehende Paare gibt (ein größeres Element steht links von einem kleineren).</small>`;
  } else if (form === 1) {
    const t = bubbleTrace(a, 'einfach'); v = t.passes.length;
    code = `int[] a = ${jlist(a)};\nint durchlaeufe = 0;\nboolean getauscht = true;\nfor (int j = 1; j < a.length && getauscht; j++) {\n    getauscht = false;\n    durchlaeufe++;\n    for (int i = 1; i < a.length; i++) {\n        if (a[i - 1] > a[i]) {\n            int temp = a[i - 1];\n            a[i - 1] = a[i];\n            a[i] = temp;\n            getauscht = true;\n        }\n    }\n}\nSystem.out.println(durchlaeufe);`;
    why = `Optimierter Bubblesort: Er bricht ab, sobald ein Durchlauf <b>ohne Tausch</b> war. Dieser letzte Prüfdurchlauf zählt mit. Mehr als N − 1 = ${n - 1} Durchläufe gibt es nie (Bedingung <code>j &lt; a.length</code>).${bubbleTable(a, 'einfach')}`;
  } else if (form === 2) {
    v = (n - 1) * (n - 1);
    code = `int[] a = ${jlist(a)};\nint vergleiche = 0;\nfor (int j = 1; j < a.length; j++) {\n    for (int i = 1; i < a.length; i++) {\n        vergleiche++;\n        if (a[i - 1] > a[i]) {\n            int temp = a[i - 1];\n            a[i - 1] = a[i];\n            a[i] = temp;\n        }\n    }\n}\nSystem.out.println(vergleiche);`;
    why = `Klassischer Bubblesort: N − 1 = ${n - 1} Durchläufe mit je N − 1 = ${n - 1} Vergleichen, unabhängig von den Werten: ${n - 1} · ${n - 1} = ${v}.`;
  } else {
    v = n * (n - 1) / 2;
    code = `int[] a = ${jlist(a)};\nint vergleiche = 0;\nfor (int i = 0; i < a.length - 1; i++) {\n    int minPos = i;\n    for (int j = i + 1; j < a.length; j++) {\n        vergleiche++;\n        if (a[j] < a[minPos]) {\n            minPos = j;\n        }\n    }\n    int temp = a[i];\n    a[i] = a[minPos];\n    a[minPos] = temp;\n}\nSystem.out.println(vergleiche);`;
    why = `Selectionsort vergleicht im 1. Durchlauf ${n - 1}-mal, im 2. ${n - 2}-mal … zuletzt 1-mal: ${Array.from({ length: n - 1 }, (_, k) => n - 1 - k).join(' + ')} = ${v} (= N · (N − 1) / 2). Die Werte spielen keine Rolle.`;
  }
  return { pts: 3, ph: 'Zahl', code, wrap: 'main', expect: String(v), ans: String(v),
    prompt: `Was gibt das Programm aus?${jpre(code)}`,
    check: (s) => jnear(s, v),
    solution: `<b>${v}</b><br>${why}` };
} };

const TEILE_CODE = `static int teile(int[] feld, int links, int rechts) {\n    int pivot = feld[rechts];\n    int i = links;\n    int j = rechts - 1;\n    while (i <= j) {\n        while (i <= j && feld[i] <= pivot) {\n            i++;\n        }\n        while (j >= i && feld[j] > pivot) {\n            j--;\n        }\n        if (i < j) {\n            int temp = feld[i];\n            feld[i] = feld[j];\n            feld[j] = temp;\n        }\n    }\n    int temp = feld[i];\n    feld[i] = feld[rechts];\n    feld[rechts] = temp;\n    return i;\n}`;
SUD.quickPart = { label: 'Quicksort: erster Teilungsschritt', topic: 'Rekursion & Quicksort', fn(r) {
  const n = r.int(6, 8), a = uniqInts(r, n, 1, 60), askIdx = r.next() < 0.4;
  const b = a.slice(), log = [], p = teileJS(b, 0, n - 1, log);
  const v = askIdx ? String(p) : spaced(b);
  const code = `${TEILE_CODE}\n\npublic static void main(String[] args) {\n    int[] feld = ${jlist(a)};\n    int p = teile(feld, 0, feld.length - 1);\n${askIdx ? '    System.out.println(p);' : '    for (int v : feld) {\n        System.out.print(v + " ");\n    }'}\n}`;
  return { pts: 4, ph: askIdx ? 'Index' : 'Zahlen mit Leerzeichen', code, wrap: 'class', expect: v, ans: v,
    prompt: `Was gibt <code>main</code> aus? (${askIdx ? 'Index, an dem das Pivotelement landet' : 'Array nach dem ersten Teilungsschritt'})${jpre(code)}`,
    check: (s) => askIdx ? jnear(s, p) : sameInts(s, b),
    solution: `<b>${v}</b><br>Pivot ist das letzte Element (${a[n - 1]}). i sucht von links ein Element <b>größer</b> als das Pivot, j sucht von rechts (ab dem vorletzten) ein Element <b>kleiner oder gleich</b>. Ablauf:<br>${log.join('<br>')}<br>Danach: <code>${jlist(b)}</code>. Links von Index ${p} ist alles kleiner, rechts alles größer als ${a[n - 1]}.` };
} };

SUD.recursion = { label: 'Rekursion auswerten', topic: 'Rekursion & Quicksort', fn(r) {
  const form = r.int(0, 5);
  let code, v, why, ph = 'Zahl';
  if (form === 0) {
    const z = r.int(1000, 99999), d = String(z).split('').map(Number);
    v = String(d.reduce((x, y) => x + y, 0));
    code = `static int qsum(int zahl) {\n    int erg = 0;\n    if (zahl < 10) {\n        erg = zahl;\n    } else {\n        erg = (zahl % 10) + qsum(zahl / 10);\n    }\n    return erg;\n}\n\npublic static void main(String[] args) {\n    System.out.println(qsum(${z}));\n}`;
    why = `Quersumme (Beispiel von den Folien): jeder Aufruf nimmt die letzte Ziffer (<code>% 10</code>) und ruft sich mit dem Rest (<code>/ 10</code>) auf, bis eine einstellige Zahl übrig ist: ${d.slice().reverse().join(' + ')} = ${v}.`;
  } else if (form === 1) {
    const z = r.int(100, 999999), k = String(z).length; v = String(k);
    code = `static int zaehler = 0;\n\nstatic int qsum(int zahl) {\n    zaehler++;\n    if (zahl < 10) {\n        return zahl;\n    }\n    return (zahl % 10) + qsum(zahl / 10);\n}\n\npublic static void main(String[] args) {\n    qsum(${z});\n    System.out.println(zaehler);\n}`;
    why = `Jeder Aufruf entfernt eine Ziffer, der letzte Aufruf (Abbruchbedingung <code>zahl &lt; 10</code>) hat noch eine Ziffer. ${z} hat ${k} Ziffern, also ${k} Aufrufe (Aufruftiefe ${k}).`;
  } else if (form === 2) {
    const n = r.int(3, 7); let f = 1; for (let i = 2; i <= n; i++) f *= i; v = String(f);
    code = `static int fak(int n) {\n    if (n <= 1) {\n        return 1;\n    }\n    return n * fak(n - 1);\n}\n\npublic static void main(String[] args) {\n    System.out.println(fak(${n}));\n}`;
    why = `fak(${n}) = ${Array.from({ length: n }, (_, k) => n - k).join(' · ')} = ${f}. Abbruch bei n ≤ 1, danach werden die Ergebnisse rückwärts zusammengesetzt.`;
  } else if (form === 3 || form === 4) {
    const n = r.int(3, 6), vor = form === 3, seq = Array.from({ length: n }, (_, k) => n - k);
    const out = vor ? seq : seq.slice().reverse(); v = spaced(out); ph = 'Zahlen mit Leerzeichen';
    code = `static void zaehle(int n) {\n    if (n > 0) {\n${vor ? '        System.out.print(n + " ");\n        zaehle(n - 1);' : '        zaehle(n - 1);\n        System.out.print(n + " ");'}\n    }\n}\n\npublic static void main(String[] args) {\n    zaehle(${n});\n}`;
    why = vor ? `Die Ausgabe steht <b>vor</b> dem rekursiven Aufruf: Jeder Aufruf gibt zuerst seine Zahl aus und ruft dann den nächsten auf: ${v}.`
      : `Die Ausgabe steht <b>nach</b> dem rekursiven Aufruf: Zuerst wird bis n = 0 hinabgestiegen, ausgegeben wird erst auf dem Rückweg (Last in, first out): ${v}.`;
  } else {
    const b = r.int(2, 4), e = r.int(2, 5); v = String(Math.pow(b, e));
    code = `static int potenz(int basis, int exp) {\n    if (exp == 0) {\n        return 1;\n    }\n    return basis * potenz(basis, exp - 1);\n}\n\npublic static void main(String[] args) {\n    System.out.println(potenz(${b}, ${e}));\n}`;
    why = `potenz(${b}, ${e}) = ${Array(e).fill(b).join(' · ')} · 1 = ${v}. Abbruch bei exp == 0 (liefert 1).`;
  }
  return { pts: 3, ph, code, wrap: 'class', expect: v, ans: v,
    prompt: `Was gibt <code>main</code> aus?${jpre(code)}`,
    check: (s) => ph === 'Zahl' ? jnear(s, Number(v)) : sameInts(s, v.split(' ').map(Number)),
    solution: `<b>${v}</b><br>${why}` };
} };


/* ======================= SUD – LERNHILFE (Java) ======================= */
/* J(code, w): Codeblock. w = 'main' (Anweisungen), 'class' (Methoden/Klassenrumpf), 'skip' (absichtlich fehlerhaft, wird nicht kompiliert) */
const J = (src, w) => '<pre class="code' + (w === 'skip' ? ' bad' : '') + '" data-w="' + (w || 'main') + '"><code>' + jesc(String(src).replace(/^\n/, '').replace(/\s+$/, '')) + '</code></pre>';

D.lern.sud = [];

D.lern.sud.push({ id: 'ls01', title: '1 · LS01: Ausgabe, Variablen, Datentypen, Operatoren, Eingabe', html: RAW`
<div class="box"><b>Grundgerüst:</b> Ein Programm besteht aus einer Klasse mit der Methode <code>main</code>. Jede Anweisung endet mit einem <b>Semikolon</b>, zusammengehörige Anweisungen stehen in <b>geschweiften Klammern</b>.</div>
${J(RAW`
public class Main {
    public static void main(String[] args) {
        System.out.println("Hallo");   // mit Zeilenumbruch
        System.out.print("Welt");      // ohne Zeilenumbruch
    }
}`, 'skip')}

<h4>Escape-Sequenzen in Texten</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Eingabe</th><th>Bedeutung</th><th>Beispiel</th></tr></thead><tbody>
<tr><td><code>\n</code></td><td>Zeilenumbruch</td><td><code>"Zeile 1\nZeile 2"</code></td></tr>
<tr><td><code>\t</code></td><td>Tabulator</td><td><code>"a\tb"</code></td></tr>
<tr><td><code>\"</code></td><td>Anführungszeichen im Text</td><td><code>"Er sagt \"Hi\""</code></td></tr>
<tr><td><code>\\</code></td><td>ein Backslash</td><td><code>"\\HIN\\"</code> gibt <code>\HIN\</code> aus</td></tr>
<tr><td><code>\'</code></td><td>Hochkomma (bei <code>char</code>)</td><td><code>char c = '\'';</code></td></tr></tbody></table></div>

<h4>Variablen</h4>
<div class="box">Bei der <b>Deklaration</b> passieren drei Dinge: <b>Speicherplatz wird reserviert</b>, der <b>Datentyp wird festgelegt</b>, ein <b>Name wird vergeben</b>. Deklariert wird <b>einmal</b>, verwendet kann die Variable <b>beliebig oft</b> werden. Der Zuweisungsoperator ist <code>=</code>: rechts wird berechnet, das Ergebnis wird links gespeichert.</div>
${J(RAW`
int alter;                 // Deklaration
alter = 19;                // Zuweisung
double preis = 2.99;       // Deklaration und Initialisierung in einem Schritt
alter = alter + 1;         // rechts zuerst rechnen (19 + 1), dann in alter speichern
String name = "Silke";
name = name + " Muster";   // Texte verketten`)}
<p><b>Namen:</b> sprechend (<code>alterNachbar</code> statt <code>x</code>), <b>camelCase</b> (klein beginnen, Wortanfänge groß), keine Schlüsselwörter, nicht mit einer Ziffer beginnen, Groß- und Kleinschreibung zählt (<code>Alter</code> ≠ <code>alter</code>). Klassen beginnen groß (<code>Main</code>), Konstanten schreibt man groß: <code>final double MWST = 0.19;</code></p>

<h4>Datentypen</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Typ</th><th>Inhalt</th><th>Wertebereich / Besonderheit</th><th>Beispiel</th></tr></thead><tbody>
<tr><td><code>byte</code></td><td>ganze Zahl</td><td>−128 … 127 (8 Bit)</td><td><code>byte b = 100;</code></td></tr>
<tr><td><code>short</code></td><td>ganze Zahl</td><td>−32.768 … 32.767 (16 Bit)</td><td><code>short s = 1000;</code></td></tr>
<tr><td><code>int</code></td><td>ganze Zahl</td><td>−2.147.483.648 … 2.147.483.647 (32 Bit), <b>Standard für ganze Zahlen</b></td><td><code>int alter = 19;</code></td></tr>
<tr><td><code>long</code></td><td>ganze Zahl</td><td>±9,2 · 10<sup>18</sup> (64 Bit), Zahl mit Endung <code>L</code></td><td><code>long n = 5000000000L;</code></td></tr>
<tr><td><code>float</code></td><td>Kommazahl</td><td>ca. 7 Stellen, Zahl mit Endung <code>f</code></td><td><code>float f = 2.5f;</code></td></tr>
<tr><td><code>double</code></td><td>Kommazahl</td><td>ca. 15 Stellen, <b>Standard für Kommazahlen</b></td><td><code>double d = 2.99;</code></td></tr>
<tr><td><code>char</code></td><td>ein Zeichen</td><td>in <b>einfachen</b> Hochkommas</td><td><code>char c = 'j';</code></td></tr>
<tr><td><code>boolean</code></td><td>Wahrheitswert</td><td><code>true</code> oder <code>false</code></td><td><code>boolean ok = true;</code></td></tr>
<tr><td><code>String</code></td><td>Text</td><td>kein primitiver Typ (Klasse), <b>großes S</b>, in <b>doppelten</b> Anführungszeichen</td><td><code>String s = "Silke";</code></td></tr></tbody></table></div>
<p>Im Code steht der <b>Punkt</b> als Dezimaltrenner: <code>2.99</code>, nicht <code>2,99</code>. <b>Überlauf:</b> <code>Integer.MAX_VALUE + 1</code> ergibt −2147483648, der Wert springt auf die andere Seite des Bereichs. Kommazahlen sind nur Näherungen: <code>0.1 + 0.2</code> ergibt <code>0.30000000000000004</code>.</p>

<h4>Operatoren</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Operator</th><th>Bedeutung</th><th>Beispiel</th></tr></thead><tbody>
<tr><td><code>+ − * /</code></td><td>Grundrechenarten (Punkt vor Strich)</td><td><code>2 + 3 * 4</code> = 14</td></tr>
<tr><td><code>%</code></td><td><b>Modulo: Rest der Ganzzahldivision</b></td><td><code>10 % 3</code> = 1</td></tr>
<tr><td><code>+= −= *= /= %=</code></td><td>Kurzschreibweise</td><td><code>a += 3</code> ist <code>a = a + 3</code></td></tr>
<tr><td><code>++  −−</code></td><td>um 1 erhöhen / verringern</td><td><code>a--</code> bei a = 1 ergibt 0</td></tr>
<tr><td><code>+</code> bei Text</td><td>verkettet</td><td><code>"Hallo " + "Bob!"</code></td></tr></tbody></table></div>
<p><b>Präfix und Postfix:</b> <code>a++</code> liefert zuerst den <b>alten</b> Wert und erhöht danach, <code>++a</code> erhöht zuerst und liefert den <b>neuen</b> Wert.</p>
${J(RAW`
int a = 5;
int b = a++;     // b = 5, danach a = 6
a = 5;
int c = ++a;     // a = 6, c = 6`)}

<div class="warn"><b>Die wichtigste Falle: int / int ist wieder int.</b> Bei zwei ganzen Zahlen werden die Nachkommastellen <b>abgeschnitten</b>. Das Zuweisen an eine <code>double</code>-Variable rettet nichts, weil erst gerechnet und dann umgewandelt wird.</div>
<div class="scroll"><table class="tbl"><thead><tr><th>Ausdruck</th><th>Ergebnis</th><th>Warum</th></tr></thead><tbody>
<tr><td><code>10 / 3</code></td><td><b>3</b></td><td>beide <code>int</code>: Ganzzahldivision</td></tr>
<tr><td><code>10 % 3</code></td><td><b>1</b></td><td>Rest von 10 : 3</td></tr>
<tr><td><code>double c = 1 / 3;</code></td><td><b>0.0</b></td><td>erst <code>1 / 3 = 0</code>, dann 0 → 0.0</td></tr>
<tr><td><code>10 / 3.0</code></td><td>3.3333333333333335</td><td>ein Operand ist <code>double</code></td></tr>
<tr><td><code>(double) 10 / 3</code></td><td>3.3333333333333335</td><td>der Cast gilt nur für die 10, danach <code>double</code> / <code>int</code></td></tr>
<tr><td><code>(double) (10 / 3)</code></td><td><b>3.0</b></td><td>Klammer zuerst: <code>10 / 3 = 3</code>, Cast kommt zu spät</td></tr></tbody></table></div>

<h4>Ausprobieren: Division und Rest</h4>
<div id="intplay" class="calcbox"></div>

<h4>Modulo im Alltag</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Aufgabe</th><th>Lösung</th><th>Beispiel</th></tr></thead><tbody>
<tr><td>gerade oder ungerade?</td><td><code>n % 2 == 0</code> ist gerade</td><td>jede <b>positive ungerade Zahl % 2 = 1</b></td></tr>
<tr><td>letzte Ziffer (Einerstelle)</td><td><code>n % 10</code></td><td><code>2345 % 10</code> = 5</td></tr>
<tr><td>letzte Ziffer abschneiden</td><td><code>n / 10</code></td><td><code>2345 / 10</code> = 234</td></tr>
<tr><td>durch 0 teilen</td><td>bei <code>int</code>: <code>ArithmeticException: / by zero</code></td><td>bei <code>double</code>: <code>Infinity</code> oder <code>NaN</code></td></tr></tbody></table></div>
<p class="muted">Bei negativen Zahlen hat der Rest das Vorzeichen des ersten Operanden: <code>-7 % 3</code> = −1, <code>-7 / 2</code> = −3 (Abschneiden Richtung null).</p>

<h4>Typumwandlung (Cast) und Runden</h4>
<ul><li><b>Automatisch (erweitern):</b> in Richtung größerer Typ, kein Datenverlust: <code>byte → short → int → long → float → double</code>, <code>char → int</code>.</li>
<li><b>Mit Cast (verengern):</b> der Programmierer erzwingt es, Information kann verloren gehen. <code>int x = 3.5;</code> ist ein <b>Compilerfehler</b> (<i>possible lossy conversion</i>), <code>int x = (int) 3.5;</code> ist erlaubt.</li></ul>
<div class="scroll"><table class="tbl"><thead><tr><th>Ausdruck</th><th>Ergebnis</th><th>Hinweis</th></tr></thead><tbody>
<tr><td><code>(int) 7.9</code></td><td>7</td><td><b>abschneiden</b>, nicht runden</td></tr>
<tr><td><code>(int) -7.9</code></td><td>−7</td><td>Richtung null</td></tr>
<tr><td><code>Math.round(2.5)</code></td><td>3</td><td>kaufmännisch gerundet</td></tr>
<tr><td><code>Math.round(2.4)</code></td><td>2</td><td></td></tr>
<tr><td><code>Math.round(-2.5)</code></td><td>−2</td><td>bei Negativem Richtung +∞</td></tr>
<tr><td><code>Math.round(3.14159 * 100) / 100.0</code></td><td>3.14</td><td>auf 2 Stellen runden; mit <code>/ 100</code> statt <code>/ 100.0</code> käme <b>3</b> heraus</td></tr></tbody></table></div>

<h4>char und String</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Ausdruck</th><th>Ergebnis</th><th>Warum</th></tr></thead><tbody>
<tr><td><code>'a' + 1</code></td><td>98 (<code>int</code>)</td><td><code>char</code> rechnet mit dem Zeichencode (a = 97)</td></tr>
<tr><td><code>(char) ('a' + 1)</code></td><td><code>b</code></td><td>Cast zurück auf <code>char</code></td></tr>
<tr><td><code>"" + 'a' + 1</code></td><td><code>a1</code></td><td>String links: alles wird als Text angehängt</td></tr>
<tr><td><code>1 + 2 + "x" + 1 + 2</code></td><td><code>3x12</code></td><td>links nach rechts: erst 1 + 2 = 3, dann Text, dann <b>anhängen</b></td></tr>
<tr><td><code>"x" + (1 + 2)</code></td><td><code>x3</code></td><td>Klammer zuerst</td></tr></tbody></table></div>
<div class="scroll"><table class="tbl"><thead><tr><th>String-Methode</th><th>Ergebnis für <code>"Hallo"</code></th></tr></thead><tbody>
<tr><td><code>length()</code> (mit Klammern!)</td><td>5</td></tr>
<tr><td><code>charAt(1)</code> (zählt ab 0)</td><td><code>'a'</code></td></tr>
<tr><td><code>substring(1, 3)</code> (Ende exklusiv)</td><td><code>"al"</code></td></tr>
<tr><td><code>indexOf('l')</code> (−1 wenn nicht gefunden)</td><td>2</td></tr>
<tr><td><code>toUpperCase()</code></td><td><code>"HALLO"</code></td></tr>
<tr><td><code>toCharArray()</code></td><td>Array <code>{'H','a','l','l','o'}</code></td></tr></tbody></table></div>
<div class="box"><b>Strings vergleicht man mit <code>equals</code>, nicht mit <code>==</code>.</b> <code>==</code> prüft, ob es dasselbe Objekt ist, <code>equals</code> prüft den Inhalt. <code>"Abc".equals("abc")</code> ist <code>false</code>, <code>equalsIgnoreCase</code> ignoriert die Schreibweise. <code>compareTo</code> liefert eine <b>negative Zahl, 0 oder eine positive Zahl</b> (nicht nur −1/1).</div>

<h4>Eingabe mit Scanner</h4>
${J(RAW`
Scanner sc = new Scanner(System.in);          // import java.util.Scanner;
System.out.print("Alter? ");
int alter = sc.nextInt();                     // liest eine ganze Zahl
double preis = sc.nextDouble();               // liest eine Kommazahl
sc.nextLine();                                // Rest der Zeile (Zeilenumbruch) verwerfen
String name = sc.nextLine();                  // ganze Zeile als Text
char antwort = sc.nextLine().charAt(0);       // erstes Zeichen der Zeile
System.out.println("Alter: " + alter);`)}
<ul><li><code>nextInt()</code>, <code>nextDouble()</code> liefern direkt eine <b>Zahl</b>, <code>next()</code> das nächste <b>Wort</b>, <code>nextLine()</code> die <b>ganze Zeile</b> als <code>String</code>. Ein einzelnes Zeichen holt man mit <code>nextLine().charAt(0)</code>.</li>
<li><b>Zeilenumbruch-Falle:</b> <code>nextInt()</code> liest nur die Zahl, der Zeilenumbruch bleibt im Puffer. Ein folgendes <code>nextLine()</code> liefert deshalb einen <b>leeren String</b>. Abhilfe: einmal <code>nextLine()</code> dazwischen aufrufen.</li>
<li>Passt die Eingabe nicht (z. B. <code>abc</code> bei <code>nextInt()</code>), wirft der Scanner eine <code>InputMismatchException</code>. Vorher prüfen kann man mit <code>hasNextInt()</code>.</li>
<li>Liest man mit <code>nextLine()</code> und wandelt selbst um (<code>Integer.parseInt(text)</code>, <code>Double.parseDouble(text)</code>), gibt es bei falschem Text eine <code>NumberFormatException</code>. <code>parseDouble</code> erwartet einen <b>Punkt</b> (<code>"3.5"</code>), <code>"3,5"</code> funktioniert nicht.</li>
<li><code>nextDouble()</code> richtet sich nach dem <b>Gebietsschema</b> des Rechners: In einer deutschen Einstellung wird <code>3,5</code> erwartet, <code>3.5</code> löst eine <code>InputMismatchException</code> aus.</li>
<li><code>charAt(0)</code> bei einer leeren Eingabe wirft eine <code>StringIndexOutOfBoundsException</code>.</li></ul>

<div class="warn"><b>Typische Fehler in LS01:</b> <code>int / int</code> und dann Nachkommastellen erwarten · <code>string</code> klein geschrieben (Compilerfehler <i>cannot find symbol</i>) · <code>char c = "a";</code> oder <code>String s = 'a';</code> (Typen vertauscht) · Variable <b>zweimal deklariert</b> (<i>already defined</i>) · Variable <b>nicht initialisiert</b> benutzt (<i>might not have been initialized</i>) · Komma statt Punkt bei <code>parseDouble</code> · Semikolon vergessen.</div>
`});

D.lern.sud.push({ id: 'ls02', title: '2 · LS02: Verzweigungen (if, else, switch)', html: RAW`
<div class="box"><b>Verzweigung</b> = der Programmablauf teilt sich, je nach Bedingung. Die Bedingung muss ein <code>boolean</code> sein. Zusammen mit Schleifen heißen Verzweigungen <b>Kontrollstrukturen</b>.</div>
${J(RAW`
int punkte = 74;
if (punkte >= 90) {
    System.out.println("sehr gut");
} else if (punkte >= 75) {
    System.out.println("gut");
} else if (punkte >= 50) {
    System.out.println("bestanden");
} else {
    System.out.println("nicht bestanden");
}                                  // Ausgabe: bestanden`)}
<ul><li>Es läuft <b>nur der erste Zweig</b>, dessen Bedingung stimmt. Danach wird der Rest der Kette übersprungen.</li>
<li><b>Einrückung</b> macht die Blockstruktur lesbar (Clean Code). Java braucht sie nicht, die Klammern <code>{ }</code> entscheiden. Ohne Klammern gehört nur die <b>nächste</b> Anweisung zum <code>if</code>.</li>
<li><b>Verschachteln</b> (ein <code>if</code> in einem <code>if</code>) spart Prüfungen: Ist die äußere Bedingung falsch, wird die innere gar nicht erst ausgewertet.</li></ul>

<h4>Vergleichen und Verknüpfen</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Operator</th><th>Bedeutung</th></tr></thead><tbody>
<tr><td><code>==  !=  &lt;  &lt;=  &gt;  &gt;=</code></td><td>Vergleiche (Ergebnis <code>boolean</code>). <b>Gleichheit ist <code>==</code></b>, ein einzelnes <code>=</code> ist die Zuweisung.</td></tr>
<tr><td><code>a.equals(b)</code></td><td>Inhalte von <b>Strings</b> vergleichen</td></tr>
<tr><td><code>&amp;&amp;</code></td><td>UND: beide Seiten müssen stimmen</td></tr>
<tr><td><code>||</code></td><td>ODER: mindestens eine Seite muss stimmen</td></tr>
<tr><td><code>!</code></td><td>NICHT: kehrt um (<code>!true</code> ist <code>false</code>)</td></tr>
<tr><td><code>( )</code></td><td>Klammern werden zuerst berechnet</td></tr></tbody></table></div>
<p><b>Rangfolge:</b> <code>!</code> vor <code>&amp;&amp;</code> vor <code>||</code>. Darum ist <code>true || false &amp;&amp; false</code> gleich <code>true</code>, und <code>(true || false) &amp;&amp; false</code> gleich <code>false</code>.</p>
<div class="box"><b>Kurzschlussauswertung:</b> Bei <code>&amp;&amp;</code> wird die rechte Seite nur ausgewertet, wenn die linke <code>true</code> ist, bei <code>||</code> nur, wenn die linke <code>false</code> ist. Deshalb ist <code>n != 0 &amp;&amp; 10 / n &gt; 1</code> bei n = 0 sicher (Ergebnis <code>false</code>, keine Division). Mit dem einzelnen <code>&amp;</code> würde die Division trotzdem laufen und <code>ArithmeticException</code> auslösen.</div>

<h4>switch</h4>
${J(RAW`
int tag = 3;
switch (tag) {
    case 1:
        System.out.println("Montag");
        break;
    case 2:
    case 3:                                          // case 2 und 3 teilen sich den Code
        System.out.println("Dienstag oder Mittwoch");
        break;
    default:
        System.out.println("anderer Tag");
}                                                    // Ausgabe: Dienstag oder Mittwoch`)}
<ul><li><b>Erlaubte Typen:</b> <code>byte, short, char, int</code>, <code>String</code> und <code>enum</code>. <b>Nicht erlaubt:</b> <code>long, float, double, boolean</code> (Compilerfehler <i>selector type … is not allowed</i>).</li>
<li><code>case</code> vergleicht nur mit <b>festen Werten</b> (Konstanten), keine Bereiche wie <code>&lt; 5</code>.</li>
<li><code>default</code> darf fehlen. Dann passiert bei einem nicht aufgeführten Wert einfach nichts, man sollte sich dessen bewusst sein.</li>
<li>Man kann <code>switch</code> verschachteln und <code>if</code> in einem <code>case</code> verwenden.</li></ul>
<div class="warn"><b>Fall-through:</b> Fehlt das <code>break</code>, läuft der Code <b>in den nächsten case weiter</b>, auch wenn dessen Wert gar nicht passt, bis ein <code>break</code> kommt oder der switch endet.</div>
${J(RAW`
int n = 2;
switch (n) {
    case 1: System.out.print("A");
    case 2: System.out.print("B");           // hier geht es los
    case 3: System.out.print("C"); break;    // läuft mit, dann Abbruch
    default: System.out.print("E");
}                                            // Ausgabe: BC`)}
<p class="muted">Neuere Java-Versionen kennen auch <code>case 1 -&gt; …</code> ohne Fall-through. Falls euer Unterricht nur die Doppelpunkt-Form zeigt, reicht diese.</p>

<h4>Wann welche Struktur?</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Situation</th><th>Besser</th></tr></thead><tbody>
<tr><td>ein Wert gegen viele feste Werte (Menü, Wochentag)</td><td><code>switch</code></td></tr>
<tr><td>Bereiche (<code>bmi &lt; 25</code>), mehrere Variablen, <code>&amp;&amp;</code>/<code>||</code>, Typ <code>double</code>/<code>long</code></td><td><code>if / else if</code></td></tr>
<tr><td>10 Fälle ohne switch</td><td><b>1 × if, 8 × else if, 1 × else</b></td></tr></tbody></table></div>

<div class="warn"><b>Typische Fehler in LS02:</b>
<ul><li><code>=</code> statt <code>==</code>: bei <code>int</code> ein Compilerfehler, bei <code>boolean</code> kompiliert <code>if (ok = true)</code> sogar und <b>weist zu</b>.</li>
<li><b>Strings mit <code>==</code></b> vergleichen statt mit <code>equals</code>.</li>
<li><b>Strichpunkt nach der Bedingung:</b> <code>if (x == 5);</code> hat einen leeren Rumpf, der folgende Block läuft immer.</li>
<li><b>Lücken bei Bereichen:</b> <code>if (bmi &lt; 40) … else if (bmi &gt; 40) …</code> behandelt den Wert <b>genau 40</b> nicht. Besser <code>&gt;= 40</code> oder einfach <code>else</code>.</li>
<li><b>Reihenfolge:</b> <code>if (p &gt;= 50) … else if (p &gt;= 90) …</code>: Der zweite Zweig wird nie erreicht, weil 90 schon im ersten passt. Strengste Bedingung zuerst.</li>
<li><code>break</code> im switch vergessen.</li></ul></div>
`});

D.lern.sud.push({ id: 'ls03', title: '3 · LS03: Schleifen (for, while, do-while)', html: RAW`
<div class="box"><b>Schleife</b> (engl. Loop) = Anweisungen werden wiederholt, solange eine Bedingung stimmt. Schleifen und Verzweigungen zusammen heißen <b>Kontrollstrukturen</b>. Wie viele Anweisungen im Rumpf stehen dürfen, ist nicht begrenzt.</div>
${J(RAW`
for (int i = 1; i <= 3; i++) {       // Start; Bedingung; Schritt
    System.out.println(i);            // 1, 2, 3
}

int n = 3;
while (n > 0) {                       // prüft VOR jedem Durchlauf
    System.out.println(n);            // 3, 2, 1
    n--;
}

int k = 10;
do {
    System.out.println(k);            // 10 (genau einmal)
    k++;
} while (k < 5);                      // prüft NACH jedem Durchlauf, Semikolon nicht vergessen`)}

<div class="scroll"><table class="tbl"><thead><tr><th>Schleife</th><th>Art</th><th>Bedingung wird geprüft</th><th>Mindestens … Durchläufe</th><th>Anderer Name</th></tr></thead><tbody>
<tr><td><code>for</code></td><td><b>zählergesteuert</b>, dabei <b>kopfgesteuert</b></td><td>vor jedem Durchlauf</td><td>0</td><td>abweisende Schleife</td></tr>
<tr><td><code>while</code></td><td>bedingungsgesteuert, <b>kopfgesteuert</b></td><td>vor jedem Durchlauf</td><td>0</td><td>abweisende Schleife</td></tr>
<tr><td><code>do … while</code></td><td>bedingungsgesteuert, <b>fußgesteuert</b></td><td>nach jedem Durchlauf</td><td><b>1</b></td><td>nicht abweisende Schleife</td></tr></tbody></table></div>
<p><b>Merken:</b> <b>Kopf</b>gesteuert = die Bedingung steht am <b>Kopf</b> (Anfang), sie kann schon beim ersten Mal falsch sein, dann läuft der Rumpf <b>nie</b>. <b>Fuß</b>gesteuert = sie steht am <b>Fuß</b> (Ende), der Rumpf läuft <b>mindestens einmal</b>.</p>

<h4>Ablauf der for-Schleife</h4>
<ol><li><b>Initialisierung</b> (nur einmal, zu Beginn)</li><li><b>Bedingung prüfen</b>: falsch → Ende</li><li><b>Rumpf</b> ausführen</li><li><b>Schritt</b> (z. B. <code>i++</code>, am Ende jedes Durchlaufs) → zurück zu 2</li></ol>
<p><b>Durchläufe zählen:</b> <code>for (int i = 0; i &lt; n; i++)</code> und <code>for (int i = 1; i &lt;= n; i++)</code> laufen beide <b>n-mal</b>. Bei <code>&lt;=</code> zählt die Obergrenze mit.</p>
<p><b>Gültigkeitsbereich:</b> Eine im <code>for</code>-Kopf deklarierte Zählervariable gibt es <b>nur in der Schleife</b>. Nach der Schleife ist <code>i</code> unbekannt (Compilerfehler <i>cannot find symbol</i>). Wer den Wert danach braucht, deklariert die Variable <b>vor</b> der Schleife.</p>
<p><b>break und continue:</b> <code>break</code> beendet die Schleife sofort, <code>continue</code> springt zum nächsten Durchlauf. Summe 1 bis 5 ohne die 3 (<code>continue</code>): 12, mit <code>break</code> bei 3: 3.</p>

<h4>Standardmuster</h4>
${J(RAW`
// Summe 1 bis 100
int sum = 0;
for (int i = 1; i <= 100; i++) {
    sum += i;                    // sum ist danach 5050
}

// Quersumme von 4711: Ziffer abtrennen (% 10), Ziffer entfernen (/ 10)
int n = 4711, quersumme = 0;
while (n > 0) {
    quersumme += n % 10;
    n /= 10;
}                                // quersumme ist 13

// Primzahltest: 0, 1 und negative Zahlen sind keine Primzahlen
int z = 17;
boolean prim = z >= 2;
for (int i = 2; i * i <= z && prim; i++) {
    if (z % i == 0) {
        prim = false;
    }
}                                // prim ist true`)}
${J(RAW`
// Quadrat aus Sternen (geschachtelt: innen läuft pro Außenrunde komplett durch)
int size = 3;
for (int zeile = 0; zeile < size; zeile++) {
    for (int spalte = 0; spalte < size; spalte++) {
        System.out.print("*");
    }
    System.out.println();
}`)}
${J(RAW`
// Zahlenraten: Zufallszahl 0 bis 14 (Obergrenze exklusiv), Schleife bis zum Treffer
Random zufall = new Random();
Scanner sc = new Scanner(System.in);
int gesucht = zufall.nextInt(15);
int tipp = -1;
while (tipp != gesucht) {
    System.out.print("Tipp? ");
    tipp = sc.nextInt();
}`)}
<p><b>Geschachtelte Schleifen:</b> Außen R Runden, innen jedes Mal C Durchläufe: <b>R · C</b> Durchläufe insgesamt. Läuft die innere Schleife bis <code>i</code>, ergibt sich 1 + 2 + … + R = R · (R + 1) / 2.</p>
<p><b>Verzweigung wiederholen:</b> Eine Verzweigung steht dazu <b>in</b> einer Schleife (z. B. Menü: <code>while (aktiv) { switch (auswahl) … }</code>). Eine Eingabe wie <code>0</code> beendet das Menü: <code>while (auswahl != 0) { … }</code>.</p>

<div class="warn"><b>Typische Fehler in LS03:</b>
<ul><li><b>Endlosschleife:</b> Der Zähler wird nie verändert (<code>while (i &lt; 3) { … }</code> ohne <code>i++</code>) oder die Bedingung kann nie falsch werden.</li>
<li><b>Strichpunkt hinter dem Kopf:</b> <code>for (int i = 0; i &lt; 3; i++);</code> hat einen leeren Rumpf, der folgende Block läuft nur einmal.</li>
<li><b>Um eins daneben</b> (<i>off by one</i>): <code>&lt;</code> statt <code>&lt;=</code> oder umgekehrt.</li>
<li><b>Primzahltest:</b> ohne Sonderfall würde <code>1</code> (und 0) als Primzahl gelten, weil die Schleife gar nicht läuft.</li>
<li><b>Klammern vergessen:</b> ohne <code>{ }</code> gehört nur die erste Anweisung zur Schleife.</li>
<li><b>Eingabe nicht passend:</b> <code>nextInt()</code> mit Text wirft eine <code>InputMismatchException</code>, und nach <code>nextInt()</code> liefert ein <code>nextLine()</code> zunächst den leeren Rest der Zeile.</li></ul></div>
`});

D.lern.sud.push({ id: 'ls04', title: '4 · LS04: Testen (Black-Box-Test, Zahnbürsten-Beispiel)', html: RAW`
<div class="box"><b>Black-Box-Test:</b> Das Programm wird wie eine <b>schwarze Kiste</b> behandelt. Man gibt Eingaben vor und vergleicht die <b>tatsächliche Ausgabe</b> mit der <b>erwarteten Ausgabe</b>. Wie das Programm innen aufgebaut ist, spielt keine Rolle. Beim <b>White-Box-Test</b> kennt man den Quelltext und prüft gezielt Zweige und Pfade.</div>

<h4>Die Spezifikation aus eurem Protokoll (Zahnbürsten)</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Eingabe / Regel</th><th>Wirkung</th></tr></thead><tbody>
<tr><td>Preis je Zahnbürste</td><td>2,50 €</td></tr>
<tr><td>Kategorie</td><td><b>w</b> weich · <b>m</b> mittelhart · <b>h</b> hart</td></tr>
<tr><td>Griff</td><td><b>g</b> groß · <b>n</b> normal · <b>k</b> klein</td></tr>
<tr><td>Menge ≥ 500 / ≥ 20.000</td><td>5 % / 10 % Rabatt auf den gesamten Bestellwert</td></tr>
<tr><td>Kategorie <b>w</b> und Griff <b>k</b></td><td>5 % Rabatt; sonstige Kombinationen mit <b>k</b>: 2 %</td></tr>
<tr><td>Kategorie <b>w</b> und Griff <b>n</b> oder <b>g</b></td><td>1 % Rabatt</td></tr>
<tr><td>Kategorie <b>h</b> und Griff <b>n</b> / <b>g</b></td><td>Aufschlag 2,5 % / 5 %</td></tr></tbody></table></div>
<p><b>Die Werte beziehen sich auf den bereits veränderten Preis</b>, die Schritte werden also nacheinander angewendet (Mengenrabatt zuerst, danach Griff und Kategorie). Ausgabe: Höhe des Rabatts und zu zahlender Preis.</p>

<h4>Wie ein Testfall aussieht</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Menge</th><th>Kat.</th><th>Griff</th><th>Erwartet: Preis</th><th>Ausgegeben: Preis</th><th>Bestanden</th></tr></thead><tbody>
<tr><td>100</td><td>w</td><td>g</td><td>247,50 € (250 · 0,99)</td><td>(vom Programm)</td><td>ja / nein</td></tr>
<tr><td>499</td><td>m</td><td>n</td><td>1.247,50 € (kein Mengenrabatt)</td><td></td><td></td></tr>
<tr><td>500</td><td>m</td><td>n</td><td>1.187,50 € (1.250 · 0,95)</td><td></td><td></td></tr>
<tr><td>20.000</td><td>h</td><td>g</td><td>47.250,00 € (50.000 · 0,9 · 1,05)</td><td></td><td></td></tr></tbody></table></div>
<div class="box"><b>Der erwartete Wert wird vorher aus der Spezifikation berechnet</b>, nicht aus dem Programm abgeschrieben. Sonst bestätigt der Test nur den Fehler des Programms.</div>

<h4>Welche Testfälle wählt man?</h4>
<ul><li><b>Äquivalenzklassen:</b> Eingaben, die das Programm gleich behandelt, bilden eine Klasse. Aus jeder Klasse genügt ein Vertreter (z. B. Menge 100 für „unter 500“).</li>
<li><b>Grenzwerte:</b> Die meisten Fehler passieren an den Grenzen. Hier: <b>499 und 500</b> sowie <b>19.999 und 20.000</b>. Ein Programm mit <code>&gt; 500</code> statt <code>&gt;= 500</code> fällt nur bei genau 500 auf.</li>
<li><b>Alle Kombinationen:</b> 3 Kategorien × 3 Griffe = 9 Fälle, jeweils mit und ohne Mengenrabatt.</li>
<li><b>Fehlerhafte Eingaben:</b> Kategorie <code>x</code>, Menge 0 oder negativ, Text statt Zahl. Das Programm soll nachfragen und nicht abstürzen. Man muss unterscheiden, ob es <b>nachfragt</b> oder <b>abstürzt</b>.</li></ul>
<div class="warn"><b>Aus deinem Code:</b> Die Testausgabe in <code>testing</code> verwendet <code>orderSize &gt; 500</code>, die Regel lautet aber <b>ab</b> 500 (<code>&gt;=</code>). Genau solche Grenzfehler findet man nur mit dem Testwert 500. Die Berechnung selbst nutzt korrekt <code>menge &lt; 500</code> als Gegenteil.</div>
`});

D.lern.sud.push({ id: 'ls05', title: '5 · LS05: Methoden und Überladung', html: RAW`
<div class="box"><b>Methode</b> = benannter Codeblock, der mehrfach aufgerufen werden kann. Vorteile: <b>Wiederholung vermeiden</b> (DRY, <i>don’t repeat yourself</i>), Übersicht, Wiederverwendung, Wartbarkeit. Eine Methode soll <b>genau eine Aufgabe</b> haben (Clean Code).</div>
${J(RAW`
public static double flaeche(double breite, double hoehe) {   // Definition
    return breite * hoehe;
}

public static void main(String[] args) {
    double a = flaeche(3.0, 4.5);     // Aufruf, Argumente: 3.0 und 4.5 (a ist 13.5)
}`, 'class')}
<div class="scroll"><table class="tbl"><thead><tr><th>Begriff</th><th>Bedeutung</th><th>Im Beispiel</th></tr></thead><tbody>
<tr><td><b>Definition</b> (Implementation)</td><td>Die Methode schreiben, erstellen</td><td>der Block mit <code>flaeche(…) { … }</code></td></tr>
<tr><td><b>Aufruf</b></td><td>Die Methode benutzen, ausführen</td><td><code>flaeche(3.0, 4.5)</code></td></tr>
<tr><td><b>Parameter</b></td><td>Variable in der <b>Definition</b>, Platzhalter</td><td><code>breite</code>, <code>hoehe</code></td></tr>
<tr><td><b>Argument</b></td><td>konkreter <b>Wert</b> beim Aufruf</td><td><code>3.0</code>, <code>4.5</code></td></tr>
<tr><td><b>Rückgabetyp</b></td><td>Typ des Ergebnisses, <code>void</code> = nichts</td><td><code>double</code></td></tr>
<tr><td><b>Rückgabe</b> (<code>return</code>)</td><td>liefert den Wert <b>an den Aufrufer</b> zurück und beendet die Methode</td><td><code>return breite * hoehe;</code></td></tr>
<tr><td><b>Signatur</b></td><td>Rückgabetyp, Name, Parameterliste (so in eurem Übungsblatt). Streng nach Java-Definition zählen nur <b>Name und Parameterliste</b>.</td><td><code>double flaeche(double, double)</code></td></tr>
<tr><td><b>Scope</b> (Gültigkeitsbereich)</td><td>Wo eine Variable bekannt ist: nur im Block, in dem sie deklariert wurde</td><td><code>breite</code> gibt es nur in <code>flaeche</code></td></tr>
<tr><td><b>call-by-value</b></td><td>Beim Aufruf wird der <b>Wert kopiert</b></td><td>siehe unten</td></tr>
<tr><td><b>Überladung</b></td><td>gleicher Name, <b>andere Parameterliste</b></td><td>siehe unten</td></tr></tbody></table></div>
<p><b>Namen:</b> Methoden beginnen mit einem <b>Kleinbuchstaben</b> und werden <b>camelCase</b> geschrieben, meist als Verb (<code>berechneSumme</code>). Methoden, die ein <code>boolean</code> liefern, heißen oft <code>istGerade</code> oder <code>hatWert</code>. Aus <code>static main</code> kann man direkt nur andere <code>static</code>-Methoden aufrufen.</p>

<h4>Scope: warum geht die Variable aus main hier nicht?</h4>
${J(RAW`
static void zeige() {
    System.out.println(alter);        // FEHLER: cannot find symbol, alter gehört zu main
}
public static void main(String[] args) {
    int alter = 19;
    zeige();
}`, 'skip')}
<p>Jede Methode hat ihren <b>eigenen Gültigkeitsbereich</b>. Was die Methode braucht, bekommt sie als <b>Parameter</b> (oder sie nutzt eine <code>static</code>-Variable der Klasse). Variablen mit gleichem Namen in verschiedenen Methoden sind voneinander unabhängig.</p>

<h4>call-by-value</h4>
${J(RAW`
static void erhoehe(int x) { x = x + 5; }                 // ändert nur die Kopie
static int erhoeheUndGibZurueck(int x) { return x + 5; }

public static void main(String[] args) {
    int n = 7;
    erhoehe(n);                          // n bleibt 7
    n = erhoeheUndGibZurueck(n);         // n ist jetzt 12 (Ergebnis wurde gespeichert)
}`, 'class')}
<div class="box"><b>Primitive Typen</b> (int, double, boolean, char …): Der <b>Wert</b> wird kopiert, die Methode kann die Variable des Aufrufers nicht ändern. <b>Arrays und Objekte:</b> Kopiert wird die <b>Referenz</b> (die „Adresse“). Die Methode kann die <b>Elemente</b> ändern (sichtbar draußen), aber mit <code>a = new int[…]</code> nur ihre eigene Referenz umbiegen (draußen unverändert).</div>
${J(RAW`
static void fuelle(int[] a) { a[0] = 99; }                // draußen sichtbar
static void neu(int[] a) { a = new int[]{0, 0, 0}; }      // draußen wirkungslos

public static void main(String[] args) {
    int[] arr = {1, 2, 3};
    neu(arr);       // arr[0] ist weiterhin 1
    fuelle(arr);    // arr[0] ist jetzt 99
}`, 'class')}

<h4>Überladung (Overloading)</h4>
<div class="box">Gleicher Methodenname im selben Gültigkeitsbereich (Klasse), aber <b>unterschiedliche Parameterliste</b>. Der Compiler erkennt die richtige Methode an <b>Anzahl, Datentypen und Reihenfolge der Parameter</b>. <b>Nicht</b> entscheidend sind der <b>Rückgabetyp</b>, die Parameter<b>namen</b> und die Klasse.</div>
${J(RAW`
static int addiere(int a, int b)           { return a + b; }
static double addiere(double a, double b)  { return a + b; }
static int addiere(int a, int b, int c)    { return a + b + c; }

public static void main(String[] args) {
    int x = addiere(1, 2);            // int-Version: 3
    double y = addiere(1.5, 2);       // double-Version (2 wird erweitert): 3.5
    int z = addiere(1, 2, 3);         // Version mit drei Parametern: 6
}`, 'class')}
<p><b>Auswahlregel des Compilers:</b> 1. Anzahl der Argumente muss passen, 2. <b>genau passende</b> Typen gewinnen, 3. sonst wird <b>automatisch erweitert</b> (<code>char → int → long → float → double</code>) und die nächstgrößere passende Variante gewählt. Bei <code>f(int)</code> und <code>f(double)</code> ruft <code>f('a')</code> deshalb die <code>int</code>-Version, <code>f(5L)</code> die <code>double</code>-Version. Zwei Methoden, die sich <b>nur im Rückgabetyp</b> unterscheiden, sind ein Compilerfehler (<i>already defined</i>).</p>

<h4>Rekursion</h4>
${J(RAW`
static int fakultaet(int n) {
    if (n <= 1) {
        return 1;                    // Basisfall: hier hört die Rekursion auf
    }
    return n * fakultaet(n - 1);     // rekursiver Aufruf mit kleinerem Problem
}                                    // fakultaet(5) ist 120`, 'class')}
<p>Eine <b>rekursive</b> Methode ruft sich selbst auf. Sie braucht einen <b>Basisfall</b>, sonst ruft sie sich endlos auf und es kommt zu einem <code>StackOverflowError</code>. Die Rückgabe dient nicht der Rekursion, sondern liefert allgemein das <b>Ergebnis an den Aufrufer</b>, mit oder ohne Rekursion.</p>

<h4>Signaturen herleiten</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Beschreibung</th><th>Signatur</th><th>Überlegung</th></tr></thead><tbody>
<tr><td>Wörter eines Textes zählen</td><td><code>int zaehleWoerter(String text)</code></td><td>Ergebnis: Anzahl → <code>int</code>; Eingabe: Text → <code>String</code></td></tr>
<tr><td>Ist eine Zahl durch 3 teilbar?</td><td><code>boolean istDurchDreiTeilbar(int n)</code></td><td>Ja/Nein → <code>boolean</code></td></tr>
<tr><td>Umfang eines Kreises</td><td><code>double kreisUmfang(double radius)</code></td><td>Maße sind Kommazahlen → <code>double</code></td></tr>
<tr><td>Text n-mal wiederholen</td><td><code>String wiederhole(String text, int anzahl)</code></td><td>Ergebnis ist Text, Anzahl ist <code>int</code></td></tr>
<tr><td>Zeichen in einem Text zählen</td><td><code>int zaehle(String text, char zeichen)</code></td><td>ein einzelnes Zeichen → <code>char</code></td></tr>
<tr><td>Würfeln (keine Eingabe nötig)</td><td><code>int wuerfle()</code></td><td>leere Parameterliste ist erlaubt</td></tr>
<tr><td>Linie ausgeben (nur Ausgabe)</td><td><code>void zeigeLinie(int laenge)</code></td><td>kein Ergebnis → <code>void</code></td></tr></tbody></table></div>
<p>Faustregel: <b>Rückgabetyp = was kommt heraus?</b> (nichts → <code>void</code>, Ja/Nein → <code>boolean</code>, Anzahl → <code>int</code>, Text → <code>String</code>, Messwert → <code>double</code>). <b>Parameter = was braucht die Methode?</b> Zum Aufruf <code>char b = antwortEinlesen("Ja oder Nein: ");</code> passt <code>static char antwortEinlesen(String text)</code>: Der Rückgabetyp ergibt sich aus der Variablen links, der Parametertyp aus dem Argument.</p>

<div class="warn"><b>Typische Fehler in LS05:</b>
<ul><li><code>string</code> statt <code>String</code> (Compilerfehler).</li>
<li><b>return vergessen</b> bei nicht-void-Methode (<i>missing return statement</i>), auch wenn nur ein Zweig <code>return</code> hat.</li>
<li>Rückgabewert einer <code>void</code>-Methode verwenden (<code>int r = f();</code>, <i>void cannot be converted</i>).</li>
<li>Rückgabewert <b>nicht speichern</b>: <code>twice(n);</code> verändert n nicht.</li>
<li>Falsche <b>Anzahl</b> oder falsche <b>Typen</b> der Argumente (Compilerfehler).</li>
<li>Methode <b>in</b> einer Methode definieren (nicht erlaubt).</li>
<li>Nicht-<code>static</code>-Methode aus <code>static main</code> aufrufen.</li></ul></div>
`});

D.lern.sud.push({ id: 'arr', title: '6 · Arrays (Zusatz: nicht in deinem SUD-Ordner)', html: RAW`
<div class="warn"><b>Hinweis:</b> Zu Arrays lag in deinem SUD-Ordner kein Material. Dieser Abschnitt folgt dem üblichen Java-Stoff und ist mit Java 21 geprüft. Gleiche ihn mit euren Folien ab, besonders bei Schreibweisen und Methoden, die euer Lehrer verwendet (z. B. <code>Arrays.toString</code> oder nur Schleifen).</div>
<div class="box"><b>Array</b> = feste Anzahl gleichartiger Elemente unter einem Namen, angesprochen über den <b>Index</b>. Der Index <b>beginnt bei 0</b>, das letzte Element hat Index <code>length − 1</code>. Die <b>Länge ist fest</b> und kann nicht geändert werden.</div>
${J(RAW`
int[] zahlen = new int[5];             // 5 Elemente, alle 0
int[] primzahlen = {2, 3, 5, 7};       // Array-Literal, Länge 4
String[] namen = new String[3];        // Elemente sind null
zahlen[0] = 42;                        // schreiben
int erste = primzahlen[0];             // lesen: 2
int laenge = primzahlen.length;        // Länge: 4 (bei Arrays OHNE Klammern)
int letzte = primzahlen[primzahlen.length - 1];   // 7`)}
<p><b>Standardwerte</b> eines neuen Arrays: Zahlen <code>0</code> bzw. <code>0.0</code>, <code>boolean</code> <code>false</code>, <code>char</code> der Zeichencode 0, Referenztypen wie <code>String</code> <code>null</code>.</p>
<p><b>length</b> ist bei Arrays ein Attribut (<code>a.length</code>, <b>keine Klammern</b>), bei Strings eine Methode (<code>s.length()</code>, <b>mit Klammern</b>). Falsch geschrieben ist es ein Compilerfehler.</p>
<div class="box"><b>Zugriff außerhalb:</b> Index kleiner 0 oder größer gleich <code>length</code> löst zur Laufzeit eine <code>ArrayIndexOutOfBoundsException</code> aus (<i>Index 5 out of bounds for length 5</i>). Bei <code>new int[5]</code> ist 4 der höchste Index.</div>

<h4>Ausprobieren: Index-Zugriff</h4>
<div id="arrplay"></div>

<h4>Durchlaufen</h4>
${J(RAW`
int[] a = {3, 1, 2};

for (int i = 0; i < a.length; i++) {    // klassisch: Index verfügbar, Elemente änderbar
    a[i] = a[i] * 2;                    // a ist jetzt {6, 2, 4}
}

int summe = 0;
for (int wert : a) {                    // for-each: nur lesen
    summe += wert;                      // summe ist 12
}`)}
<div class="warn"><b>for-each-Falle:</b> Die Laufvariable ist nur eine <b>Kopie</b> des Elements. <code>for (int v : a) { v = v * 2; }</code> verändert das Array <b>nicht</b>. Zum Ändern braucht man die Index-Schleife. Und <code>i &lt;= a.length</code> statt <code>i &lt; a.length</code> endet in einer <code>ArrayIndexOutOfBoundsException</code>.</div>

<h4>Arrays sind Referenzen</h4>
${J(RAW`
int[] a = {3, 1, 2};
int[] b = a;                  // KEINE Kopie: beide Namen zeigen auf dasselbe Array
b[0] = 9;                     // a[0] ist jetzt auch 9

int[] c = {9, 1, 2};
boolean gleich1 = (a == c);                 // false: == vergleicht die Referenzen
boolean gleich2 = Arrays.equals(a, c);      // true: Arrays.equals vergleicht die Inhalte

int[] kopie = Arrays.copyOf(a, 5);          // {9, 1, 2, 0, 0}: neue Länge, Rest 0
int[] klon = a.clone();                     // echte Kopie`)}
<p><code>System.out.println(a)</code> gibt bei einem <code>int[]</code> keine Elemente aus, sondern eine Referenz wie <code>[I@1b6d3586</code>. Für die Elemente: <code>Arrays.toString(a)</code> (zweidimensional <code>Arrays.deepToString</code>). Dafür braucht man <code>import java.util.Arrays;</code>.</p>

<h4>Arrays und Methoden</h4>
${J(RAW`
static int summe(int[] werte) {              // Array als Parameter (Referenz wird kopiert)
    int s = 0;
    for (int w : werte) {
        s += w;
    }
    return s;
}

static int[] verdoppeln(int[] werte) {       // Array als Rückgabe
    int[] neu = new int[werte.length];
    for (int i = 0; i < werte.length; i++) {
        neu[i] = werte[i] * 2;
    }
    return neu;
}`, 'class')}

<h4>Standardalgorithmen</h4>
${J(RAW`
int[] a = {4, 8, 15, 16, 23, 42};

// Maximum: Startwert ist das ERSTE Element (nicht 0, sonst scheitert man bei lauter negativen Zahlen)
int max = a[0];
for (int i = 1; i < a.length; i++) {
    if (a[i] > max) { max = a[i]; }
}

// Mittelwert: einer der Operanden muss double sein, sonst Ganzzahldivision
int sum = 0;
for (int v : a) { sum += v; }
double mittel = (double) sum / a.length;           // 18.0

// lineare Suche: Index oder -1
int gesucht = 15, index = -1;
for (int i = 0; i < a.length; i++) {
    if (a[i] == gesucht) { index = i; break; }
}                                                  // index ist 2

// zwei Elemente tauschen: Hilfsvariable nötig
int tmp = a[0];
a[0] = a[1];
a[1] = tmp;

// umdrehen: nur bis zur Hälfte laufen, sonst tauscht man alles zweimal
for (int i = 0; i < a.length / 2; i++) {
    int t = a[i];
    a[i] = a[a.length - 1 - i];
    a[a.length - 1 - i] = t;
}`)}
<div class="scroll"><table class="tbl"><thead><tr><th>Hilfsmethode (<code>java.util.Arrays</code>)</th><th>Wirkung</th></tr></thead><tbody>
<tr><td><code>Arrays.toString(a)</code></td><td>Text <code>[1, 2, 5, 9]</code></td></tr>
<tr><td><code>Arrays.sort(a)</code></td><td>sortiert aufsteigend (Strings alphabetisch, Großbuchstaben vor Kleinbuchstaben)</td></tr>
<tr><td><code>Arrays.fill(a, 7)</code></td><td>alle Elemente auf 7</td></tr>
<tr><td><code>Arrays.copyOf(a, n)</code></td><td>Kopie mit neuer Länge n (kürzer: abgeschnitten, länger: mit 0 aufgefüllt)</td></tr>
<tr><td><code>Arrays.equals(a, b)</code></td><td>Inhalte gleich?</td></tr></tbody></table></div>

<h4>Zweidimensionale Arrays</h4>
${J(RAW`
int[][] m = new int[3][4];                       // 3 Zeilen, 4 Spalten, alles 0
int[][] lit = {{1, 2, 3}, {4, 5, 6}};            // 2 Zeilen, 3 Spalten
int x = lit[1][2];                               // Zeile 1, Spalte 2: 6
int zeilen = lit.length;                         // 2
int spalten = lit[0].length;                     // 3

for (int i = 0; i < m.length; i++) {             // außen: Zeilen
    for (int j = 0; j < m[i].length; j++) {      // innen: Spalten
        m[i][j] = i * j;
    }
}`)}
<p>Ein 2D-Array ist ein Array von Arrays. Zeilen können unterschiedlich lang sein (<code>new int[3][]</code>, die Zeilen sind dann zunächst <code>null</code>).</p>

<h4>Arrays und Texte</h4>
${J(RAW`
char[] zeichen = "Hallo".toCharArray();          // Länge 5
String wieder = String.valueOf(zeichen);         // "Hallo"
String[] teile = "a,b,c".split(",");             // {"a", "b", "c"}`)}
<p>Auch <code>main(String[] args)</code> enthält ein Array: <code>args</code> sind die Startparameter des Programms als <code>String</code>-Array.</p>

<div class="warn"><b>Typische Fehler bei Arrays:</b>
<ul><li><b>Index = Länge</b> (<code>a[a.length]</code>) oder <code>&lt;=</code> in der Schleife.</li>
<li>Länge ändern wollen: nicht möglich. Man erzeugt ein neues Array (<code>Arrays.copyOf</code>) oder nimmt eine <code>ArrayList</code>.</li>
<li><code>int[] a; a[0] = 1;</code>: nicht erzeugt (<i>might not have been initialized</i>). Ist es <code>null</code>, gibt es eine <code>NullPointerException</code>.</li>
<li><code>new int[-1]</code> löst eine <code>NegativeArraySizeException</code> aus. <code>new int[3]{1, 2, 3}</code> ist ein Compilerfehler: entweder Größe <b>oder</b> Werte angeben.</li>
<li><code>a == b</code> statt <code>Arrays.equals(a, b)</code>, und Kopie mit <code>b = a</code> (ist nur ein zweiter Name).</li>
<li>Mittelwert mit <code>int</code>-Division: <code>(2 + 3) / 2</code> ergibt 2, nicht 2.5.</li></ul></div>
`});

/* ======================= SUD – LS07 SORTIEREN ======================= */
D.lern.sud.push({ id: 'sort', title: '7 · LS07: Elementare Sortieralgorithmen (Bubblesort, Selectionsort, Insertionsort)', html: RAW`
<div class="box"><b>Quelle:</b> Folien „LS07 T SORT1 Elementare Sortieralgorithmen“ aus Moodle. Die Schreibweise im Code (Variablennamen, <code>arr[i - 1] &gt; arr[i]</code>, <code>minPos</code>, <code>temp</code>, <code>j</code>) folgt den Folien. Alle Beispiele sortieren <b>aufsteigend</b> und nutzen das Folien-Array <code>{43, 2, 47, 17, 4, 8, 15}</code>.</div>
<h4>Grundbaustein: zwei Elemente tauschen</h4>
${J(RAW`
int[] arr = {43, 2, 47};
int temp = arr[0];       // 1. einen Wert sichern
arr[0] = arr[1];         // 2. überschreiben
arr[1] = temp;           // 3. gesicherten Wert einsetzen → {2, 43, 47}`)}
<p>Ohne <code>temp</code> geht ein Wert verloren: Nach <code>arr[0] = arr[1]; arr[1] = arr[0];</code> stehen zweimal 2 im Array.</p>

<h4>Ausprobieren: Schritt für Schritt</h4>
<div id="sortplay"></div>

<h4>1. Bubblesort: „leichte Blasen steigen nach oben“</h4>
<div class="box"><b>Prinzip:</b> Man vergleicht jeweils <b>zwei benachbarte</b> Elemente. Ist der <b>Vorgänger größer</b> als der Nachfolger, wird getauscht. Dann geht man einen Schritt weiter, bis das Arrayende erreicht ist. Nach jedem Durchlauf steht das größte noch unsortierte Element ganz rechts an seinem endgültigen Platz.</div>
${bubbleTable(SORT_START, 'zweifach')}
<p><b>Drei Varianten von den Folien:</b></p>
<div class="scroll"><table class="tbl"><thead><tr><th>Variante</th><th>Durchläufe</th><th>Vergleiche pro Durchlauf j</th></tr></thead><tbody>
<tr><td><b>Einfacher (klassischer)</b> Bubblesort</td><td>immer N − 1</td><td>immer bis zum Ende (N − 1 Vergleiche)</td></tr>
<tr><td><b>Einfach optimiert</b></td><td>bricht ab, sobald ein Durchlauf <b>ohne Tausch</b> war</td><td>bis zum Ende</td></tr>
<tr><td><b>Zweifach optimiert</b></td><td>bricht ab, sobald nicht mehr getauscht wird</td><td>nur bis <b>N − j</b>, weil die j − 1 größten Elemente schon richtig stehen</td></tr></tbody></table></div>
<p>Beim Folien-Array mit N = 7: 1. Durchlauf bis i = 6, 2. bis i = 5, 3. bis i = 4, im 4. Durchlauf (bis i = 3) wird nicht mehr getauscht → fertig.</p>
${J(RAW`
static void bubbleSort(int[] arr) {
    boolean getauscht = true;
    for (int j = 1; j < arr.length && getauscht; j++) {     // höchstens N - 1 Durchläufe
        getauscht = false;
        for (int i = 1; i <= arr.length - j; i++) {         // nur bis N - j
            if (arr[i - 1] > arr[i]) {                      // Vorgänger größer?
                int temp = arr[i - 1];
                arr[i - 1] = arr[i];
                arr[i] = temp;
                getauscht = true;
            }
        }
    }
}`, 'class')}
<p class="muted">Klassische Variante: <code>getauscht</code> weglassen und die innere Schleife immer bis <code>i &lt; arr.length</code> laufen lassen.</p>

<h4>2. Selectionsort: „Sortieren durch Auswahl des Minimums“</h4>
<div class="box"><b>Prinzip:</b> Die <b>Einfügeposition i</b> markiert den Anfang der noch unsortierten Elemente (am Anfang Index 0). Das <b>kleinste Element</b> der unsortierten Teilfolge wird gesucht (<code>minPos</code>) und mit dem Element an der Einfügeposition <b>getauscht</b>. Dann rückt i um 1 weiter. Pro Durchlauf gibt es genau einen Tausch.</div>
${selectionTable(SORT_START)}
${J(RAW`
static void selectionSort(int[] arr) {
    for (int i = 0; i < arr.length - 1; i++) {      // i = Einfügeposition
        int minPos = i;
        for (int j = i + 1; j < arr.length; j++) {  // Minimum im Rest suchen
            if (arr[j] < arr[minPos]) {
                minPos = j;
            }
        }
        int temp = arr[i];                          // Minimum nach vorne tauschen
        arr[i] = arr[minPos];
        arr[minPos] = temp;
    }
}`, 'class')}

<h4>3. Insertionsort: „das Spielkartenprinzip“</h4>
<div class="box"><b>Prinzip:</b> Die Folge wird von links nach rechts durchwandert. Das aktuelle Element (Index i) wird in <code>temp</code> gemerkt und in die bereits sortierte Teilfolge <b>links von i</b> an der richtigen Stelle eingefügt. Ein einzelnes Element ist immer sortiert, deshalb beginnt der erste Durchlauf mit <b>i = 1</b>. Die Einfügeposition sucht man mit <b>j</b>: solange <code>j != 0</code> und <code>temp &lt; arr[j - 1]</code>, wird <code>arr[j - 1]</code> nach rechts geschoben.</div>
${insertionTable(SORT_START)}
${J(RAW`
static void insertionSort(int[] arr) {
    for (int i = 1; i < arr.length; i++) {
        int temp = arr[i];                       // Karte aufnehmen
        int j = i;
        while (j != 0 && temp < arr[j - 1]) {    // Einfügeposition suchen ...
            arr[j] = arr[j - 1];                 // ... und dabei nach rechts schieben
            j--;
        }
        arr[j] = temp;                           // Karte in die Lücke legen
    }
}`, 'class')}
<div class="warn"><b>Achtung (Folie):</b> Es wird <b>nicht</b> rückwärts „gebubbled“, also nicht paarweise getauscht. Beim Suchen werden die größeren Elemente gleichzeitig nach rechts <b>verschoben</b>, bis die Einfügeposition j gefunden ist. Das Ergebnis ist ein <b>Ringtausch</b>.</div>

<h4>Vergleich der drei Verfahren</h4>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>Bubblesort</th><th>Selectionsort</th><th>Insertionsort</th></tr></thead><tbody>
<tr><td>Idee</td><td>Nachbarn vergleichen und tauschen</td><td>Minimum suchen, nach vorne tauschen</td><td>nächstes Element in den sortierten Teil einfügen</td></tr>
<tr><td>Nach Durchlauf k fest</td><td>die k <b>größten</b> Elemente rechts</td><td>die k <b>kleinsten</b> Elemente links</td><td>die ersten k + 1 Elemente sind <b>untereinander</b> sortiert (noch nicht endgültig)</td></tr>
<tr><td>Startwerte der Schleifen</td><td><code>j = 1</code>, <code>i = 1</code> (vergleicht <code>i - 1</code> und <code>i</code>)</td><td><code>i = 0</code>, <code>j = i + 1</code></td><td><code>i = 1</code>, <code>j = i</code></td></tr>
<tr><td>Vergleiche bei N Elementen</td><td>klassisch (N − 1)², zweifach optimiert höchstens N · (N − 1) / 2</td><td>immer N · (N − 1) / 2</td><td>höchstens N · (N − 1) / 2</td></tr>
<tr><td>Schon sortiertes Array</td><td>optimiert: 1 Durchlauf, dann Abbruch</td><td>trotzdem alle Vergleiche</td><td>sehr schnell, nichts wird verschoben</td></tr>
<tr><td>Aufwand allgemein</td><td colspan="3">alle drei wachsen <b>quadratisch</b>: doppelt so viele Elemente ≈ viermal so viele Vergleiche</td></tr></tbody></table></div>
<p class="muted">Die letzten beiden Zeilen stehen nicht auf den Folien, gehören aber zum Standardwissen über diese Verfahren.</p>

<h4>Aufgabe von der Folie (LS2C_Sortieralgorithmen)</h4>
<p>„Implementieren Sie die dargestellten Sortieralgorithmen in jeweils einer eigenen Funktion zusammen in einem Programm. Nutzen Sie Ihre Funktionen zum Füllen eines Arrays mit Zufallszahlen und zum Ausgeben.“ Gerüst dafür:</p>
${J(RAW`
static void fuellen(int[] arr) {
    for (int i = 0; i < arr.length; i++) {
        arr[i] = (int) (Math.random() * 100);    // Zufallszahl 0 bis 99
    }
}

static void ausgeben(int[] arr) {
    for (int i = 0; i < arr.length; i++) {
        System.out.print(arr[i] + " ");
    }
    System.out.println();
}

public static void main(String[] args) {
    int[] zahlen = new int[10];
    fuellen(zahlen);
    ausgeben(zahlen);
    // hier bubbleSort(zahlen), selectionSort(zahlen) oder insertionSort(zahlen) aufrufen
    ausgeben(zahlen);
}`, 'class')}
<p>Weil Arrays als <b>Referenz</b> übergeben werden, sortiert die Methode das Original. Darum brauchen die Sortiermethoden kein <code>return</code> (Rückgabetyp <code>void</code>). Wer alle drei Verfahren am selben Ausgangsarray testen will, kopiert es vorher: <code>int[] kopie = zahlen.clone();</code></p>
<div class="warn"><b>Typische Fehler beim Sortieren:</b>
<ul><li>Tausch ohne <code>temp</code>: ein Wert geht verloren.</li>
<li>Bubblesort mit <code>i &lt;= arr.length</code> oder Vergleich <code>arr[i] &gt; arr[i + 1]</code> bei <code>i</code> bis <code>length - 1</code>: <code>ArrayIndexOutOfBoundsException</code>.</li>
<li>Selectionsort: im Rest den <b>Wert</b> statt den <b>Index</b> des Minimums merken, dann weiß man nicht, wohin getauscht wird.</li>
<li>Insertionsort: <code>j != 0</code> vergessen oder <b>nach</b> <code>arr[j - 1]</code> prüfen. Die Reihenfolge in der Bedingung ist wichtig, sonst wird <code>arr[-1]</code> gelesen.</li>
<li><code>&gt;</code> und <code>&lt;</code> vertauscht: dann wird absteigend sortiert.</li></ul></div>
<p class="muted">Tipp von der Folie zum Anschauen: visualgo.net/en/sorting</p>
`});

/* ======================= SUD – LS07 REKURSION UND QUICKSORT ======================= */
D.lern.sud.push({ id: 'rek', title: '8 · LS07: Rekursion und Quicksort', html: RAW`
<div class="box"><b>Quelle:</b> Folien „T SORT2 Rekursion“ und „LS07 T SORT3 Quick-Sort“ aus Moodle. Die Folien zeigen den Code in C/C++-Schreibweise, hier steht er in Java.</div>
<h4>Was ist Rekursion?</h4>
<div class="box"><b>rekursiv</b> (lat. <i>recurrere</i>) = zurückgehend. Eine Funktion ist rekursiv, wenn sie <b>sich selbst aufruft</b>.<br><b>Direkt rekursiv:</b> sie ruft sich unmittelbar in ihrem eigenen Code auf. <b>Indirekt rekursiv:</b> sie ruft sich über eine andere Funktion auf (f1 ruft f2, f2 ruft f1).</div>
<ul><li>Jeder Aufruf bekommt <b>eigene lokale Variablen</b>. Die gleichnamigen Variablen werden im Speicher „gestapelt“ und unterschieden.</li>
<li>Es braucht eine <b>Abbruchbedingung</b>. Ohne sie entsteht eine Endlos-Rekursion: anders als bei einer Endlosschleife läuft der Speicher voll und das Programm stürzt ab (in Java: <code>StackOverflowError</code>).</li>
<li>Ist die Abbruchbedingung erfüllt, werden die Rückgabewerte wie in einer <b>Transportkette</b> zurückgereicht, bis der erste Aufruf erreicht ist.</li>
<li>Die Aufrufe enden nach dem Prinzip <b>Last in, first out</b>: wer zuletzt entstanden ist, wird als erster wieder zerstört.</li></ul>
<h4>Beispiel von den Folien: Quersumme</h4>
${J(RAW`
static int qsum(int zahl) {
    int erg = 0;
    if (zahl < 10) {                          // Abbruchbedingung
        erg = zahl;
    } else {
        erg = (zahl % 10) + qsum(zahl / 10);  // letzte Ziffer + Quersumme vom Rest
    }
    return erg;
}

public static void main(String[] args) {
    System.out.println(qsum(4567));           // 22
}`, 'class')}
<div class="scroll"><table class="tbl"><thead><tr><th>Aufruf</th><th>zahl</th><th>Hinweg: erg =</th><th>Rückweg: Ergebnis</th></tr></thead><tbody>
<tr><td>1.</td><td>4567</td><td>7 + qsum(456) → wartet</td><td>7 + 15 = <b>22</b> (zurück an main)</td></tr>
<tr><td>2.</td><td>456</td><td>6 + qsum(45) → wartet</td><td>6 + 9 = 15</td></tr>
<tr><td>3.</td><td>45</td><td>5 + qsum(4) → wartet</td><td>5 + 4 = 9</td></tr>
<tr><td>4.</td><td>4</td><td>Abbruchbedingung erfüllt: erg = 4</td><td>4</td></tr></tbody></table></div>
<p>Die Aufrufe 1 bis 3 sind gleichzeitig „aktiv“ und warten. Erst Aufruf 4 liefert direkt ein Ergebnis, danach wird von unten nach oben zusammengerechnet.</p>
<h4>Rekursion oder Schleife?</h4>
${J(RAW`
static int qsumSchleife(int zahl) {
    int erg = 0;
    while (zahl >= 10) {
        erg = erg + (zahl % 10);
        zahl = zahl / 10;
    }
    erg = erg + zahl;
    return erg;
}`, 'class')}
<div class="warn"><b>Wichtig (Folie):</b> Rekursive Programme sind <b>speicherintensiv</b> und haben <b>hohe Laufzeiten</b>. Ist eine einfache Lösung mit einer Schleife möglich, sollte man die Schleife nehmen. Rekursion lohnt sich, wenn sie die Anzahl der Arbeitsschritte drastisch verkürzt, typischerweise wenn man ein Problem in <b>zwei einfachere Teilprobleme</b> aufteilen kann, wie beim <b>Quicksort</b>.</div>
<p><b>Ausgabe vor oder nach dem Aufruf?</b> Steht <code>System.out.print(n)</code> <b>vor</b> dem rekursiven Aufruf, kommt die Ausgabe auf dem Hinweg (5 4 3 2 1). Steht sie <b>danach</b>, kommt sie auf dem Rückweg, also umgekehrt (1 2 3 4 5). Genau das nutzt die Aufgabe „Wort rückwärts ausgeben“.</p>

<h4>Quicksort</h4>
<div class="box"><b>Ablauf eines Teilungsschritts (Folien):</b>
<ol><li><b>Initialisierung:</b> Suchindex <b>i</b> auf den linken Rand, Suchindex <b>j</b> auf das <b>vorletzte</b> Element, <b>pivot</b> = Wert des <b>letzten</b> Elements.</li>
<li>Mit i läuft man von links nach rechts, bis <code>feld[i] &gt; pivot</code>. Mit j läuft man von rechts nach links, bis <code>feld[j] &lt;= pivot</code>.</li>
<li><code>feld[i]</code> und <code>feld[j]</code> tauschen, dann weitersuchen.</li>
<li>Ist <b>i &gt; j</b>, ist der Durchlauf beendet. Das Pivotelement wird mit <code>feld[i]</code> getauscht.</li></ol>
Danach steht das Pivot an seiner <b>endgültigen Position</b>: links davon ist alles kleiner, rechts alles größer. Die linke und rechte Teilfolge werden <b>rekursiv</b> genauso sortiert, dabei übergibt man jeweils den linken und rechten <b>Rand</b>. Hat eine Teilfolge <b>weniger als 2 Elemente</b>, ist sie sortiert.</div>
${J(RAW`
static int teile(int[] feld, int links, int rechts) {
    int pivot = feld[rechts];                  // letztes Element
    int i = links;
    int j = rechts - 1;                        // vorletztes Element
    while (i <= j) {
        while (i <= j && feld[i] <= pivot) {   // bis feld[i] > pivot
            i++;
        }
        while (j >= i && feld[j] > pivot) {    // bis feld[j] <= pivot
            j--;
        }
        if (i < j) {
            int temp = feld[i];
            feld[i] = feld[j];
            feld[j] = temp;
        }
    }
    int temp = feld[i];                        // i > j: Pivot an seinen Platz
    feld[i] = feld[rechts];
    feld[rechts] = temp;
    return i;                                  // endgültige Position des Pivots
}

static void quickSort(int[] feld, int links, int rechts) {
    if (links < rechts) {                      // mindestens 2 Elemente
        int p = teile(feld, links, rechts);
        quickSort(feld, links, p - 1);         // linke Teilfolge
        quickSort(feld, p + 1, rechts);        // rechte Teilfolge
    }
}

public static void main(String[] args) {
    int[] feld = {43, 2, 47, 17, 4, 8, 15};
    quickSort(feld, 0, feld.length - 1);       // Aufruf mit beiden Rändern
    for (int v : feld) {
        System.out.print(v + " ");             // 2 4 8 15 17 43 47
    }
}`, 'class')}
<p>Ablauf mit dem Array von SORT1 (das Zahlenbeispiel von der Quicksort-Folie ist im Folientext nicht lesbar, deshalb ein eigenes Beispiel):</p>
${quickTable(SORT_START)}
<h4>Verbesserung: 3-Median-Strategie</h4>
<p>Das Pivot ist „zufällig“ das letzte Element. Ist es sehr groß oder sehr klein, werden die Teilfolgen ungleich und die <b>Aufruftiefe</b> steigt. Bei der <b>3-Median-Strategie</b> nimmt man das mittelgroße der drei Elemente <code>feld[links]</code>, <code>feld[rechts]</code> und <code>feld[(links + rechts) / 2]</code> (Mitte) als Pivot und setzt es am Anfang an den rechten Rand. Auf der Folie sinkt die Aufruftiefe dadurch von 4 auf 3.</p>
${J(RAW`
static void medianNachRechts(int[] feld, int links, int rechts) {
    int mitte = (links + rechts) / 2;
    int a = feld[links], b = feld[mitte], c = feld[rechts];
    int m;                                       // Index des mittleren Werts
    if ((a <= b && b <= c) || (c <= b && b <= a)) {
        m = mitte;
    } else if ((b <= a && a <= c) || (c <= a && a <= b)) {
        m = links;
    } else {
        m = rechts;
    }
    int temp = feld[m];                          // Median an den rechten Rand
    feld[m] = feld[rechts];
    feld[rechts] = temp;
}`, 'class')}
<p class="muted">Aufruf in <code>quickSort</code> direkt vor <code>teile(...)</code>. Diese Umsetzung ist meine, die Folie beschreibt nur die Idee.</p>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>Elementare Verfahren</th><th>Quicksort</th></tr></thead><tbody>
<tr><td>Arbeitsweise</td><td>Schleifen, ein Element pro Durchlauf an seinen Platz</td><td>rekursiv: teilen und beide Hälften einzeln sortieren</td></tr>
<tr><td>Aufwand</td><td>quadratisch</td><td>im Mittel deutlich weniger (etwa N · log N), im schlechtesten Fall (immer ungünstiges Pivot) auch quadratisch</td></tr>
<tr><td>Speicher</td><td>nur einige Variablen</td><td>zusätzlich ein Aufruf je Rekursionsebene</td></tr></tbody></table></div>
<h4>Aufgaben von den Folien</h4>
<ul><li><b>LS02C_ReverseWord:</b> Ein Wort zeichenweise mit <code>System.in.read()</code> einlesen (keine Strings) und rekursiv rückwärts ausgeben. Die Enter-Taste ist das Zeichen <code>'\n'</code>.</li>
<li><b>LS02C_Zahlenumwandlung:</b> Eine beliebige Ganzzahl als <code>int</code> einlesen und als Text ausgeben, ohne Array und ohne String, z. B. 123 → „eins zwei drei“.</li>
<li><b>C08_Quicksort:</b> den Quicksort implementieren.</li></ul>
<p>Musterlösungen zu den ersten beiden stehen bei den Freitextaufgaben im Probetest und hier zum Nachlesen:</p>
${J(RAW`
static void rueckwaerts() throws java.io.IOException {
    int zeichen = System.in.read();          // ein Zeichen lesen (als int)
    if (zeichen != '\n' && zeichen != -1) {  // Abbruch: Enter oder Ende der Eingabe
        rueckwaerts();                       // erst den Rest lesen ...
        if (zeichen != '\r') {               // (Windows sendet vor '\n' noch '\r')
            System.out.print((char) zeichen);  // ... dann auf dem Rückweg ausgeben
        }
    }
}

static void zifferAlsWort(int ziffer) {
    switch (ziffer) {
        case 0: System.out.print("null "); break;
        case 1: System.out.print("eins "); break;
        case 2: System.out.print("zwei "); break;
        case 3: System.out.print("drei "); break;
        case 4: System.out.print("vier "); break;
        case 5: System.out.print("fünf "); break;
        case 6: System.out.print("sechs "); break;
        case 7: System.out.print("sieben "); break;
        case 8: System.out.print("acht "); break;
        default: System.out.print("neun ");
    }
}

static void zahlAlsText(int zahl) {
    if (zahl >= 10) {
        zahlAlsText(zahl / 10);       // erst die vorderen Ziffern ...
    }
    zifferAlsWort(zahl % 10);         // ... dann die letzte Ziffer
}

public static void main(String[] args) {
    java.util.Scanner sc = new java.util.Scanner(System.in);
    System.out.print("Zahl: ");
    int zahl = sc.nextInt();
    zahlAlsText(zahl);                // 123 → eins zwei drei
}`, 'class')}
<p class="muted">Negative Zahlen: vorher „minus“ ausgeben und mit dem Betrag weitermachen. Für <code>rueckwaerts()</code> im <code>main</code> nicht gleichzeitig einen <code>Scanner</code> auf <code>System.in</code> benutzen, sonst liest der Scanner die Zeichen vorab.</p>
`});

/* ======================= SUD – KORREKTUREN deiner Kontrollfragen ======================= */
D.lern.sud.push({ id: 'korr', title: '9 · Korrekturen: Das stimmt in deinen Kontrollfragen nicht', html: RAW`
<div class="warn"><b>Wichtig vor der Klausur:</b> Ich habe deine ausgefüllten Kontrollfragen und deinen Code mit Java gegengeprüft. An diesen Stellen steht etwas Falsches oder Ungenaues. Lerne die rechte Spalte. Wo euer Lehrer eigene Formulierungen verwendet, haben seine Folien Vorrang (markiert mit <span class="tag open">Lehrer fragen</span>).</div>
<h4>LS01 · Variablen, Operatoren, Aufgabe 3</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Frage</th><th>Deine Antwort</th><th>Richtig</th></tr></thead><tbody>
<tr><td>Welche drei Dinge passieren bei der Deklaration?</td><td>(nicht beantwortet)</td><td>Speicherplatz reservieren · Datentyp festlegen · Namen vergeben</td></tr>
<tr><td><code>int a=1, b=3; double c; c = a/b;</code> Was steht in c?</td><td>0.33…</td><td><b>0.0</b>. <code>a/b</code> ist eine Ganzzahldivision (1 / 3 = 0), erst danach wird 0 zu 0.0.</td></tr>
<tr><td>Ergebnis von <b>jeder ungeraden Zahl % 2</b>?</td><td>5</td><td><b>1</b> (bei positiven ungeraden Zahlen), gerade Zahlen ergeben 0.</td></tr>
<tr><td>Einerstelle von 2345 bestimmen</td><td>String, <code>str.endswith</code></td><td><b><code>zahl % 10</code></b> (= 5). <code>endswith</code> gibt es in Python, in Java heißt es <code>endsWith</code> und liefert nur <code>true</code>/<code>false</code>.</td></tr>
<tr><td>Ändert sich die Division, wenn die <b>Ergebnisvariable</b> <code>double</code> ist?</td><td>ja</td><td><b>Nein.</b> <code>zahl1 / zahl2</code> bleibt eine <code>int</code>-Division, ergebnis ist dann 3.0 statt 3, aber der Wert bleibt 3.</td></tr>
<tr><td>Ändert sich das Ergebnis bei <code>(double) zahl1 / zahl2</code>? Warum?</td><td>Nein, da das Ergebnis der Integer-Teilung zum double geparsed wird</td><td><b>Ja</b> (3.3333333333333335 statt 3.0). Durch den <b>Cast</b> ist ein Operand <code>double</code>, es wird als Kommazahl gerechnet. Deine Begründung beschreibt den Fall <b>ohne</b> Cast.</td></tr></tbody></table></div>
<h4>LS02 · Verzweigungen</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Frage</th><th>Deine Antwort</th><th>Richtig</th></tr></thead><tbody>
<tr><td>Strings vergleichen</td><td><code>str.isEqual(str)</code></td><td><b><code>str1.equals(str2)</code></b>. <code>isEqual</code> gibt es in Java nicht.</td></tr>
<tr><td>Welche Datentypen im <code>switch</code>?</td><td>ALLE</td><td><b>Nicht alle:</b> <code>byte, short, char, int, String, enum</code>. <b>Nicht</b> <code>long, float, double, boolean</code>.</td></tr>
<tr><td>10 Fälle ohne switch: wie viele if-else-Strukturen?</td><td>8 (erstes if, letztes else)</td><td>Eine Kette aus <b>1 × if, 8 × else if, 1 × else</b> = 10 Zweige. Nenne die Zusammensetzung, „8“ allein ist missverständlich. <span class="tag open">Lehrer fragen</span> wie gezählt wird.</td></tr></tbody></table></div>
<h4>LS03 · Schleifen</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Frage</th><th>Deine Antwort</th><th>Richtig</th></tr></thead><tbody>
<tr><td>Kopf- und fußgesteuerte Schleife</td><td>Kopf „feuert direkt“, Fuß „macht erst etwas, bevor die neue Iteration anfängt“</td><td><b>Kopfgesteuert:</b> Bedingung wird <b>vor</b> dem Durchlauf geprüft, der Rumpf kann <b>nie</b> laufen. <b>Fußgesteuert:</b> Bedingung <b>nach</b> dem Durchlauf, der Rumpf läuft <b>mindestens einmal</b> (<code>do-while</code>).</td></tr>
<tr><td>Andere Begriffe für kopf-/fußgesteuert</td><td>bedingungs- / zählergesteuert</td><td><b>abweisende</b> Schleife (kopfgesteuert) und <b>nicht abweisende</b> Schleife (fußgesteuert). „Bedingungsgesteuert“ (<code>while</code>, <code>do-while</code>) und „zählergesteuert“ (<code>for</code>) ist eine <b>andere</b> Einteilung. <span class="tag open">Lehrer fragen</span></td></tr>
<tr><td>Wofür geschweifte Klammern bei Schleifen?</td><td>zeigen, welcher Code zu welcher Funktion gehört, deklarieren Scopes</td><td>Sie fassen die Anweisungen des <b>Schleifenrumpfs</b> zu einem Block zusammen. <b>Ohne Klammern gehört nur die erste Anweisung zur Schleife.</b> (Der Gültigkeitsbereich ist eine Folge davon.)</td></tr>
<tr><td>Ist die zählergesteuerte Schleife kopf- oder fußgesteuert?</td><td>fußgesteuert, weil sie das Hochzählen am Ende ausführt</td><td><b>Kopfgesteuert.</b> Die Bedingung (<code>i &lt; n</code>) wird vor jedem Durchlauf geprüft. Das Hochzählen am Ende ändert daran nichts.</td></tr></tbody></table></div>
<h4>LS05 · Methoden und Überladung</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Frage</th><th>Deine Antwort</th><th>Richtig</th></tr></thead><tbody>
<tr><td>Wozu dient eine Rückgabe?</td><td>Rekursion und Benutzen der Funktion im oberen Scope</td><td>Die Methode liefert ein <b>Ergebnis an den Aufrufer</b> zurück (und endet), das dieser speichern oder weiterverwenden kann. Rekursion ist nur ein Spezialfall.</td></tr>
<tr><td>Signatur zu <code>char buchstabe = antwortEinlesen("Ja oder Nein: ");</code></td><td><code>public static string antwortEinlesen(string outText)</code></td><td><b><code>public static char antwortEinlesen(String outText)</code></b>: Rückgabetyp <code>char</code> (das Ergebnis geht in eine <code>char</code>-Variable) und <code>String</code> mit <b>großem S</b>.</td></tr>
<tr><td>An welchen drei Kriterien unterscheidet der Rechner überladene Methoden?</td><td>Param, Klasse, Return</td><td><b>Anzahl, Datentypen und Reihenfolge der Parameter.</b> Nicht die Klasse und <b>nicht der Rückgabetyp</b>.</td></tr>
<tr><td>Signaturen-Übung Nr. 14</td><td><code>boolean, …, string text</code></td><td><code>boolean istNurKleinbuchstaben(String text)</code>: <code>String</code> groß schreiben. Zeichen sind besser als <code>char</code> statt <code>String</code> typisiert (Nr. 9, 11), eine Höhe eher <code>int</code> (Nr. 6), Kilometer eher <code>double</code> (Nr. 2).</td></tr></tbody></table></div>
<h4>Aus deinem Code</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Stelle</th><th>Problem</th><th>Besser</th></tr></thead><tbody>
<tr><td>LS05 <code>a3.fahrenheitToCelsius</code></td><td><code>f / 1.8</code>: der Versatz fehlt (212 °F ergäbe 117,8 statt 100)</td><td><code>(f - 32) / 1.8</code></td></tr>
<tr><td>LS05 <code>a2.getInteger</code></td><td><code>text == ""</code> vergleicht Referenzen; der Parameter <code>text</code> wird nicht verwendet</td><td><code>text == null || text.equals("")</code> bzw. <code>text.isEmpty()</code>, und <code>text</code> als Aufforderung benutzen</td></tr>
<tr><td>LS02 <code>numberToWholeString</code></td><td><code>number &gt; 10</code> lässt 10 durch, das Array hat nur Index 0 bis 9: <code>ArrayIndexOutOfBoundsException</code>; negative Zahlen werden nicht abgefangen</td><td><code>number &lt; 0 || number &gt; 9</code></td></tr>
<tr><td>LS02 BMI</td><td><code>else if (bmi &gt; 40)</code>: genau 40 trifft keinen Zweig</td><td>letzter Zweig als <code>else</code> oder <code>&gt;= 40</code></td></tr>
<tr><td>LS03 <code>prime</code></td><td>0 und 1 werden als Primzahl gemeldet (die Schleife läuft nie)</td><td>Sonderfall <code>number &lt; 2</code> vorab</td></tr>
<tr><td>LS04 <code>testing</code></td><td><code>orderSize &gt; 500</code>, die Regel gilt <b>ab</b> 500</td><td><code>&gt;= 500</code>, <code>&gt;= 20000</code></td></tr>
<tr><td>LS04 Protokoll Test 1</td><td>„250*0,01 = 247,5“: 250 · 0,01 ist 2,5</td><td>Rabatt 250 · 0,01 = 2,50 €, Preis 250 − 2,50 = 247,50 € (oder 250 · 0,99)</td></tr></tbody></table></div>
`});
/* ======================= SUD – ÜBERBLICK ======================= */
D.lern.sud.forEach((s) => { s.open = false; });
D.lern.sud.unshift({ id: 'ov', title: 'Überblick: Was kommt in der SUD-Klausur dran?', open: true, html: RAW`
<p>Grundlage ist dein SUD-Ordner (Java, Lernsituationen LS01 bis LS05), wie von dir genannt das Thema <b>Arrays</b> und die <b>LS07-Folien aus Moodle</b> (Sortieren, Rekursion, Quicksort):</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Thema</th><th>Inhalte</th><th>Quelle im Ordner</th><th>Abschnitt</th></tr></thead><tbody>
<tr><td><b>LS01</b></td><td>Ausgabe, Variablen, Datentypen, Operatoren, Eingabe</td><td>Aufgaben, Kontrollfragen „Variablen und Operatoren“, dein Code</td><td>1</td></tr>
<tr><td><b>LS02</b></td><td>Verzweigungen: if/else, switch</td><td>Kontrollfragen „Verzweigungen“, BMI-Aufgabe</td><td>2</td></tr>
<tr><td><b>LS03</b></td><td>Schleifen: for, while, do-while, Muster</td><td>Kontrollfragen „Schleifen“, Bustarif, Quersumme, Primzahl</td><td>3</td></tr>
<tr><td><b>LS04</b></td><td>Testen: Black-Box-Test (Zahnbürsten)</td><td>Zahnbuersten.java, BlackBoxProtokoll.md</td><td>4</td></tr>
<tr><td><b>LS05</b></td><td>Methoden, Parameter, Rückgabe, Scope, Überladung</td><td>Vokabelliste und Kontrollfragen, Signaturen-Übung, a2 bis a5, Taschenrechner</td><td>5</td></tr>
<tr><td><b>Arrays</b></td><td>Erzeugen, Index, Schleifen, Referenz, Methoden, 2D</td><td><b>nicht im Ordner</b></td><td>6</td></tr>
<tr><td><b>LS07 Sortieren</b></td><td>Bubblesort (3 Varianten), Selectionsort, Insertionsort, Tauschen mit temp</td><td>Folien „T SORT1 Elementare Sortieralgorithmen“</td><td>7</td></tr>
<tr><td><b>LS07 Rekursion</b></td><td>Rekursion, Abbruchbedingung, Quersumme, Quicksort, 3-Median-Strategie</td><td>Folien „T SORT2 Rekursion“, „T SORT3 Quick-Sort“</td><td>8</td></tr>
<tr><td><b>Korrekturen</b></td><td>Fehler in deinen Antworten und in deinem Code</td><td>alle Kontrollfragen</td><td>9</td></tr></tbody></table></div>
<div class="box"><b>Empfohlener Lernweg:</b> 1. Abschnitte 1 bis 8 lesen, die Codebeispiele im Kopf nachvollziehen (in Abschnitt 7 die Sortierverfahren im Schritt-für-Schritt-Feld durchklicken) · 2. <b>Abschnitt 9 zuerst ernst nehmen</b>, dort stehen deine Fehler · 3. Karteikarten, bis jede Karte „gewusst“ ist · 4. <b>Code-Trainer</b>: Programme lesen und die Ausgabe bestimmen, je Aufgabentyp etwa 10 Stück · 5. Quiz · 6. <b>Probetest</b> mit Zeitanzeige. Zum Schluss die Freitextaufgaben von Hand (auf Papier) lösen.</div>
<div class="box"><b>Die häufigsten Prüfungsfallen:</b>
<ul><li><code>int / int</code> ist wieder <code>int</code>: <code>double c = 1 / 3;</code> ergibt <b>0.0</b>.</li>
<li><b>Strings</b> mit <code>equals</code> vergleichen, nicht mit <code>==</code>.</li>
<li><code>switch</code>: ohne <code>break</code> <b>Fall-through</b>; nur <code>byte, short, char, int, String, enum</code>.</li>
<li><code>for</code> und <code>while</code> sind <b>kopfgesteuert</b> (0 bis n Durchläufe), <code>do-while</code> ist <b>fußgesteuert</b> (mindestens 1).</li>
<li><b>Überladung</b>: Anzahl, Typen, Reihenfolge der Parameter, <b>nicht</b> der Rückgabetyp.</li>
<li><b>call-by-value</b>: primitive Werte werden kopiert, bei Arrays wird die <b>Referenz</b> kopiert (Elemente änderbar).</li>
<li><b>Arrays:</b> Index beginnt bei 0, höchster Index ist <code>length − 1</code>, <code>length</code> bei Arrays ohne Klammern.</li>
<li><code>i &lt; n</code> oder <code>i &lt;= n</code>? <b>Um eins daneben</b> ist der häufigste Schleifenfehler.</li>
<li><b>Sortieren:</b> Bubblesort schiebt das <b>größte</b> Element nach rechts, Selectionsort holt das <b>kleinste</b> nach links, Insertionsort <b>schiebt</b> statt zu tauschen. Tauschen immer über <code>temp</code>.</li>
<li><b>Rekursion</b> braucht eine <b>Abbruchbedingung</b>. Ausgabe vor dem Aufruf = Hinweg, nach dem Aufruf = Rückweg (umgekehrte Reihenfolge).</li></ul></div>
<div class="box"><b>Checkliste, wenn du Code von Hand schreibst:</b> Semikolon · Klammern paarweise · Typ passt zur Zuweisung · <code>String</code> groß · <code>equals</code> statt <code>==</code> · alle Variablen deklariert · <code>return</code> in jedem Zweig · Schleifenbedingung (<code>&lt;</code> oder <code>&lt;=</code>) · Index nie gleich <code>length</code> · bei Mittelwerten <code>double</code> verwenden.</div>
<div class="warn"><b>Was ich nicht gesehen habe:</b> Für <b>LS07</b> (Sortieren, Rekursion, Quicksort) lagen mir die Folien aus Moodle vor, die Abschnitte 7 und 8 folgen ihnen. Für LS01 bis LS05 fehlen die <b>Folien und Erklärungen eures Lehrers</b> (im Ordner liegen nur Aufgaben, Kontrollfragen und dein Code), das Aufgabenblatt zu LS04 und jegliches Material zu <b>Arrays</b>. Arrays habe ich nach dem üblichen Java-Stoff geschrieben. Frage bei Unsicherheit, was genau im Test verlangt wird (Schreibweisen, ob Hilfsmethoden wie <code>Arrays.sort</code> erlaubt sind). <b>Alle Codebeispiele habe ich mit Java 21 geprüft</b>, ebenso die Lösungen der Code-Aufgaben im Trainer und im Probetest.</div>
`});
/* ======================= SUD – KARTEIKARTEN ======================= */
D.cards.sud = [
/* Variablen & Operatoren */
{ t: 'Variablen & Operatoren', q: 'Welche drei Dinge passieren bei der Deklaration einer Variablen?', a: 'Speicherplatz wird reserviert, der Datentyp wird festgelegt, ein Name wird vergeben. Beispiel: <code>int alter;</code>' },
{ t: 'Variablen & Operatoren', q: 'Wie oft deklariert man eine Variable, wie oft kann man sie verwenden?', a: 'Einmal deklarieren (pro Gültigkeitsbereich), danach beliebig oft lesen und überschreiben.' },
{ t: 'Variablen & Operatoren', q: 'Wie funktioniert der Zuweisungsoperator?', a: '<code>=</code>: rechts wird berechnet, das Ergebnis wird links gespeichert. <code>ergebnis = 45 * 4.5;</code> ist richtig, <code>45 * 4.5 = ergebnis;</code> falsch. Bei <code>zahl1 = zahl2;</code> wird zahl1 verändert.' },
{ t: 'Variablen & Operatoren', q: 'Datentyp von <code>\'j\'</code> und von <code>"n"</code>?', a: '<code>\'j\'</code> mit einfachen Hochkommas ist ein <b>char</b> (ein Zeichen). <code>"n"</code> mit doppelten Anführungszeichen ist ein <b>String</b> (Text).' },
{ t: 'Variablen & Operatoren', q: 'Welche primitiven Datentypen gibt es?', a: '<code>byte, short, int, long, float, double, char, boolean</code>. <code>String</code> ist <b>kein</b> primitiver Typ (Klasse, großes S).' },
{ t: 'Variablen & Operatoren', q: 'Wertebereich von <code>int</code>, und was passiert darüber?', a: '−2.147.483.648 bis 2.147.483.647 (32 Bit). Größer: <code>long</code> (Endung L). Überlauf: <code>Integer.MAX_VALUE + 1</code> ergibt −2147483648.' },
{ t: 'Variablen & Operatoren', q: 'Welchen Typ nimmt man für Kommazahlen?', a: '<code>double</code> (Standard, ca. 15 Stellen). <code>float</code> braucht die Endung f (<code>2.5f</code>). Im Code steht der <b>Punkt</b> als Dezimaltrenner.' },
{ t: 'Variablen & Operatoren', q: 'Was macht der Operator <code>%</code>?', a: 'Modulo: Rest der Ganzzahldivision. <code>10 % 3</code> = 1. Gerade: <code>n % 2 == 0</code>. Einerstelle: <code>n % 10</code>.' },
{ t: 'Variablen & Operatoren', q: '<code>int a = 1, b = 3; double c = a / b;</code> Was steht in c?', a: '<b>0.0</b>. <code>a / b</code> ist eine <code>int</code>-Division (= 0), erst danach wird zu double umgewandelt. Mit <code>(double) a / b</code> ergäbe es 0.333….' },
{ t: 'Variablen & Operatoren', q: 'Wann wird bei <code>/</code> abgeschnitten, wann nicht?', a: 'Sind <b>beide</b> Operanden ganzzahlig, wird abgeschnitten (<code>10 / 4</code> = 2). Ist <b>einer</b> <code>double</code>, wird als Kommazahl gerechnet (<code>10 / 4.0</code> = 2.5). <code>(double) (10 / 4)</code> = 2.0.' },
{ t: 'Variablen & Operatoren', q: 'Unterschied <code>a++</code> und <code>++a</code>?', a: '<code>a++</code> liefert zuerst den <b>alten</b> Wert, erhöht danach. <code>++a</code> erhöht zuerst und liefert den <b>neuen</b> Wert. Mit a = 5: <code>b = a++;</code> ergibt b = 5, a = 6.' },
{ t: 'Variablen & Operatoren', q: 'Ergebnis jeder positiven ungeraden Zahl <code>% 2</code>?', a: '<b>1</b>. Gerade Zahlen ergeben 0.' },
{ t: 'Variablen & Operatoren', q: 'Wie bekommt man die letzte Ziffer einer Zahl, wie entfernt man sie?', a: 'Letzte Ziffer: <code>n % 10</code> (2345 → 5). Entfernen: <code>n / 10</code> (2345 → 234).' },
{ t: 'Variablen & Operatoren', q: 'Was macht der Cast <code>(int) 7.9</code>, was <code>Math.round(7.9)</code>?', a: '<code>(int) 7.9</code> schneidet ab: <b>7</b> (auch <code>(int) -7.9</code> ergibt −7). <code>Math.round(7.9)</code> rundet: <b>8</b>.' },
{ t: 'Variablen & Operatoren', q: 'Was passiert bei <code>int x = 3.5;</code>?', a: 'Compilerfehler (<i>possible lossy conversion from double to int</i>). Erlaubt: <code>int x = (int) 3.5;</code> oder eine <code>double</code>-Variable.' },
{ t: 'Variablen & Operatoren', q: '<code>1 + 2 + "x" + 1 + 2</code> ergibt?', a: '<code>"3x12"</code>. Links nach rechts: 1 + 2 = 3, dann Text, ab da wird alles <b>angehängt</b>. <code>"x" + (1 + 2)</code> ergibt <code>"x3"</code>.' },
{ t: 'Variablen & Operatoren', q: '<code>\'a\' + 1</code> und <code>(char) (\'a\' + 1)</code>?', a: '<b>98</b> (<code>int</code>, a hat den Code 97) und <b>\'b\'</b> (Cast zurück auf <code>char</code>).' },
{ t: 'Variablen & Operatoren', q: 'Wie vergleicht man zwei Strings?', a: '<code>s1.equals(s2)</code> (Inhalt). <code>==</code> prüft nur, ob es dasselbe Objekt ist. <code>equalsIgnoreCase</code> ignoriert Groß-/Kleinschreibung. <code>isEqual</code> gibt es nicht.' },
{ t: 'Variablen & Operatoren', q: 'Wichtige Escape-Sequenzen?', a: '<code>\\n</code> Zeilenumbruch · <code>\\t</code> Tabulator · <code>\\"</code> Anführungszeichen · <code>\\\\</code> Backslash · <code>\\\'</code> Hochkomma.' },
{ t: 'Variablen & Operatoren', q: 'Namenskonventionen in Java?', a: '<b>camelCase</b> für Variablen und Methoden (<code>alterNachbar</code>), Klassen groß (<code>Main</code>), Konstanten <code>GROSS</code> mit <code>final</code>. Namen sollen <b>sprechend</b> sein.' },
{ t: 'Variablen & Operatoren', q: 'Wie liest man mit dem Scanner eine Zahl, ein Wort und eine Zeile ein?', a: '<code>Scanner sc = new Scanner(System.in);</code> Dann <code>sc.nextInt()</code> (ganze Zahl), <code>sc.nextDouble()</code> (Kommazahl), <code>sc.next()</code> (ein Wort), <code>sc.nextLine()</code> (ganze Zeile). Import: <code>java.util.Scanner</code>.' },
{ t: 'Variablen & Operatoren', q: 'Warum liefert <code>nextLine()</code> direkt nach <code>nextInt()</code> einen leeren String?', a: '<code>nextInt()</code> liest nur die Zahl, der <b>Zeilenumbruch</b> bleibt im Puffer. Das folgende <code>nextLine()</code> liest diesen Rest der Zeile (leer). Abhilfe: einmal <code>nextLine()</code> dazwischen aufrufen.' },
/* Verzweigungen */
{ t: 'Verzweigungen', q: 'Warum sind Einrückungen wichtig?', a: 'Sie machen die Blockstruktur lesbar (Clean Code). Java braucht sie nicht (dort zählen die Klammern <code>{ }</code>), Python schon.' },
{ t: 'Verzweigungen', q: 'Welche Vergleichsoperatoren gibt es?', a: '<code>==  !=  &lt;  &lt;=  &gt;  &gt;=</code>, für Strings <code>equals</code>. Gleichheit ist <code>==</code>, ein einzelnes <code>=</code> ist die Zuweisung.' },
{ t: 'Verzweigungen', q: 'Logische Operatoren und ihre Rangfolge?', a: '<code>!</code> (NICHT), <code>&amp;&amp;</code> (UND), <code>||</code> (ODER). Rangfolge: <code>!</code> vor <code>&amp;&amp;</code> vor <code>||</code>. Klammern werden zuerst berechnet.' },
{ t: 'Verzweigungen', q: 'Was ist Kurzschlussauswertung?', a: 'Bei <code>&amp;&amp;</code> wird die rechte Seite nur ausgewertet, wenn die linke wahr ist; bei <code>||</code> nur, wenn die linke falsch ist. So ist <code>n != 0 &amp;&amp; 10 / n &gt; 1</code> bei n = 0 sicher.' },
{ t: 'Verzweigungen', q: 'Wie verhält sich eine else-if-Kette?', a: 'Es läuft nur der <b>erste</b> Zweig, dessen Bedingung wahr ist, der Rest wird übersprungen. Strengste Bedingung zuerst, sonst werden Zweige nie erreicht.' },
{ t: 'Verzweigungen', q: '10 Fälle ohne switch: wie sieht die Struktur aus?', a: '<b>1 × if, 8 × else if, 1 × else</b> = 10 Zweige.' },
{ t: 'Verzweigungen', q: 'Aufbau eines switch?', a: '<code>switch (wert) { case 1: …; break; case 2: …; break; default: …; }</code> Pro Fall ein fester Wert, <code>break</code> beendet den Fall, <code>default</code> fängt den Rest.' },
{ t: 'Verzweigungen', q: 'Welche Datentypen darf ein switch haben?', a: '<code>byte, short, char, int, String, enum</code>. <b>Nicht</b> <code>long, float, double, boolean</code>.' },
{ t: 'Verzweigungen', q: 'Was passiert, wenn ein <code>break</code> fehlt?', a: '<b>Fall-through:</b> Der Code läuft in den nächsten <code>case</code> weiter, bis ein <code>break</code> kommt oder der switch endet.' },
{ t: 'Verzweigungen', q: 'Darf man <code>default</code> weglassen?', a: 'Ja. Nicht aufgeführte Werte bewirken dann nichts. Man sollte das bewusst entscheiden.' },
{ t: 'Verzweigungen', q: 'Wann switch, wann if?', a: 'switch: ein Wert gegen viele <b>feste</b> Werte (Menü, Wochentag). if: <b>Bereiche</b>, mehrere Variablen, kombinierte Bedingungen, <code>double</code>/<code>long</code>.' },
{ t: 'Verzweigungen', q: 'Wozu verschachtelt man Verzweigungen?', a: 'Ist die äußere Bedingung falsch, werden die inneren nicht geprüft: <b>weniger Prüfungen</b>, früher Abbruch, bessere Übersicht.' },
{ t: 'Verzweigungen', q: 'Typische Fehler bei if?', a: '<code>=</code> statt <code>==</code> · Strings mit <code>==</code> · Strichpunkt hinter <code>if (…)</code> · Lücken bei Bereichen (<code>&lt; 40</code> und <code>&gt; 40</code> lassen 40 aus) · falsche Reihenfolge der Bedingungen.' },
/* Schleifen */
{ t: 'Schleifen', q: 'Wie heißt der Überbegriff für Verzweigungen und Schleifen?', a: '<b>Kontrollstrukturen</b>. „Schleife“ heißt auch Loop oder Wiederholungsstruktur.' },
{ t: 'Schleifen', q: 'Unterschied kopf- und fußgesteuert?', a: '<b>Kopf:</b> Bedingung <b>vor</b> dem Durchlauf, Rumpf kann nie laufen (<code>while</code>, <code>for</code>). <b>Fuß:</b> Bedingung <b>nach</b> dem Durchlauf, Rumpf läuft mindestens einmal (<code>do-while</code>).' },
{ t: 'Schleifen', q: 'Andere Namen für kopf- und fußgesteuert?', a: 'Kopfgesteuert = <b>abweisende</b> Schleife, fußgesteuert = <b>nicht abweisende</b> Schleife. (Bedingungs- vs. zählergesteuert ist eine andere Einteilung.)' },
{ t: 'Schleifen', q: 'Ist die for-Schleife kopf- oder fußgesteuert?', a: '<b>Kopfgesteuert</b> (und zählergesteuert). Die Bedingung wird vor jedem Durchlauf geprüft.' },
{ t: 'Schleifen', q: 'Ablauf einer for-Schleife?', a: '1. Initialisierung (einmal) → 2. Bedingung prüfen → 3. Rumpf → 4. Schritt (<code>i++</code>) → zurück zu 2.' },
{ t: 'Schleifen', q: 'Wie oft läuft <code>for (int i = 0; i &lt; n; i++)</code>, wie oft <code>for (int i = 1; i &lt;= n; i++)</code>?', a: 'Beide <b>n-mal</b>. Bei <code>&lt;=</code> zählt die Obergrenze mit.' },
{ t: 'Schleifen', q: 'Wofür braucht man geschweifte Klammern bei Schleifen?', a: 'Sie fassen den <b>Schleifenrumpf</b> zusammen. Ohne Klammern gehört nur die <b>erste</b> Anweisung zur Schleife.' },
{ t: 'Schleifen', q: 'Kann man die Zählervariable nach der Schleife verwenden?', a: 'Nur wenn sie <b>vor</b> der Schleife deklariert wurde. Im <code>for</code>-Kopf deklariert, gilt sie nur in der Schleife.' },
{ t: 'Schleifen', q: 'Was machen <code>break</code> und <code>continue</code>?', a: '<code>break</code> beendet die Schleife sofort. <code>continue</code> überspringt den Rest des Durchlaufs und geht zum nächsten.' },
{ t: 'Schleifen', q: 'Wie berechnet man die Quersumme?', a: '<code>while (n &gt; 0) { sum += n % 10; n /= 10; }</code> Letzte Ziffer addieren, dann abschneiden. 4711 → 13.' },
{ t: 'Schleifen', q: 'Wie prüft man, ob eine Zahl prim ist?', a: 'Teiler von 2 bis √n probieren (<code>i * i &lt;= n</code>); findet man einen, ist sie nicht prim. <b>0 und 1 sind keine Primzahlen</b>, das braucht einen Sonderfall.' },
{ t: 'Schleifen', q: 'Wie oft läuft der Rumpf bei geschachtelten Schleifen?', a: 'Außen R Runden, innen jedes Mal C: <b>R · C</b>. Läuft innen bis i: 1 + 2 + … + R = R · (R + 1) / 2.' },
{ t: 'Schleifen', q: 'Wann entsteht eine Endlosschleife?', a: 'Wenn die Bedingung nie falsch wird, z. B. der Zähler nicht verändert wird (<code>while (i &lt; 3) { … }</code> ohne <code>i++</code>).' },
{ t: 'Schleifen', q: 'Wie wiederholt man eine Verzweigung?', a: 'Sie steht in einer Schleife (z. B. Menü: <code>while (auswahl != 0) { switch … }</code>). Eine Eingabe wie 0 beendet das Menü.' },
/* Testen */
{ t: 'Testen', q: 'Was ist ein Black-Box-Test?', a: 'Das Programm wird als schwarze Kiste behandelt: Eingaben vorgeben, <b>tatsächliche</b> Ausgabe mit der <b>erwarteten</b> vergleichen. Der Quelltext ist egal.' },
{ t: 'Testen', q: 'Unterschied Black-Box und White-Box?', a: 'Black-Box: nur Ein- und Ausgabe. White-Box: der Quelltext ist bekannt, man prüft gezielt Zweige und Pfade.' },
{ t: 'Testen', q: 'Woher kommt der erwartete Wert?', a: 'Aus der <b>Spezifikation</b>, vorher von Hand berechnet, nicht aus dem Programm abgeschrieben.' },
{ t: 'Testen', q: 'Was sind Äquivalenzklassen und Grenzwerte?', a: 'Äquivalenzklasse: Eingaben, die gleich behandelt werden (ein Vertreter genügt). Grenzwerte liegen an den Klassengrenzen, dort passieren die meisten Fehler (hier 499/500 und 19.999/20.000).' },
{ t: 'Testen', q: 'Welche Spalten hat euer Testprotokoll?', a: 'Menge, Kategorie, Griff, Erwartet: Rabatt, Erwartet: Preis, Ausgegeben: Rabatt, Ausgegeben: Preis, Bestanden.' },
{ t: 'Testen', q: 'Regeln der Zahnbürsten-Aufgabe?', a: '2,50 € je Stück · Menge ab 500: −5 %, ab 20.000: −10 % · w+k −5 %, sonst k −2 % · w+n/g −1 % · h+n +2,5 %, h+g +5 % · jeweils auf den schon veränderten Preis.' },
{ t: 'Testen', q: 'Was gehört außer gültigen Werten in einen Test?', a: '<b>Ungültige Eingaben</b> (Kategorie <code>x</code>, Menge 0 oder negativ, Text statt Zahl): Das Programm soll nachfragen, nicht abstürzen.' },
/* Methoden */
{ t: 'Methoden', q: 'Wofür sind Methoden gut?', a: 'Wiederholung vermeiden (DRY), Übersicht, Wiederverwendung, Wartbarkeit. Jede Methode hat <b>eine Aufgabe</b> (Clean Code).' },
{ t: 'Methoden', q: 'Unterschied Parameter und Argument?', a: '<b>Parameter</b>: Variable in der <b>Definition</b> (Platzhalter). <b>Argument</b>: konkreter <b>Wert</b> beim Aufruf. <code>add(1, 2)</code>: 1 und 2 sind Argumente.' },
{ t: 'Methoden', q: 'Unterschied Definition und Aufruf?', a: 'Definition (Implementation): Methode <b>schreiben</b>. Aufruf: Methode <b>benutzen</b>, ausführen.' },
{ t: 'Methoden', q: 'Wozu dient die Rückgabe (<code>return</code>)?', a: 'Sie liefert ein <b>Ergebnis an den Aufrufer</b> und beendet die Methode. <code>void</code> = keine Rückgabe.' },
{ t: 'Methoden', q: 'Was ist eine Signatur?', a: 'Im Unterricht: <b>Rückgabetyp, Name, Parameterliste</b>. Streng nach Java zählen nur Name und Parameterliste.' },
{ t: 'Methoden', q: 'Wie beginnen Methodennamen?', a: 'Mit einem Kleinbuchstaben, <b>camelCase</b>, meist als Verb (<code>berechneSumme</code>), bei <code>boolean</code> oft <code>istX</code>.' },
{ t: 'Methoden', q: 'Warum sieht eine Methode die Variablen aus main nicht?', a: '<b>Scope</b>: Eine Variable gilt nur in dem Block, in dem sie deklariert wurde. Was die Methode braucht, bekommt sie als Parameter.' },
{ t: 'Methoden', q: 'Was bedeutet call-by-value?', a: 'Beim Aufruf wird der <b>Wert kopiert</b>. Die Methode ändert nur ihre Kopie, die Variable des Aufrufers bleibt gleich.' },
{ t: 'Methoden', q: 'call-by-value bei Arrays?', a: 'Kopiert wird die <b>Referenz</b>. Die Methode kann <b>Elemente ändern</b> (draußen sichtbar), mit <code>a = new int[…]</code> aber nur ihre eigene Referenz umbiegen (draußen unverändert).' },
{ t: 'Methoden', q: 'Was ist Überladung?', a: 'Gleicher Methodenname im selben Scope mit <b>unterschiedlicher Parameterliste</b>.' },
{ t: 'Methoden', q: 'An welchen Kriterien erkennt der Compiler überladene Methoden?', a: '<b>Anzahl, Datentypen und Reihenfolge der Parameter.</b> Nicht: Rückgabetyp, Parameternamen, Klasse.' },
{ t: 'Methoden', q: 'Wie wählt der Compiler bei Überladung?', a: 'Genau passende Typen zuerst, sonst automatisch erweitern (<code>char → int → long → float → double</code>) und die nächstgrößere nehmen. <code>f(\'a\')</code> mit <code>f(int)</code>/<code>f(double)</code> ruft die <code>int</code>-Version.' },
{ t: 'Methoden', q: 'Was ist Rekursion, was braucht sie?', a: 'Eine Methode ruft sich selbst auf. Sie braucht einen <b>Basisfall</b>, sonst <code>StackOverflowError</code>.' },
{ t: 'Methoden', q: 'Signatur zu <code>char b = antwortEinlesen("Ja oder Nein: ");</code>?', a: '<code>static char antwortEinlesen(String text)</code>. Rückgabetyp aus der Variablen links, Parametertyp aus dem Argument.' },
{ t: 'Methoden', q: 'Typische Methodenfehler?', a: '<code>string</code> statt <code>String</code> · <code>return</code> vergessen · Rückgabe nicht gespeichert · falsche Argumentzahl · Methode in Methode · nicht-<code>static</code> aus <code>main</code> aufrufen.' },
/* Arrays */
{ t: 'Arrays', q: 'Was ist ein Array?', a: 'Feste Anzahl gleichartiger Elemente unter einem Namen, über den <b>Index</b> angesprochen. Index ab 0, Länge nicht änderbar.' },
{ t: 'Arrays', q: 'Wie erzeugt man ein Array?', a: '<code>int[] a = new int[5];</code> (5 Nullen) oder <code>int[] a = {2, 3, 5};</code> (Literal). Entweder Größe <b>oder</b> Werte angeben.' },
{ t: 'Arrays', q: 'Standardwerte eines neuen Arrays?', a: 'Zahlen <code>0</code> / <code>0.0</code>, <code>boolean</code> <code>false</code>, Referenztypen (z. B. <code>String</code>) <code>null</code>.' },
{ t: 'Arrays', q: 'Höchster gültiger Index?', a: '<code>a.length - 1</code>. Bei <code>new int[5]</code> ist es 4. Index = <code>length</code> löst <code>ArrayIndexOutOfBoundsException</code> aus.' },
{ t: 'Arrays', q: 'Länge eines Arrays und eines Strings?', a: 'Array: <code>a.length</code> (<b>ohne</b> Klammern). String: <code>s.length()</code> (<b>mit</b> Klammern).' },
{ t: 'Arrays', q: 'Typische Schleife über ein Array?', a: '<code>for (int i = 0; i &lt; a.length; i++) { … a[i] … }</code> Nicht <code>&lt;=</code>! Zum Lesen auch <code>for (int w : a)</code>.' },
{ t: 'Arrays', q: 'Warum ändert <code>for (int v : a) { v = v * 2; }</code> das Array nicht?', a: '<code>v</code> ist nur eine <b>Kopie</b> des Elements. Zum Ändern braucht man die Index-Schleife <code>a[i] = a[i] * 2;</code>.' },
{ t: 'Arrays', q: 'Was bewirkt <code>int[] b = a;</code>?', a: 'Keine Kopie! Beide Namen zeigen auf <b>dasselbe</b> Array. Kopie: <code>a.clone()</code> oder <code>Arrays.copyOf(a, a.length)</code>.' },
{ t: 'Arrays', q: 'Arrays vergleichen?', a: '<code>a == b</code> prüft nur die Referenz. Inhalte: <code>Arrays.equals(a, b)</code>.' },
{ t: 'Arrays', q: 'Elemente eines Arrays ausgeben?', a: '<code>Arrays.toString(a)</code> liefert <code>[1, 2, 3]</code>. <code>System.out.println(a)</code> gibt nur eine Referenz wie <code>[I@1b6d3586</code> aus.' },
{ t: 'Arrays', q: 'Zwei Elemente tauschen?', a: 'Mit Hilfsvariable: <code>int tmp = a[0]; a[0] = a[1]; a[1] = tmp;</code>' },
{ t: 'Arrays', q: 'Maximum finden: womit startet man?', a: 'Mit dem <b>ersten Element</b> (<code>int max = a[0];</code>), nicht mit 0 (sonst Fehler bei lauter negativen Zahlen). Dann ab Index 1 vergleichen.' },
{ t: 'Arrays', q: 'Mittelwert eines <code>int</code>-Arrays?', a: '<code>(double) summe / a.length</code>. Ohne <code>double</code> entsteht eine Ganzzahldivision: <code>(2 + 3) / 2</code> = 2.' },
{ t: 'Arrays', q: 'Array umdrehen: Wie weit läuft die Schleife?', a: 'Nur bis zur <b>Hälfte</b> (<code>i &lt; a.length / 2</code>), dabei <code>a[i]</code> mit <code>a[a.length - 1 - i]</code> tauschen. Sonst wird alles zweimal getauscht.' },
{ t: 'Arrays', q: 'Aufbau eines 2D-Arrays?', a: '<code>int[][] m = new int[3][4];</code> = 3 Zeilen, 4 Spalten. <code>m.length</code> = Zeilen, <code>m[0].length</code> = Spalten, Zugriff <code>m[zeile][spalte]</code>.' },
{ t: 'Arrays', q: 'Kann man ein Array vergrößern?', a: 'Nein, die Länge ist fest. Man erzeugt ein neues Array (<code>Arrays.copyOf(a, neueLaenge)</code>) oder verwendet eine <code>ArrayList</code>.' },
{ t: 'Arrays', q: 'Welche Ausnahmen gibt es bei Arrays?', a: '<code>ArrayIndexOutOfBoundsException</code> (falscher Index) · <code>NegativeArraySizeException</code> (<code>new int[-1]</code>) · <code>NullPointerException</code> (Array ist <code>null</code>).' },
{ t: 'Arrays', q: 'Wie wird ein Array an eine Methode übergeben?', a: 'Als Parameter <code>int[] werte</code>, Aufruf <code>summe(arr)</code>. Die Referenz wird kopiert, Elemente sind änderbar. Rückgabe ebenfalls als <code>int[]</code> möglich.' },
{ t: 'Arrays', q: 'Wie wandelt man einen String in ein Zeichen-Array um?', a: '<code>"Hallo".toCharArray()</code> ergibt ein <code>char[]</code> der Länge 5. Zurück: <code>String.valueOf(zeichen)</code>.' },
/* --- LS07: Sortieren --- */
{ t: 'Sortieren', q: 'Wie funktioniert Bubblesort?', a: 'Jeweils <b>zwei benachbarte</b> Elemente vergleichen. Ist der <b>Vorgänger größer</b> als der Nachfolger (<code>arr[i - 1] &gt; arr[i]</code>), tauschen. Einen Schritt weitergehen bis zum Arrayende. Nach jedem Durchlauf steht das größte unsortierte Element ganz rechts.' },
{ t: 'Sortieren', q: 'Welche drei Bubblesort-Varianten zeigen die Folien?', a: '<b>Einfach (klassisch):</b> immer N − 1 Durchläufe bis zum Ende. <b>Einfach optimiert:</b> Abbruch, sobald ein Durchlauf ohne Tausch war. <b>Zweifach optimiert:</b> zusätzlich läuft Durchlauf j nur bis <b>N − j</b>, weil die größten Elemente schon richtig stehen.' },
{ t: 'Sortieren', q: 'Wie funktioniert Selectionsort?', a: '„Sortieren durch Auswahl“: Die Einfügeposition <code>i</code> markiert den Anfang des unsortierten Teils. Das <b>kleinste</b> Element des Rests wird gesucht (<code>minPos</code>) und mit <code>arr[i]</code> getauscht. Dann <code>i + 1</code>. Genau ein Tausch pro Durchlauf.' },
{ t: 'Sortieren', q: 'Wie funktioniert Insertionsort?', a: '„Spielkartenprinzip“: von links nach rechts; <code>arr[i]</code> in <code>temp</code> merken, größere Elemente links davon <b>nach rechts schieben</b> (<code>j != 0 &amp;&amp; temp &lt; arr[j - 1]</code>), dann <code>arr[j] = temp</code>. Start bei <b>i = 1</b>, weil ein Element immer sortiert ist.' },
{ t: 'Sortieren', q: 'Warum braucht man beim Tauschen eine Hilfsvariable?', a: 'Sonst geht ein Wert verloren: <code>a[0] = a[1];</code> überschreibt a[0]. Richtig: <code>int temp = a[0]; a[0] = a[1]; a[1] = temp;</code>' },
{ t: 'Sortieren', q: 'Woran erkennst du nach einem Durchlauf, welches Verfahren benutzt wurde?', a: '<b>Bubblesort:</b> das größte Element steht ganz rechts. <b>Selectionsort:</b> das kleinste steht ganz links, sonst wurde nur ein Paar getauscht. <b>Insertionsort:</b> nur der Anfang (erste k + 1 Elemente) wurde umsortiert, der Rest ist unverändert.' },
{ t: 'Sortieren', q: 'Was meint die Folie mit „nicht rückwärts bubbeln“ beim Insertionsort?', a: 'Insertionsort tauscht nicht paarweise rückwärts. Beim Suchen der Einfügeposition werden die größeren Elemente <b>verschoben</b> und das gemerkte Element am Ende in die Lücke gesetzt: ein <b>Ringtausch</b>.' },
{ t: 'Sortieren', q: 'Wie viele Vergleiche brauchen die Verfahren bei N Elementen?', a: 'Klassischer Bubblesort: (N − 1)². Selectionsort: immer N · (N − 1) / 2 (z. B. 21 bei N = 7). Optimierter Bubblesort und Insertionsort: höchstens N · (N − 1) / 2, bei schon sortierten Daten viel weniger. Alle wachsen quadratisch.' },
{ t: 'Sortieren', q: 'Warum braucht eine Sortiermethode <code>void sortiere(int[] arr)</code> kein <code>return</code>?', a: 'Beim Array wird die <b>Referenz</b> kopiert. Die Methode sortiert also direkt das Array des Aufrufers.' },
/* --- LS07: Rekursion & Quicksort --- */
{ t: 'Rekursion & Quicksort', q: 'Was ist eine rekursive Funktion? Direkt und indirekt?', a: 'Eine Funktion, die <b>sich selbst aufruft</b>. <b>Direkt:</b> unmittelbar im eigenen Code. <b>Indirekt:</b> über eine andere Funktion (f1 ruft f2, f2 ruft f1).' },
{ t: 'Rekursion & Quicksort', q: 'Was passiert ohne Abbruchbedingung?', a: 'Endlos-Rekursion: jeder Aufruf belegt Speicher (lokale Variablen werden gestapelt), der Speicher läuft voll und das Programm stürzt ab. In Java: <code>StackOverflowError</code>.' },
{ t: 'Rekursion & Quicksort', q: 'In welcher Reihenfolge enden rekursive Aufrufe?', a: '<b>Last in, first out:</b> wer zuletzt entstanden ist, wird als erster beendet. Die Rückgabewerte werden wie in einer Transportkette bis zum ersten Aufruf zurückgereicht.' },
{ t: 'Rekursion & Quicksort', q: 'Wann sollte man Rekursion verwenden, wann eine Schleife?', a: 'Rekursion ist speicherintensiv und langsamer. Geht es einfach mit einer <b>Schleife</b>, nimmt man die Schleife. Rekursion lohnt sich, wenn sich das Problem in <b>zwei einfachere Teilprobleme</b> aufteilen lässt (z. B. Quicksort).' },
{ t: 'Rekursion & Quicksort', q: 'Wie läuft ein Teilungsschritt beim Quicksort ab?', a: 'pivot = letztes Element, i = linker Rand, j = vorletztes Element. i läuft nach rechts bis <code>feld[i] &gt; pivot</code>, j nach links bis <code>feld[j] &lt;= pivot</code>, dann tauschen. Ist i &gt; j, wird das Pivot mit <code>feld[i]</code> getauscht und steht an seiner endgültigen Position.' },
{ t: 'Rekursion & Quicksort', q: 'Wann ruft Quicksort sich nicht mehr auf?', a: 'Wenn eine Teilfolge <b>weniger als 2 Elemente</b> hat, ist sie sortiert (<code>links &lt; rechts</code> ist falsch). Sonst wird die linke (<code>links</code> bis <code>p - 1</code>) und die rechte Teilfolge (<code>p + 1</code> bis <code>rechts</code>) rekursiv sortiert.' },
{ t: 'Rekursion & Quicksort', q: 'Was ist die 3-Median-Strategie?', a: 'Pivot ist das mittelgroße von <code>feld[links]</code>, <code>feld[rechts]</code> und <code>feld[(links + rechts) / 2]</code>. Es wird vorher an den rechten Rand getauscht. So werden die Teilfolgen gleichmäßiger und die Aufruftiefe sinkt.' }
];
/* ======================= SUD – QUIZ (Multiple Choice) ======================= */
const mq = (t, q, ok, wrong, w) => ({ t, q, o: [ok].concat(wrong), a: 0, w });
D.mc.sud = [
/* --- Variablen & Operatoren --- */
mq('Variablen & Operatoren', 'Welchen Datentyp hat der Ausdruck <code>\'j\'</code>?', 'char', ['String', 'int', 'boolean'], 'Einfache Hochkommas stehen für ein einzelnes Zeichen (<code>char</code>). <code>"j"</code> in doppelten Anführungszeichen wäre ein <code>String</code>.'),
mq('Variablen & Operatoren', 'Welchen Datentyp hat der Ausdruck <code>"n"</code>?', 'String', ['char', 'int', 'Character'], 'Doppelte Anführungszeichen ergeben immer einen <code>String</code>, auch bei nur einem Zeichen.'),
mq('Variablen & Operatoren', 'Welche Zeile ist in Java richtig?', '<code>ergebnis = 45 * 4.5;</code>', ['<code>45 * 4.5 = ergebnis;</code>', '<code>ergebnis == 45 * 4.5;</code>', '<code>45 * 4.5 -&gt; ergebnis;</code>'], 'Links steht die Variable, die den Wert bekommt. <code>=</code> weist zu, <code>==</code> vergleicht.'),
mq('Variablen & Operatoren', 'Was steht nach <code>String s = "Hallo "; s += "Bob!";</code> in <code>s</code>?', 'Hallo Bob!', ['Hallo', 'Bob!', 'Hallo + Bob!'], '<code>+=</code> hängt bei Strings an.'),
mq('Variablen & Operatoren', 'Was passiert bei <code>int x = 3.5;</code>?', 'Compilerfehler (lossy conversion)', ['x ist 3', 'x ist 4', 'x ist 3.5'], 'Ein <code>double</code> passt nicht ohne Cast in einen <code>int</code>. Mit <code>(int) 3.5</code> wäre es erlaubt und ergäbe 3.'),
mq('Variablen & Operatoren', 'Wie vergleicht man zwei Strings auf gleichen Inhalt?', '<code>s1.equals(s2)</code>', ['<code>s1 == s2</code>', '<code>s1.isEqual(s2)</code>', '<code>s1 = s2</code>'], '<code>equals</code> vergleicht den Inhalt. <code>==</code> prüft die Referenz, <code>isEqual</code> gibt es nicht, <code>=</code> ist die Zuweisung.'),
mq('Variablen & Operatoren', 'Welche drei Dinge passieren bei der Deklaration einer Variablen?', 'Speicher reservieren, Datentyp festlegen, Namen vergeben', ['Wert zuweisen, Speicher freigeben, Typ ändern', 'Namen löschen, Wert berechnen, Typ prüfen', 'Variable ausgeben, Wert kopieren, Namen ändern'], 'Bei <code>int alter;</code> wird Speicher reserviert, der Typ <code>int</code> festgelegt und der Name <code>alter</code> vergeben.'),
tf('Variablen & Operatoren', 'Eine Variable muss einmal deklariert werden und kann danach beliebig oft verwendet werden.', true, 'Deklarieren: einmal pro Gültigkeitsbereich. Lesen und Überschreiben: beliebig oft.'),
tf('Variablen & Operatoren', 'Der Datentyp <code>int</code> kann Nachkommastellen speichern.', false, '<code>int</code> speichert nur ganze Zahlen. Für Kommazahlen nimmt man <code>double</code>.'),
mq('Variablen & Operatoren', 'Was liefert <code>sc.nextLine()</code> direkt nach <code>sc.nextInt()</code>, wenn man <code>5</code> und Enter eingegeben hat?', 'einen leeren String (Rest der Zeile)', ['die Zahl 5', 'null', 'die nächste eingegebene Zeile'], '<code>nextInt()</code> lässt den Zeilenumbruch im Puffer, <code>nextLine()</code> liest diesen leeren Rest. Abhilfe: einmal <code>nextLine()</code> dazwischen aufrufen.'),
mq('Variablen & Operatoren', 'Was passiert bei <code>Integer.parseInt("3,5")</code>?', 'NumberFormatException', ['Ergebnis 3', 'Ergebnis 3.5', 'Ergebnis 35'], 'Der Text ist keine gültige ganze Zahl. Auch Kommazahlen müssen mit <b>Punkt</b> geschrieben sein, und bei <code>int</code> sind sie gar nicht erlaubt.'),
tf('Variablen & Operatoren', 'Jede positive ungerade Zahl ergibt bei <code>% 2</code> den Rest 1.', true, 'Gerade Zahlen ergeben 0, ungerade 1. So prüft man auf gerade: <code>n % 2 == 0</code>.'),
tf('Variablen & Operatoren', '<code>"Abc".equals("abc")</code> ergibt <code>true</code>.', false, '<code>equals</code> beachtet Groß- und Kleinschreibung. <code>equalsIgnoreCase</code> würde <code>true</code> liefern.'),
mq('Variablen & Operatoren', 'Was passiert bei <code>final int MAX = 5; MAX = 6;</code>?', 'Compilerfehler: final darf nicht neu zugewiesen werden', ['MAX ist danach 6', 'MAX ist danach 11', 'Laufzeitfehler'], '<code>final</code> macht aus der Variablen eine Konstante.'),
mq('Variablen & Operatoren', 'Was bewirkt <code>\\n</code> in einem Text?', 'Zeilenumbruch', ['Tabulator', 'Leerzeichen', 'Textende'], '<code>\\t</code> ist der Tabulator, <code>\\"</code> ein Anführungszeichen im Text, <code>\\\\</code> ein Backslash.'),
/* --- Verzweigungen --- */
mq('Verzweigungen', 'Was passiert, wenn in einem <code>switch</code> das <code>break</code> fehlt?', 'Die folgenden Fälle laufen mit (Fall-through)', ['Compilerfehler', 'Nur der erste Fall läuft', 'Das Programm endet'], 'Ohne <code>break</code> geht es im nächsten <code>case</code> weiter, bis ein <code>break</code> kommt oder der switch endet.'),
mq('Verzweigungen', 'Welche Typen sind in <code>switch (…)</code> erlaubt?', '<code>int</code>, <code>char</code>, <code>String</code>', ['<code>long</code>, <code>double</code>, <code>boolean</code>', '<code>float</code> und <code>double</code>', 'nur <code>int</code>'], 'Erlaubt: <code>byte, short, char, int, String, enum</code>. Nicht erlaubt: <code>long, float, double, boolean</code>.'),
mq('Verzweigungen', 'Was passiert bei <code>int x = 3; if (x = 5) { … }</code>?', 'Compilerfehler (int ist kein boolean)', ['Bedingung ist wahr', 'Bedingung ist falsch', 'x wird verglichen'], 'Ein einzelnes <code>=</code> weist zu und liefert hier einen <code>int</code>. Eine Bedingung braucht <code>boolean</code>, also <code>x == 5</code>.'),
mq('Verzweigungen', 'Was ergibt <code>a != 0 &amp;&amp; 10 / a &gt; 1</code> bei <code>a = 0</code>?', '<code>false</code>, ohne Fehler', ['ArithmeticException', '<code>true</code>', 'Compilerfehler'], 'Kurzschluss: Die linke Seite ist schon falsch, die rechte (Division durch 0) wird gar nicht ausgewertet.'),
mq('Verzweigungen', 'Ein Wert soll auf 10 verschiedene Fälle geprüft werden (ohne switch). Wie sieht die Kette aus?', '1 × if, 8 × else if, 1 × else', ['10 × if und 10 × else', '9 × if und 1 × switch', '1 × if und 9 × else'], 'Eine Kette: erster Fall mit <code>if</code>, die mittleren mit <code>else if</code>, der Rest mit <code>else</code>.'),
mq('Verzweigungen', 'Darf man <code>default</code> im switch weglassen?', 'Ja, nicht aufgeführte Werte bewirken dann nichts', ['Nein, Compilerfehler', 'Ja, aber dann stürzt das Programm bei anderen Werten ab', 'Nein, es wird automatisch ergänzt'], '<code>default</code> ist optional. Man sollte sich der Folge bewusst sein.'),
mq('Verzweigungen', 'Wann ist <code>switch</code> ungeeignet?', 'bei Bereichen wie <code>bmi &lt; 25</code>', ['bei einer Menüauswahl 1 bis 4', 'bei einer Wochentagsnummer', 'bei einem <code>char</code>-Wert'], '<code>case</code> vergleicht nur mit festen Werten, nicht mit Bereichen.'),
tf('Verzweigungen', 'Mit <code>==</code> vergleicht man bei Strings zuverlässig den Inhalt.', false, '<code>==</code> prüft, ob es dasselbe Objekt ist. Für den Inhalt <code>equals</code> verwenden.'),
mq('Verzweigungen', 'Was macht der Operator <code>!</code>?', 'Er kehrt einen Wahrheitswert um', ['Er vergleicht auf Ungleichheit', 'Er multipliziert', 'Er beendet das Programm'], '<code>!true</code> ist <code>false</code>. Ungleichheit prüft man mit <code>!=</code>.'),
mq('Verzweigungen', `Was gibt das Programm aus?${J(`int x = 3;\nif (x == 5);\n{\n    System.out.println("ja");\n}`, 'main')}`, 'ja', ['nichts', 'Compilerfehler', 'nein'], 'Der Strichpunkt direkt hinter der Bedingung ist ein leerer Rumpf. Der folgende Block ist ein ganz normaler Block und läuft immer.'),
mq('Verzweigungen', 'Warum verschachtelt man Verzweigungen häufig, statt viele nacheinander zu schreiben?', 'Es werden weniger Bedingungen geprüft (früher Abbruch)', ['Es läuft immer schneller um den Faktor 10', 'Der Compiler verlangt es', 'Es spart Variablen'], 'Ist die äußere Bedingung falsch, werden die inneren nicht mehr geprüft. Das spart Prüfungen und ist übersichtlicher.'),
/* --- Schleifen --- */
mq('Schleifen', 'Was unterscheidet eine fußgesteuerte von einer kopfgesteuerten Schleife?', 'Der Rumpf läuft mindestens einmal (Bedingung am Ende)', ['Sie läuft immer endlos', 'Sie hat keinen Zähler', 'Die Bedingung wird nie geprüft'], 'Fußgesteuert (<code>do-while</code>) prüft nach dem Durchlauf. Kopfgesteuerte Schleifen können 0-mal laufen.'),
mq('Schleifen', 'Ist die <code>for</code>-Schleife kopf- oder fußgesteuert?', 'kopfgesteuert', ['fußgesteuert', 'beides', 'keins von beiden'], 'Die Bedingung wird vor jedem Durchlauf geprüft. Das Hochzählen am Ende macht sie nicht zur fußgesteuerten Schleife.'),
mq('Schleifen', `Was passiert in der letzten Zeile?${J(`for (int i = 0; i < 3; i++) {\n}\nSystem.out.println(i);`, 'skip')}`, 'Compilerfehler: i ist hier unbekannt', ['Ausgabe 3', 'Ausgabe 0', 'Ausgabe null'], 'Eine im <code>for</code>-Kopf deklarierte Variable gilt nur in der Schleife.'),
mq('Schleifen', 'Was bewirken <code>break</code> und <code>continue</code>?', '<code>break</code> beendet die Schleife, <code>continue</code> springt zum nächsten Durchlauf', ['<code>break</code> pausiert, <code>continue</code> beendet', 'beide beenden das Programm', '<code>break</code> startet neu, <code>continue</code> beendet'], '<code>break</code> verlässt die Schleife sofort. <code>continue</code> überspringt den Rest des aktuellen Durchlaufs.'),
mq('Schleifen', `Was ist hier das Problem?${J(`int i = 0;\nwhile (i < 3) {\n    System.out.println(i);\n}`, 'main')}`, 'Endlosschleife: i wird nie erhöht', ['Compilerfehler', 'Die Schleife läuft nie', 'Sie gibt 0, 1, 2 aus'], 'Die Bedingung <code>i &lt; 3</code> bleibt immer wahr, weil im Rumpf kein <code>i++</code> steht.'),
mq('Schleifen', `Wie oft läuft der Rumpf?${J(`for (int i = 0; i < 3; i++);\n{\n    System.out.println("x");\n}`, 'main')}`, 'Der Block läuft einmal (Schleife hat leeren Rumpf)', ['3-mal', 'gar nicht', 'Compilerfehler'], 'Der Strichpunkt hinter dem Kopf ist der (leere) Schleifenrumpf. Der Block danach ist unabhängig und läuft einmal.'),
mq('Schleifen', 'Welche zwei Anweisungen bilden im Rumpf die Quersumme?', '<code>sum += n % 10; n /= 10;</code>', ['<code>sum += n / 10; n %= 10;</code>', '<code>sum = n % 10; n = n * 10;</code>', '<code>sum++; n--;</code>'], 'Die Einerstelle (<code>% 10</code>) wird addiert, dann wird sie mit <code>/ 10</code> abgeschnitten.'),
mq('Schleifen', 'Wie heißt der Überbegriff für Verzweigungen und Schleifen?', 'Kontrollstrukturen', ['Datenstrukturen', 'Operatoren', 'Methoden'], 'Kontrollstrukturen steuern den Ablauf des Programms.'),
tf('Schleifen', 'Für den Primzahltest genügt es, Teiler bis zur Wurzel der Zahl zu prüfen.', true, 'Jeder Teiler größer als √n hat einen Partner kleiner als √n.'),
tf('Schleifen', 'Die Zahl 1 ist eine Primzahl.', false, '1 ist keine Primzahl. Ein Programm, dessen Schleife bei 1 gar nicht läuft, meldet sie fälschlich als Primzahl, deshalb braucht man einen Sonderfall.'),
mq('Schleifen', 'Was gehört zur Schleife, wenn man die geschweiften Klammern weglässt?', 'nur die erste Anweisung danach', ['alle folgenden Anweisungen', 'keine', 'die ganze Methode'], 'Ohne <code>{ }</code> endet der Rumpf nach der ersten Anweisung.'),
mq('Schleifen', 'Was passiert bei <code>sc.nextInt()</code>, wenn der Benutzer <code>abc</code> eingibt?', 'InputMismatchException', ['NumberFormatException', 'der Wert 0', 'der Wert −1'], 'Der Scanner kann den Text nicht als <code>int</code> lesen. Mit <code>hasNextInt()</code> kann man vorher prüfen. <code>NumberFormatException</code> gäbe es bei <code>Integer.parseInt("abc")</code>.'),
/* --- Testen --- */
mq('Testen', 'Was ist ein Black-Box-Test?', 'Verhalten über Ein- und Ausgabe prüfen, ohne den Quelltext zu betrachten', ['Jede Zeile des Quelltexts einzeln lesen', 'Nur den Compiler laufen lassen', 'Das Programm ohne Eingabe starten'], 'Man vergleicht erwartete und tatsächliche Ausgabe. Wie das Programm innen arbeitet, spielt keine Rolle.'),
tf('Testen', 'Der erwartete Wert eines Testfalls wird aus der Spezifikation berechnet, nicht aus dem Programm abgeschrieben.', true, 'Sonst bestätigt der Test nur den Fehler des Programms.'),
mq('Testen', 'Was unterscheidet White-Box von Black-Box?', 'Bei White-Box ist der Quelltext bekannt und wird gezielt geprüft', ['White-Box testet nur die Oberfläche', 'White-Box braucht keine Testdaten', 'Es gibt keinen Unterschied'], 'Black-Box: nur Ein- und Ausgabe. White-Box: Zweige und Pfade im Code.'),
tf('Testen', 'Zu einem guten Test gehören auch ungültige Eingaben wie Kategorie „x“ oder eine negative Menge.', true, 'Das Programm soll nachfragen oder die Eingabe ablehnen und nicht abstürzen.'),
/* --- Methoden --- */
mq('Methoden', 'Wofür sind Methoden gut?', 'Wiederholungen vermeiden und Code strukturieren', ['Der Code läuft dadurch immer schneller', 'Variablen werden automatisch global', 'Der Compiler verlangt eine pro Programm'], 'Eine Methode schreibt man einmal und ruft sie beliebig oft auf (DRY, Wartbarkeit, Übersicht).'),
mq('Methoden', 'Was ist der Unterschied zwischen Parameter und Argument?', 'Parameter stehen in der Definition, Argumente sind die Werte beim Aufruf', ['Beides ist dasselbe', 'Parameter sind Werte, Argumente sind Variablen', 'Argumente stehen nur in <code>main</code>'], 'Bei <code>add(1, 2)</code> sind 1 und 2 Argumente. In <code>int add(int a, int b)</code> sind <code>a</code> und <code>b</code> Parameter.'),
mq('Methoden', 'Welcher Rückgabetyp passt zu „Methode prüft, ob ein Text mit einem Großbuchstaben beginnt“?', '<code>boolean</code>', ['<code>String</code>', '<code>void</code>', '<code>char</code>'], 'Ja/Nein-Ergebnisse sind <code>boolean</code>.'),
mq('Methoden', 'Welche Signatur passt zu <code>char buchstabe = antwortEinlesen("Ja oder Nein: ");</code>?', '<code>static char antwortEinlesen(String text)</code>', ['<code>static String antwortEinlesen(char text)</code>', '<code>static void antwortEinlesen(String text)</code>', '<code>static char antwortEinlesen(char text)</code>'], 'Das Ergebnis wird einer <code>char</code>-Variablen zugewiesen (Rückgabetyp <code>char</code>), das Argument ist ein Text (Parameter <code>String</code>).'),
mq('Methoden', 'Woran erkennt der Compiler überladene Methoden?', 'an Anzahl, Typen und Reihenfolge der Parameter', ['am Rückgabetyp', 'an der Klasse', 'an den Parameternamen'], 'Rückgabetyp und Parameternamen zählen nicht.'),
tf('Methoden', 'Zwei Methoden, die sich nur im Rückgabetyp unterscheiden, sind gültige Überladungen.', false, 'Das ist ein Compilerfehler (<i>method is already defined</i>), denn der Aufruf wäre nicht eindeutig.'),
mq('Methoden', 'Was passiert, wenn eine Methode eine in <code>main</code> deklarierte Variable benutzt?', 'Compilerfehler: falscher Gültigkeitsbereich (Scope)', ['Es funktioniert, Variablen sind überall bekannt', 'Der Wert wird automatisch kopiert', 'Laufzeitfehler'], 'Lokale Variablen gelten nur in ihrem Block. Man übergibt sie als Parameter.'),
mq('Methoden', 'Wie sollte ein Methodenname beginnen?', 'mit einem Kleinbuchstaben (camelCase)', ['mit einem Großbuchstaben', 'mit einer Ziffer', 'mit einem Unterstrich und Großbuchstaben'], 'Methoden und Variablen schreibt man in camelCase, Klassen beginnen groß.'),
mq('Methoden', 'Was bedeutet der Rückgabetyp <code>void</code>?', 'Die Methode liefert kein Ergebnis zurück', ['Die Methode liefert 0', 'Die Methode hat keine Parameter', 'Die Methode darf nicht aufgerufen werden'], 'Dann ist die Methode nur für ihre Wirkung da (z. B. Ausgabe).'),
mq('Methoden', 'Was ist der Fehler?<pre class="code bad" data-w="skip"><code>static int f(int x) {\n    if (x &gt; 0) {\n        return 1;\n    }\n}</code></pre>', 'missing return statement: für x &lt;= 0 fehlt ein return', ['Der Rückgabetyp muss void sein', 'Es fehlt ein Semikolon nach der Klammer', 'x darf nicht verglichen werden'], 'Jeder mögliche Weg durch die Methode muss ein <code>return</code> erreichen.'),
mq('Methoden', 'Wozu braucht eine rekursive Methode einen Basisfall?', 'Sonst ruft sie sich endlos auf (StackOverflowError)', ['Damit sie schneller läuft', 'Damit sie einen Rückgabewert hat', 'Er wird vom Compiler verlangt'], 'Der Basisfall beendet die Rekursion.'),
mq('Methoden', 'Warum soll eine Methode nur eine Aufgabe haben?', 'Übersicht, Wartbarkeit und Wiederverwendbarkeit (Clean Code)', ['Sonst kompiliert sie nicht', 'Sonst läuft sie langsamer', 'Sonst darf sie keinen Namen haben'], 'Kleine Methoden mit einer Aufgabe sind leichter zu lesen, zu testen und wiederzuverwenden.'),
mq('Methoden', 'Was passiert bei <code>f(1)</code>, wenn nur <code>static void f(int a, int b)</code> existiert?', 'Compilerfehler: falsche Anzahl der Argumente', ['b ist automatisch 0', 'Laufzeitfehler', 'Die Methode läuft mit b = null'], 'Anzahl und Typen der Argumente müssen zu einer Signatur passen.'),
/* --- Arrays --- */
mq('Arrays', 'Welche Werte stehen nach <code>int[] a = new int[3];</code> im Array?', '0, 0, 0', ['null, null, null', 'leer', 'zufällige Werte'], 'Zahlen-Arrays werden mit 0 gefüllt, <code>boolean</code> mit false, Referenztypen mit <code>null</code>.'),
mq('Arrays', 'Wie bekommt man die Länge eines Arrays <code>a</code>?', '<code>a.length</code>', ['<code>a.length()</code>', '<code>a.size()</code>', '<code>len(a)</code>'], 'Bei Arrays ist <code>length</code> ein Attribut ohne Klammern. Bei Strings ist <code>length()</code> eine Methode.'),
tf('Arrays', 'Bei Arrays schreibt man <code>length</code> ohne Klammern, bei Strings <code>length()</code> mit Klammern.', true, '<code>a.length</code> für Arrays, <code>s.length()</code> für Strings.'),
mq('Arrays', 'Was prüft <code>a == b</code> bei zwei Arrays?', 'ob beide dasselbe Array (dieselbe Referenz) sind', ['ob alle Elemente gleich sind', 'ob die Längen gleich sind', 'ob beide sortiert sind'], 'Für den Inhalt nimmt man <code>Arrays.equals(a, b)</code>.'),
mq('Arrays', 'Welcher Wert steht nach <code>new String[2]</code> in den Elementen?', 'null', ['""', '0', 'false'], 'Referenztypen sind ohne Zuweisung <code>null</code>.'),
mq('Arrays', 'Kann man die Größe eines Arrays nachträglich ändern?', 'Nein, man erzeugt ein neues Array oder nimmt eine ArrayList', ['Ja, mit <code>a.length = 10;</code>', 'Ja, mit <code>a.add()</code>', 'Ja, mit <code>a.resize(10)</code>'], 'Die Länge ist fest. <code>Arrays.copyOf(a, neueLaenge)</code> erzeugt ein neues Array.'),
mq('Arrays', 'Was gibt <code>System.out.println(a)</code> bei <code>int[] a = {1, 2}</code> aus?', 'eine Referenz wie <code>[I@1b6d3586</code>', ['<code>[1, 2]</code>', '<code>1 2</code>', 'Compilerfehler'], 'Für die Elemente nimmt man <code>Arrays.toString(a)</code>.'),
mq('Arrays', 'Welche Anweisungen vertauschen <code>a[0]</code> und <code>a[1]</code> richtig?', '<code>int t = a[0]; a[0] = a[1]; a[1] = t;</code>', ['<code>a[0] = a[1]; a[1] = a[0];</code>', '<code>a[0] = a[0] + a[1];</code>', '<code>int t = a[0]; a[1] = t;</code>'], 'Ohne Hilfsvariable geht der erste Wert verloren: Nach <code>a[0] = a[1];</code> steht in beiden dasselbe.'),
mq('Arrays', 'Womit startet man die Suche nach dem Maximum in <code>int[] a</code>?', '<code>int max = a[0];</code>', ['<code>int max = 0;</code>', '<code>int max = a.length;</code>', '<code>int max = -1;</code>'], 'Mit dem ersten Element funktioniert es auch, wenn alle Werte negativ sind.'),
mq('Arrays', 'Welche Schleifenbedingung durchläuft ein Array <code>a</code> richtig?', '<code>i &lt; a.length</code>', ['<code>i &lt;= a.length</code>', '<code>i &lt; a.length - 2</code>', '<code>i &lt;= a.length - 2</code>'], 'Gültig sind die Indizes 0 bis <code>length − 1</code>. <code>&lt;=</code> endet in einer <code>ArrayIndexOutOfBoundsException</code>.'),
mq('Arrays', 'Was passiert bei <code>int[] a; a[0] = 1;</code>?', 'Compilerfehler: Variable ist nicht initialisiert', ['a[0] wird auf 1 gesetzt', 'ArrayIndexOutOfBoundsException', 'Das Array hat automatisch Länge 1'], 'Die Variable zeigt noch auf kein Array. Erst <code>a = new int[…]</code> erzeugt eines.'),
mq('Arrays', 'Welche Zeile ist als Array-Erzeugung gültig?', '<code>int[] a = {1, 2, 3};</code>', ['<code>int[] a = new int[3]{1, 2, 3};</code>', '<code>int a[] = new int[];</code>', '<code>int[3] a;</code>'], 'Entweder die Größe angeben (<code>new int[3]</code>) oder die Werte (<code>{1, 2, 3}</code>), nicht beides.'),
/* --- LS07: Sortieren --- */
mq('Sortieren', 'Was gilt nach dem <b>ersten Durchlauf</b> von Bubblesort (aufsteigend)?', 'Das größte Element steht ganz rechts.', ['Das kleinste Element steht ganz links.', 'Das Array ist zur Hälfte sortiert.', 'Die ersten beiden Elemente sind sortiert.'], 'Das größte Element wird bei jedem Vergleich weitergetauscht und „blubbert“ ans Ende.'),
mq('Sortieren', 'Welches Verfahren sucht in jedem Durchlauf das <b>Minimum</b> des unsortierten Teils und tauscht es nach vorne?', 'Selectionsort', ['Bubblesort', 'Insertionsort', 'Quicksort'], 'Selectionsort = Sortieren durch Auswahl (des Minimums), mit <code>minPos</code>.'),
mq('Sortieren', 'Mit welchem Index beginnt der erste Durchlauf beim Insertionsort?', '<code>i = 1</code>', ['<code>i = 0</code>', '<code>i = arr.length - 1</code>', '<code>i = 2</code>'], 'Ein einzelnes Element (Index 0) ist immer sortiert, deshalb wird ab Index 1 eingefügt.'),
mq('Sortieren', '<code>int[] a = {43, 2, 47, 17, 4, 8, 15};</code> Wie sieht das Array nach dem <b>ersten</b> Bubblesort-Durchlauf aus?', '<code>{2, 43, 17, 4, 8, 15, 47}</code>', ['<code>{2, 43, 47, 17, 4, 8, 15}</code>', '<code>{2, 4, 47, 17, 43, 8, 15}</code>', '<code>{2, 4, 8, 15, 17, 43, 47}</code>'], 'Die 43 wird nach dem Tausch mit 2 von der 47 „überholt“, die 47 wandert bis ans Ende. <code>{2, 43, 47, …}</code> wäre Selection- oder Insertionsort, <code>{2, 4, 47, 17, 43, …}</code> wären zwei Durchläufe Selectionsort.'),
mq('Sortieren', '<code>int[] a = {43, 2, 47, 17, 4, 8, 15};</code> Wie sieht das Array nach dem <b>ersten</b> Selectionsort-Durchlauf aus?', '<code>{2, 43, 47, 17, 4, 8, 15}</code>', ['<code>{2, 43, 17, 4, 8, 15, 47}</code>', '<code>{2, 4, 47, 17, 43, 8, 15}</code>', '<code>{43, 2, 47, 17, 4, 8, 15}</code>'], 'Das Minimum 2 steht an Index 1 und wird mit Index 0 (43) getauscht. Hier zufällig dasselbe Ergebnis wie beim ersten Insertionsort-Durchlauf.'),
mq('Sortieren', 'Was ist hier falsch?<pre class="code bad" data-w="skip"><code>for (int i = 1; i &lt;= arr.length; i++) {\n    if (arr[i - 1] &gt; arr[i]) { … }\n}</code></pre>', 'Bei <code>i = arr.length</code> gibt es eine <code>ArrayIndexOutOfBoundsException</code>.', ['Nichts, das ist korrekt.', 'Der Vergleich muss <code>&lt;</code> heißen.', 'Die Schleife muss bei <code>i = 0</code> beginnen, weil sonst Index 0 fehlt.'], 'Gültig ist <code>i &lt; arr.length</code> (bzw. <code>i &lt;= arr.length - j</code>). <code>arr[arr.length]</code> gibt es nicht. Index 0 wird über <code>arr[i - 1]</code> trotzdem verglichen.'),
mq('Sortieren', 'Was macht der <b>zweifach optimierte</b> Bubblesort zusätzlich zum einfach optimierten?', 'Durchlauf j vergleicht nur bis N − j.', ['Er sortiert von beiden Seiten gleichzeitig.', 'Er sucht in jedem Durchlauf das Minimum.', 'Er macht immer genau N − 1 Durchläufe.'], 'Nach j − 1 Durchläufen stehen die j − 1 größten Elemente schon richtig, die muss man nicht mehr vergleichen. Der einfach optimierte bricht nur ab, wenn nicht getauscht wurde.'),
mq('Sortieren', 'Wie viele Vergleiche macht Selectionsort bei 7 Elementen?', '21', ['49', '36', '7'], '6 + 5 + 4 + 3 + 2 + 1 = 21 = 7 · 6 / 2, unabhängig von den Werten. 36 wären es beim klassischen Bubblesort (6 · 6).'),
/* --- LS07: Rekursion & Quicksort --- */
mq('Rekursion & Quicksort', 'Was liefert <code>qsum(4567)</code> mit <code>qsum(zahl) = zahl &lt; 10 ? zahl : zahl % 10 + qsum(zahl / 10)</code>?', '22', ['4567', '7', '15'], '7 + 6 + 5 + 4 = 22. 15 ist das Zwischenergebnis von qsum(456).'),
mq('Rekursion & Quicksort', 'Welcher Fehler entsteht in Java bei einer Rekursion ohne Abbruchbedingung?', '<code>StackOverflowError</code>', ['<code>ArrayIndexOutOfBoundsException</code>', 'Eine Endlosschleife ohne Fehler', 'Ein Compilerfehler'], 'Jeder Aufruf belegt Speicher auf dem Stapel (Stack), bis er voll ist.'),
mq('Rekursion & Quicksort', 'Welches Element wählt der Quicksort auf euren Folien als Pivot?', 'das letzte Element der Teilfolge', ['das erste Element', 'immer das kleinste Element', 'den Durchschnitt aller Werte'], '<code>pivot = feld[rechts]</code>. Mit der 3-Median-Strategie wird vorher der Median aus links, Mitte und rechts an diese Stelle getauscht.'),
mq('Rekursion & Quicksort', 'Wo steht das Pivotelement nach einem Teilungsschritt?', 'an seiner endgültigen Position: links nur kleinere, rechts nur größere Elemente', ['immer am Anfang des Arrays', 'immer in der Mitte des Arrays', 'weiterhin am rechten Rand'], 'Danach werden nur noch die beiden Teilfolgen links und rechts davon rekursiv sortiert.'),
mq('Rekursion & Quicksort', 'Wann ist eine rekursive Lösung laut Folie sinnvoll?', 'wenn sich das Problem in zwei einfachere Teilprobleme aufteilen lässt', ['immer, weil sie schneller ist als eine Schleife', 'nur bei Strings', 'wenn wenig Speicher zur Verfügung steht'], 'Rekursion ist speicherintensiv und langsamer. Gibt es eine einfache Schleifenlösung, nimmt man die Schleife.'),
mq('Rekursion & Quicksort', 'Was gibt <code>zaehle(3)</code> aus?<pre class="code" data-w="skip"><code>static void zaehle(int n) {\n    if (n &gt; 0) {\n        zaehle(n - 1);\n        System.out.print(n + " ");\n    }\n}</code></pre>', '1 2 3', ['3 2 1', '3', '0 1 2 3'], 'Die Ausgabe steht <b>nach</b> dem Aufruf, sie passiert auf dem Rückweg: zuerst endet zaehle(1), dann zaehle(2), dann zaehle(3).')
];
/* ======================= SUD – FREITEXTAUFGABEN (Selbstbewertung) ======================= */
D.self.sud = [
{ t: 'Variablen & Operatoren', pts: 3, q: 'Deklariere passende Variablen (mit Initialisierung) für: das Alter einer Person, den Preis eines Artikels, den Anfangsbuchstaben eines Namens und einen Ja/Nein-Wert „ist schulpflichtig“. Erhöhe danach das Alter um 1 und hänge an einen Namen <code>"Max"</code> ein Leerzeichen und <code>"Muster"</code> an.',
  m: `${J(`int alter = 17;\ndouble preis = 2.99;\nchar anfangsbuchstabe = 'M';\nboolean istSchulpflichtig = true;\n\nalter = alter + 1;            // oder alter++;\n\nString name = "Max";\nname = name + " Muster";      // oder name += " Muster";`)}<i>1 P. richtige Typen (int, double, char, boolean), 1 P. Literale richtig (einfache Hochkommas bei char, Punkt bei double), 1 P. Erhöhen und Anhängen.</i>` },
{ t: 'Verzweigungen', pts: 3, q: 'Schreibe ein <code>switch</code>, das zu einer Zahl <code>tag</code> (1 bis 7) „Wochenende“ für 6 und 7 ausgibt, „Werktag“ für 1 bis 5 und „ungültig“ sonst. Nutze möglichst wenig Code.',
  m: `${J(`switch (tag) {\n    case 1:\n    case 2:\n    case 3:\n    case 4:\n    case 5:\n        System.out.println("Werktag");\n        break;\n    case 6:\n    case 7:\n        System.out.println("Wochenende");\n        break;\n    default:\n        System.out.println("ungültig");\n}`)}Mehrere <code>case</code> ohne <code>break</code> teilen sich den Code (gewollter Fall-through). <i>1 P. Struktur mit <code>default</code>, 1 P. <code>break</code> richtig gesetzt, 1 P. Zusammenfassen der Fälle.</i>` },
{ t: 'Schleifen', pts: 3, q: 'Erkläre den Unterschied zwischen <code>while</code> und <code>do-while</code> und gib ein Beispiel, bei dem sich die Ausgabe unterscheidet.',
  m: `<code>while</code> ist <b>kopfgesteuert</b>: Die Bedingung wird vor dem Durchlauf geprüft, der Rumpf kann nie laufen. <code>do-while</code> ist <b>fußgesteuert</b>: Die Bedingung wird nach dem Durchlauf geprüft, der Rumpf läuft <b>mindestens einmal</b>.${J(`int i = 10;\nwhile (i < 5) { i++; }       // Rumpf läuft nie, i bleibt 10\n\nint k = 10;\ndo { k++; } while (k < 5);  // Rumpf läuft einmal, k ist 11`)}<i>1 P. kopf/fuß richtig zugeordnet, 1 P. „mindestens einmal“ bzw. „kann nie laufen“, 1 P. passendes Beispiel.</i>` },
{ t: 'Methoden', pts: 4, q: 'Schreibe eine Methode <code>istGerade</code>, die für eine ganze Zahl prüft, ob sie gerade ist, und zeige einen Aufruf in <code>main</code>.',
  m: `${J(`public static boolean istGerade(int zahl) {\n    return zahl % 2 == 0;\n}\n\npublic static void main(String[] args) {\n    boolean ergebnis = istGerade(8);          // true\n    System.out.println(istGerade(7));         // false\n}`, 'class')}<i>1 P. Rückgabetyp <code>boolean</code>, 1 P. Parameter <code>int</code>, 1 P. <code>return</code> mit richtiger Bedingung, 1 P. Aufruf mit Argument.</i>` },
{ t: 'Methoden', pts: 4, q: 'Schreibe eine Methode <code>maximum(int a, int b)</code> und überlade sie so, dass sie auch drei Zahlen verarbeiten kann. Warum ist das eine Überladung?',
  m: `${J(`public static int maximum(int a, int b) {\n    if (a > b) {\n        return a;\n    }\n    return b;\n}\n\npublic static int maximum(int a, int b, int c) {\n    return maximum(maximum(a, b), c);\n}`, 'class')}Beide Methoden heißen gleich, haben aber eine <b>unterschiedliche Parameterliste</b> (zwei bzw. drei <code>int</code>), das ist eine Überladung. Der Rückgabetyp spielt dafür keine Rolle. <i>1 P. erste Methode, 1 P. zweite Methode, 1 P. gleicher Name mit anderer Parameteranzahl, 1 P. Begründung.</i>` },
{ t: 'Methoden', pts: 3, q: 'Erkläre <b>call-by-value</b> und zeige an einem kurzen Beispiel, warum sich <code>n</code> in <code>main</code> nicht ändert.',
  m: `Beim Aufruf wird der <b>Wert</b> des Arguments in den Parameter <b>kopiert</b>. Die Methode arbeitet mit der Kopie, die Variable des Aufrufers bleibt unverändert.${J(`static void erhoehe(int x) {\n    x = x + 5;                 // ändert nur die Kopie\n}\n\npublic static void main(String[] args) {\n    int n = 7;\n    erhoehe(n);\n    System.out.println(n);     // 7\n}`, 'class')}Bei Arrays wird die Referenz kopiert, deshalb sind Änderungen an den <b>Elementen</b> auch außerhalb sichtbar. <i>1 P. Erklärung (Wert wird kopiert), 1 P. Beispiel mit Ausgabe 7, 1 P. Hinweis auf Arrays/Referenz.</i>` },
{ t: 'Arrays', pts: 4, q: 'Schreibe eine Methode <code>summe</code>, die alle Elemente eines <code>int</code>-Arrays addiert und zurückgibt.',
  m: `${J(`public static int summe(int[] werte) {\n    int s = 0;\n    for (int i = 0; i < werte.length; i++) {\n        s += werte[i];\n    }\n    return s;\n}`, 'class')}Auch mit for-each möglich: <code>for (int w : werte) { s += w; }</code>. <i>1 P. Signatur (<code>int summe(int[])</code>), 1 P. Startwert 0, 1 P. Schleife <code>&lt; werte.length</code>, 1 P. Rückgabe.</i>` },
{ t: 'Arrays', pts: 4, q: 'Schreibe eine Methode, die den <b>Mittelwert</b> eines <code>int</code>-Arrays als <code>double</code> berechnet. Worauf muss man achten?',
  m: `${J(`public static double mittelwert(int[] werte) {\n    int summe = 0;\n    for (int w : werte) {\n        summe += w;\n    }\n    return (double) summe / werte.length;\n}`, 'class')}Achtung: <code>summe / werte.length</code> wären zwei <code>int</code> und damit eine <b>Ganzzahldivision</b> (2 statt 2.5). Ein Operand muss <code>double</code> sein (Cast). <i>1 P. Summe, 1 P. Rückgabetyp <code>double</code>, 1 P. Cast oder anderer double-Operand, 1 P. Begründung.</i>` },
{ t: 'Arrays', pts: 4, q: 'Schreibe eine Methode, die den <b>Index des größten Elements</b> eines <code>int</code>-Arrays liefert.',
  m: `${J(`public static int indexDesMaximums(int[] a) {\n    int best = 0;                  // Index des bisher größten Elements\n    for (int i = 1; i < a.length; i++) {\n        if (a[i] > a[best]) {\n            best = i;\n        }\n    }\n    return best;\n}`, 'class')}Startwert ist das <b>erste Element</b> (Index 0), verglichen wird ab Index 1. <i>1 P. Startwert Index 0, 1 P. Schleife ab 1 bis <code>&lt; a.length</code>, 1 P. Vergleich <code>a[i] &gt; a[best]</code>, 1 P. Index (nicht den Wert) speichern und zurückgeben.</i>` },
{ t: 'Arrays', pts: 3, q: 'Drehe die Reihenfolge der Elemente eines <code>int</code>-Arrays <code>a</code> <b>in dem Array selbst</b> um (ohne zweites Array). Warum läuft die Schleife nur bis zur Hälfte?',
  m: `${J(`for (int i = 0; i < a.length / 2; i++) {\n    int tmp = a[i];\n    a[i] = a[a.length - 1 - i];\n    a[a.length - 1 - i] = tmp;\n}`)}Es werden Paare getauscht (erstes mit letztem, zweites mit vorletztem …). Liefe die Schleife bis zum Ende, würde jedes Paar zweimal getauscht und alles wäre wieder wie vorher. <i>1 P. Tausch mit Hilfsvariable, 1 P. richtiger Gegenindex <code>a.length - 1 - i</code>, 1 P. Begründung der halben Länge.</i>` },
{ t: 'Arrays', pts: 3, q: 'Was ist eine <code>ArrayIndexOutOfBoundsException</code>? Nenne ein Beispiel und wie man sie vermeidet.',
  m: `Sie tritt <b>zur Laufzeit</b> auf, wenn man auf einen Index zugreift, den es nicht gibt (kleiner 0 oder größer gleich <code>length</code>). Beispiel: ${J(`int[] a = new int[5];\na[5] = 1;      // Index 5 gibt es nicht, höchster Index ist 4\n\nfor (int i = 0; i <= a.length; i++) { }   // <= läuft einmal zu weit`, 'main')}Vermeiden: Schleifen mit <code>i &lt; a.length</code>, Index vor dem Zugriff prüfen. <i>1 P. Erklärung, 1 P. Beispiel, 1 P. Vermeidung.</i>` },
{ t: 'Methoden', pts: 4, q: 'Finde die drei Fehler und schreibe die korrigierte Methode.<pre class="code bad" data-w="skip"><code>static int quadrat(int x) {\n    int ergebnis = x * x;\n}\n\nstatic void pruefe(string text) {\n    if (text == "ja") {\n        System.out.println("ok");\n    }\n}</code></pre>',
  m: `<b>1.</b> <code>quadrat</code> hat kein <code>return</code> (<i>missing return statement</i>). <b>2.</b> <code>string</code> muss <code>String</code> heißen. <b>3.</b> Strings vergleicht man mit <code>equals</code>, nicht mit <code>==</code>.${J(`static int quadrat(int x) {\n    int ergebnis = x * x;\n    return ergebnis;\n}\n\nstatic void pruefe(String text) {\n    if (text.equals("ja")) {\n        System.out.println("ok");\n    }\n}`, 'class')}<i>Je 1 P. pro gefundenem Fehler, 1 P. für die korrigierte, vollständige Fassung.</i>` },
{ t: 'Sortieren', pts: 5, q: 'Schreibe eine Methode <code>bubbleSort(int[] arr)</code>, die ein Array aufsteigend sortiert, und zwar in der <b>zweifach optimierten</b> Variante. Erkläre die beiden Optimierungen in je einem Satz.',
  m: `${J(`static void bubbleSort(int[] arr) {\n    boolean getauscht = true;\n    for (int j = 1; j < arr.length && getauscht; j++) {\n        getauscht = false;\n        for (int i = 1; i <= arr.length - j; i++) {\n            if (arr[i - 1] > arr[i]) {\n                int temp = arr[i - 1];\n                arr[i - 1] = arr[i];\n                arr[i] = temp;\n                getauscht = true;\n            }\n        }\n    }\n}`, 'class')}<b>Optimierung 1:</b> Wird in einem Durchlauf nicht mehr getauscht, ist das Array sortiert und man bricht ab (<code>getauscht</code>). <b>Optimierung 2:</b> Nach j − 1 Durchläufen stehen die j − 1 größten Elemente schon am Ende, deshalb vergleicht Durchlauf j nur bis N − j. <i>1 P. Vergleich benachbarter Elemente, 1 P. Tausch mit temp, 1 P. Grenze <code>arr.length - j</code> ohne Indexfehler, 1 P. Abbruch über <code>getauscht</code>, 1 P. Erklärung.</i>` },
{ t: 'Sortieren', pts: 4, q: 'Schreibe eine Methode <code>selectionSort(int[] arr)</code>. Benenne die Einfügeposition <code>i</code> und den Index des Minimums <code>minPos</code>.',
  m: `${J(`static void selectionSort(int[] arr) {\n    for (int i = 0; i < arr.length - 1; i++) {\n        int minPos = i;\n        for (int j = i + 1; j < arr.length; j++) {\n            if (arr[j] < arr[minPos]) {\n                minPos = j;\n            }\n        }\n        int temp = arr[i];\n        arr[i] = arr[minPos];\n        arr[minPos] = temp;\n    }\n}`, 'class')}<i>1 P. äußere Schleife bis <code>length - 1</code>, 1 P. Minimum im Rest ab <code>i + 1</code> suchen, 1 P. Index (nicht Wert) merken, 1 P. Tausch mit temp.</i>` },
{ t: 'Sortieren', pts: 4, q: 'Sortiere <code>{43, 2, 47, 17, 4, 8, 15}</code> von Hand mit <b>Insertionsort</b>. Gib das Array nach jedem Durchlauf an und schreibe die Methode <code>insertionSort(int[] arr)</code>.',
  m: `${insertionTable(SORT_START)}${J(`static void insertionSort(int[] arr) {\n    for (int i = 1; i < arr.length; i++) {\n        int temp = arr[i];\n        int j = i;\n        while (j != 0 && temp < arr[j - 1]) {\n            arr[j] = arr[j - 1];\n            j--;\n        }\n        arr[j] = temp;\n    }\n}`, 'class')}<i>2 P. Zwischenstände (je Fehler −1), 1 P. Start bei i = 1 und temp, 1 P. Schieben mit <code>j != 0 &amp;&amp; temp &lt; arr[j - 1]</code> und Einsetzen.</i>` },
{ t: 'Sortieren', pts: 3, q: 'Vergleiche Bubblesort, Selectionsort und Insertionsort: Was ist nach dem k-ten Durchlauf jeweils sicher, und welches Verfahren ist bei einem schon sortierten Array schnell?',
  m: '<b>Bubblesort:</b> die k größten Elemente stehen rechts an ihrem endgültigen Platz. <b>Selectionsort:</b> die k kleinsten stehen links an ihrem endgültigen Platz. <b>Insertionsort:</b> die ersten k + 1 Elemente sind untereinander sortiert, aber noch nicht endgültig. Bei schon sortierten Daten sind der <b>optimierte Bubblesort</b> (ein Durchlauf, dann Abbruch) und <b>Insertionsort</b> (nichts wird verschoben) schnell, Selectionsort macht trotzdem alle N · (N − 1) / 2 Vergleiche. <i>Je 1 P. pro Verfahren, jeweils mit richtiger Aussage zum sortierten Array.</i>' },
{ t: 'Rekursion & Quicksort', pts: 4, q: 'Erkläre den Ablauf von <code>qsum(4567)</code> (rekursive Quersumme von der Folie). Nenne die Abbruchbedingung, alle Aufrufe mit ihrem <code>zahl</code>-Wert und wie das Ergebnis zurückgegeben wird.',
  m: `${J(`static int qsum(int zahl) {\n    int erg = 0;\n    if (zahl < 10) {\n        erg = zahl;\n    } else {\n        erg = (zahl % 10) + qsum(zahl / 10);\n    }\n    return erg;\n}`, 'class')}Abbruchbedingung: <code>zahl &lt; 10</code>. Aufrufe: qsum(4567) → qsum(456) → qsum(45) → qsum(4). Der 4. Aufruf liefert 4. Rückweg: 5 + 4 = 9, 6 + 9 = 15, 7 + 15 = <b>22</b>. Die Aufrufe enden in umgekehrter Reihenfolge (Last in, first out). <i>1 P. Abbruchbedingung, 1 P. vier Aufrufe, 1 P. Rückweg mit Zwischenergebnissen, 1 P. Ergebnis 22.</i>` },
{ t: 'Rekursion & Quicksort', pts: 5, q: 'Schreibe <code>quickSort(int[] feld, int links, int rechts)</code> mit einer Hilfsmethode <code>teile</code> wie auf den Folien (Pivot = letztes Element, i von links, j ab dem vorletzten Element). Wie wird die Methode aus <code>main</code> aufgerufen?',
  m: `${J(TEILE_CODE + `\n\nstatic void quickSort(int[] feld, int links, int rechts) {\n    if (links < rechts) {\n        int p = teile(feld, links, rechts);\n        quickSort(feld, links, p - 1);\n        quickSort(feld, p + 1, rechts);\n    }\n}`, 'class')}Aufruf: <code>quickSort(feld, 0, feld.length - 1);</code> <i>1 P. Pivot und Startwerte von i und j, 1 P. Suchschleifen mit <code>&gt;</code> bzw. <code>&lt;=</code>, 1 P. Tausch und Pivot an Position i, 1 P. Abbruch <code>links &lt; rechts</code>, 1 P. zwei rekursive Aufrufe mit den richtigen Rändern.</i>` },
{ t: 'Rekursion & Quicksort', pts: 4, q: 'Folienaufgabe LS02C_ReverseWord: Lies ein Wort zeichenweise mit <code>System.in.read()</code> ein (keine Strings) und gib es <b>rekursiv rückwärts</b> aus. Enter ist das Zeichen <code>\'\\n\'</code>.',
  m: `${J(`static void rueckwaerts() throws java.io.IOException {\n    int zeichen = System.in.read();\n    if (zeichen != '\\n' && zeichen != -1) {\n        rueckwaerts();                         // erst weiterlesen\n        if (zeichen != '\\r') {\n            System.out.print((char) zeichen);  // dann auf dem Rückweg ausgeben\n        }\n    }\n}\n\npublic static void main(String[] args) throws java.io.IOException {\n    System.out.print("Wort: ");\n    rueckwaerts();\n}`, 'class')}Der Trick: Die Ausgabe steht <b>nach</b> dem rekursiven Aufruf. Das zuletzt gelesene Zeichen wird zuerst ausgegeben. <code>System.in.read()</code> liefert ein <code>int</code> und kann eine <code>IOException</code> werfen, deshalb <code>throws</code>. <i>1 P. Abbruch bei <code>'\\n'</code>, 1 P. rekursiver Aufruf vor der Ausgabe, 1 P. Cast <code>(char)</code>, 1 P. <code>throws IOException</code>.</i>` },
{ t: 'Rekursion & Quicksort', pts: 4, q: 'Folienaufgabe LS02C_Zahlenumwandlung: Lies eine Ganzzahl als <code>int</code> ein und gib sie als Text aus, z. B. 123 → „eins zwei drei“, <b>ohne Array und ohne String</b> und ohne sie ziffernweise einzulesen.',
  m: `${J(`static void zifferAlsWort(int ziffer) {\n    switch (ziffer) {\n        case 0: System.out.print("null "); break;\n        case 1: System.out.print("eins "); break;\n        case 2: System.out.print("zwei "); break;\n        case 3: System.out.print("drei "); break;\n        case 4: System.out.print("vier "); break;\n        case 5: System.out.print("fünf "); break;\n        case 6: System.out.print("sechs "); break;\n        case 7: System.out.print("sieben "); break;\n        case 8: System.out.print("acht "); break;\n        default: System.out.print("neun ");\n    }\n}\n\nstatic void zahlAlsText(int zahl) {\n    if (zahl >= 10) {\n        zahlAlsText(zahl / 10);   // erst die vorderen Ziffern\n    }\n    zifferAlsWort(zahl % 10);     // dann die letzte\n}\n\npublic static void main(String[] args) {\n    java.util.Scanner sc = new java.util.Scanner(System.in);\n    System.out.print("Zahl: ");\n    zahlAlsText(sc.nextInt());\n}`, 'class')}Mit <code>% 10</code> bekommt man die <b>letzte</b> Ziffer. Damit die Ziffern von vorne ausgegeben werden, ruft man sich erst mit <code>zahl / 10</code> auf und gibt die letzte Ziffer auf dem Rückweg aus. <i>1 P. Ziffer per <code>% 10</code>, 1 P. Rest per <code>/ 10</code>, 1 P. Reihenfolge (Aufruf vor Ausgabe), 1 P. Ziffer in Wort (switch).</i>` }
];



/* ---------- SUD: Variablen & Operatoren ---------- */
D.mc.sud.push(
gq('Variablen & Operatoren', 'int-Division in double-Variable', (r) => {
  const b = r.int(2, 9); let a = r.pick([r.int(1, b - 1), r.int(b + 1, 9 * b)]); if (a % b === 0) a++;
  const q = Math.trunc(a / b), code = `int a = ${a}, b = ${b};\ndouble c = a / b;\nSystem.out.println(c);`;
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: dstr(q),
    wrong: [String(Math.round(a / b * 100) / 100), dstr(Math.round(a / b)), String(q), dstr(q + 1), String(Math.round(a / b * 10) / 10)],
    w: `${jc('a / b')} rechnet mit zwei ${jc('int')}-Werten, also ganzzahlig: ${a} / ${b} = ${q}. Erst danach wird das Ergebnis in ${jc('double')} umgewandelt: ${dstr(q)}.`,
    java: { code, wrap: 'main', expect: dstr(q) } };
}),
gq('Variablen & Operatoren', 'Rest mit %', (r) => {
  const b = r.int(2, 9), k = r.int(1, 12), rest = r.int(1, b - 1), a = k * b + rest;
  return { q: `Was liefert ${jc(a + ' % ' + b)}?`, ok: String(rest),
    wrong: [String(k), String(b - rest), String(Math.round(a / b * 100) / 100), String(rest + 1), String(k * b)],
    w: `${jc('%')} ist der Rest der Ganzzahldivision: ${a} = ${k} · ${b} + <b>${rest}</b>.`,
    java: { code: `System.out.println(${a} % ${b});`, wrap: 'main', expect: String(rest) } };
}),
gq('Variablen & Operatoren', 'Zusammengesetzte Zuweisung', (r) => {
  const A = r.int(7, 30), K = r.int(2, 6), ops = ['+=', '-=', '*=', '/=', '%='], op = r.pick(ops);
  const val = { '+=': A + K, '-=': A - K, '*=': A * K, '/=': Math.trunc(A / K), '%=': A % K };
  const code = `int a = ${A};\na ${op} ${K};\nSystem.out.println(a);`;
  return { q: `Was steht danach in ${jc('a')}?${jpre(code)}`, ok: String(val[op]),
    wrong: [op === '+=' ? `${A}${K}` : String(K), String(A)].concat(r.shuffle(ops.filter((o) => o !== op)).map((o) => String(val[o]))),
    w: `${jc('a ' + op + ' ' + K)} ist die Kurzform von ${jc('a = a ' + op[0] + ' ' + K)}: ${A} ${op[0]} ${K} = ${val[op]}.${op === '/=' ? ' Bei int wird ganzzahlig geteilt.' : ''}`,
    java: { code, wrap: 'main', expect: String(val[op]) } };
}),
gq('Variablen & Operatoren', 'Text und Zahlen verketten', (r) => {
  const x = r.int(1, 9), y = r.int(1, 9), s = r.pick(['x', 'a', '#', 'Z', 'k']);
  const forms = [
    [`${x} + ${y} + "${s}"`, `${x + y}${s}`, 'Links nach rechts: erst die Zahlen addieren, dann den Text anhängen.'],
    [`"${s}" + ${x} + ${y}`, `${s}${x}${y}`, 'Links steht schon ein String, darum wird jede Zahl als Text angehängt.'],
    [`"${s}" + (${x} + ${y})`, `${s}${x + y}`, 'Die Klammer wird zuerst berechnet (Zahlen), danach angehängt.'],
    [`${x} + ${y} + "${s}" + ${x} + ${y}`, `${x + y}${s}${x}${y}`, 'Vor dem String wird gerechnet, ab dem String wird nur noch angehängt.'],
    [`${x} + "${s}" + ${y}`, `${x}${s}${y}`, 'Sobald ein String beteiligt ist, wird angehängt.']];
  const f = r.pick(forms), all = [`${x + y}${s}`, `${x}${y}${s}`, `${s}${x}${y}`, `${s}${x + y}`, `${x + y}${s}${x + y}`, `${x}${y}${s}${x}${y}`, `${x + y}${s}${x}${y}`, `${x}${s}${y}`];
  return { q: `Was gibt ${jc('System.out.println(' + f[0] + ');')} aus?`, ok: f[1], wrong: r.shuffle(all.filter((v) => v !== f[1])),
    w: `${f[2]} Ergebnis: <b>${f[1]}</b>.`, java: { code: `System.out.println(${f[0]});`, wrap: 'main', expect: f[1] } };
}),
gq('Variablen & Operatoren', 'Cast auf int', (r) => {
  const d = r.int(1, 9) + r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 0.3]), neg = r.int(0, 2) === 0, v = neg ? -d : d, out = Math.trunc(v);
  const expr = `(int) ${neg ? '-' : ''}${d}`;
  return { q: `Was ergibt ${jc(expr)}?`, ok: String(out),
    wrong: [String(Math.round(v)), String(Math.floor(v)), String(Math.ceil(v)), dstr(out), String(v)],
    w: `Der Cast auf ${jc('int')} schneidet die Nachkommastellen ab (Richtung null), er rundet nicht: ${out}.`,
    java: { code: `System.out.println(${expr});`, wrap: 'main', expect: String(out) } };
}),
gq('Variablen & Operatoren', 'Math.round', (r) => {
  const v0 = r.int(1, 9) + r.pick([0.5, 0.5, 0.4, 0.6, 0.2, 0.8]), neg = r.int(0, 3) === 0, v = neg ? -v0 : v0, out = Math.round(v);
  const expr = `Math.round(${v})`;
  return { q: `Was gibt ${jc('System.out.println(' + expr + ');')} aus?`, ok: String(out),
    wrong: [String(Math.trunc(v)), dstr(out), String(neg ? out - 1 : out + 1), String(neg ? Math.trunc(v) - 1 : Math.trunc(v) + 1), String(v)],
    w: `${jc('Math.round')} rundet auf die nächste ganze Zahl, bei ,5 <b>nach oben</b> (Richtung +∞), und liefert eine ganze Zahl (long) ohne „.0“.${neg ? ` Bei negativen Zahlen heißt „nach oben“ Richtung null: ${v} → ${out}.` : ''}`,
    java: { code: `System.out.println(${expr});`, wrap: 'main', expect: String(out) } };
}),
gq('Variablen & Operatoren', 'Rechnen mit char', (r) => {
  const up = r.int(0, 1) === 1, ch = String.fromCharCode((up ? 65 : 97) + r.int(0, 20)), k = r.int(1, 5), c = ch.charCodeAt(0), res = String.fromCharCode(c + k);
  if (r.int(0, 1) === 0) {
    return { q: `Was gibt ${jc(`System.out.println('${ch}' + ${k});`)} aus?`, ok: `${c + k} (int)`,
      wrong: [`${res} (char)`, `${ch}${k} (String)`, 'Compilerfehler', `${c} (int)`],
      w: `${jc('char')} + ${jc('int')} wird als Zahl gerechnet: '${ch}' hat den Code ${c}, plus ${k} = ${c + k}. Das Ergebnis ist ein ${jc('int')}, kein Zeichen.`,
      java: { code: `System.out.println('${ch}' + ${k});`, wrap: 'main', expect: String(c + k) } };
  }
  return { q: `Was gibt ${jc(`System.out.println((char) ('${ch}' + ${k}));`)} aus?`, ok: `${res} (char)`,
    wrong: [`${c + k} (int)`, `${ch}${k} (String)`, `${String.fromCharCode(c + k - 1)} (char)`, 'Compilerfehler'],
    w: `'${ch}' = ${c}, plus ${k} = ${c + k}. Der Cast ${jc('(char)')} macht daraus wieder ein Zeichen: „${res}“.`,
    java: { code: `System.out.println((char) ('${ch}' + ${k}));`, wrap: 'main', expect: res } };
}),
gq('Variablen & Operatoren', 'Inkrement/Dekrement (a++, ++a)', (r) => {
  const A = r.int(2, 20), op = r.pick(['a++', '++a', 'a--', '--a']), K = r.pick([0, 0, r.int(1, 9)]);
  const inc = op.indexOf('+') >= 0 ? 1 : -1, post = op[0] === 'a', aft = A + inc, used = post ? A : aft, b = used + K;
  const rhs = K ? `${op} + ${K}` : op, code = `int a = ${A};\nint b = ${rhs};`;
  const other = post ? aft : A;
  return { q: `Welche Werte haben ${jc('a')} und ${jc('b')} danach?${jpre(code)}`, ok: `a = ${aft}, b = ${b}`,
    wrong: [`a = ${aft}, b = ${other + K}`, `a = ${A}, b = ${b}`, `a = ${A}, b = ${other + K}`, `a = ${A - inc}, b = ${b}`],
    w: `${post ? `Postfix ${jc(op)}: Erst wird der <b>alte</b> Wert ${A} verwendet, danach wird a ${inc > 0 ? 'erhöht' : 'verringert'}.` : `Präfix ${jc(op)}: Erst wird a ${inc > 0 ? 'erhöht' : 'verringert'}, dann wird der <b>neue</b> Wert ${aft} verwendet.`} a = ${aft}, b = ${used}${K ? ' + ' + K : ''} = ${b}.`,
    java: { code: code + '\nSystem.out.println("a = " + a + ", b = " + b);', wrap: 'main', expect: `a = ${aft}, b = ${b}` } };
}),
gq('Variablen & Operatoren', 'Ziffern mit % 10 und / 10', (r) => {
  const n = r.int(1000, 9999), f = r.int(0, 2);
  const d = [[`${n} % 10`, n % 10, 'die letzte Ziffer (Einerstelle)', [`${n} / 10`, `${n} % 2`, `${n} / 1000`, `${n} % 100`]],
    [`(${n} / 10) % 10`, Math.trunc(n / 10) % 10, 'die Zehnerstelle', [`${n} % 10`, `${n} % 100`, `${n} / 10`, `${n} / 100`]],
    [`${n} / 10`, Math.trunc(n / 10), `die Zahl ohne die letzte Ziffer (${Math.trunc(n / 10)})`, [`${n} % 10`, `${n} - 10`, `${n} / 100`, `${n} % 1000`]]][f];
  return { q: `Welcher Ausdruck liefert ${d[2].replace(/ \(\d+\)$/, '')} von ${n}?`, ok: jc(d[0]), wrong: d[3].map(jc),
    w: `${jc('% 10')} liefert die letzte Ziffer, ${jc('/ 10')} schneidet sie bei int ab. ${jc(d[0])} = ${d[1]}.`,
    java: { code: `System.out.println(${d[0]});`, wrap: 'main', expect: String(d[1]) } };
}),
gq('Variablen & Operatoren', 'Cast und Klammern bei Division', (r) => {
  const b = r.pick([2, 4, 5, 8]); let a = r.int(b + 1, 9 * b); if (a % b === 0) a++;
  const tr = Math.trunc(a / b), ex = a / b, f = r.int(0, 2);
  const expr = [`(double) (${a} / ${b})`, `(double) ${a} / ${b}`, `${a} / (double) ${b}`][f], out = f === 0 ? dstr(tr) : String(ex);
  return { q: `Was gibt ${jc('System.out.println(' + expr + ');')} aus?`, ok: out,
    wrong: [f === 0 ? String(ex) : dstr(tr), String(tr), dstr(Math.round(ex)), String(Math.round(ex)), dstr(tr + 1), String(ex + 1)],
    w: f === 0 ? `Die Klammer wird zuerst berechnet, mit zwei int-Werten ganzzahlig: ${a} / ${b} = ${tr}. Erst danach wird ${tr} zu ${dstr(tr)}.` : `Der Cast wirkt nur auf einen Operanden, dadurch rechnet die Division mit ${jc('double')}: ${ex}.`,
    java: { code: `System.out.println(${expr});`, wrap: 'main', expect: out } };
})
);

/* ---------- SUD: Verzweigungen ---------- */
D.mc.sud.push(
gq('Verzweigungen', '&& vor ||', (r) => {
  const x = r.int(1, 20), A = r.int(1, 20), B = r.int(1, 20), C = r.int(1, 20), f = r.int(0, 2);
  const T = [
    [`x > ${A} || x < ${B} && x != ${C}`, (x > A) || (x < B && x !== C), (x > A || x < B) && x !== C],
    [`!(x > ${A}) || x == ${B} && x < ${C}`, !(x > A) || (x === B && x < C), (!(x > A) || x === B) && x < C],
    [`x % 2 == 0 && x > ${A} || x < ${B}`, (x % 2 === 0 && x > A) || x < B, x % 2 === 0 && (x > A || x < B)]][f];
  const code = `int x = ${x};\nSystem.out.println(${T[0]});`;
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: String(T[1]), wrong: [String(!T[1]), 'Compilerfehler', '1'],
    w: `${jc('&&')} bindet stärker als ${jc('||')} (wie Punkt vor Strich). Mit x = ${x} ergibt sich <b>${T[1]}</b>.${T[1] !== T[2] ? ` Wer stur von links nach rechts rechnet, kommt fälschlich auf ${T[2]}.` : ''}`,
    java: { code, wrap: 'main', expect: String(T[1]) } };
}),
gq('Verzweigungen', 'if / else-if-Kette', (r) => {
  const t1 = r.int(10, 20), t2 = r.int(3, t1 - 2), x = r.int(0, 25), chain = r.int(0, 1) === 1;
  let code, out = '';
  if (chain) {
    code = `int x = ${x};\nif (x > ${t1}) {\n    System.out.print("A");\n} else if (x > ${t2}) {\n    System.out.print("B");\n} else {\n    System.out.print("C");\n}`;
    out = x > t1 ? 'A' : x > t2 ? 'B' : 'C';
  } else {
    code = `int x = ${x};\nif (x > ${t1}) {\n    System.out.print("A");\n}\nif (x > ${t2}) {\n    System.out.print("B");\n} else {\n    System.out.print("C");\n}`;
    out = (x > t1 ? 'A' : '') + (x > t2 ? 'B' : 'C');
  }
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: out, wrong: r.shuffle(['A', 'B', 'C', 'AB', 'AC', 'BC'].filter((v) => v !== out)),
    w: chain ? `Bei ${jc('else if')} wird nur der <b>erste</b> zutreffende Zweig ausgeführt. x = ${x}: Ausgabe <b>${out}</b>.` : `Das sind <b>zwei getrennte</b> if-Anweisungen, beide werden geprüft. Das ${jc('else')} gehört nur zum zweiten if. x = ${x}: Ausgabe <b>${out}</b>.`,
    java: { code, wrap: 'main', expect: out } };
}),
gq('Verzweigungen', 'Lücke in der else-if-Kette', (r) => {
  const A = r.int(18, 25), B = r.int(A + 5, 40), v = r.pick([B, B, A, r.int(A + 1, B - 1), r.int(10, A - 1), r.int(B + 1, 50)]);
  const code = `double bmi = ${v};\nif (bmi < ${A}) {\n    System.out.print("Untergewicht");\n} else if (bmi < ${B}) {\n    System.out.print("Normalgewicht");\n} else if (bmi > ${B}) {\n    System.out.print("Übergewicht");\n}`;
  const out = v < A ? 'Untergewicht' : v < B ? 'Normalgewicht' : v > B ? 'Übergewicht' : '';
  const ok = out || 'Keine Ausgabe';
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok, wrong: ['Untergewicht', 'Normalgewicht', 'Übergewicht', 'Keine Ausgabe', 'Compilerfehler'].filter((s) => s !== ok),
    w: out ? `Bei bmi = ${v} trifft zuerst die Bedingung für „${out}“ zu.` : `Bei bmi = ${B} ist weder ${jc('bmi < ' + B)} noch ${jc('bmi > ' + B)} wahr. Es fehlt ein abschließendes ${jc('else')}, darum gibt es <b>keine Ausgabe</b>.`,
    java: { code, wrap: 'main', expect: out } };
})
);

/* ---------- SUD: Schleifen ---------- */
D.mc.sud.push(
gq('Schleifen', 'while oder do-while', (r) => {
  const L = r.int(3, 20), S = r.pick([r.int(L, L + 8), r.int(0, L - 1)]), K = r.int(1, 5), dw = r.int(0, 2) > 0;
  let i = S; if (dw) { do { i += K; } while (i < L); } else { while (i < L) i += K; }
  let j = S; if (!dw) { do { j += K; } while (j < L); } else { while (j < L) j += K; }
  const code = dw ? `int i = ${S};\ndo {\n    i += ${K};\n} while (i < ${L});\nSystem.out.println(i);` : `int i = ${S};\nwhile (i < ${L}) {\n    i += ${K};\n}\nSystem.out.println(i);`;
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: String(i), wrong: [String(j), String(S), String(i + K), String(i - K), String(L), String(i + 2 * K)],
    w: dw ? `${jc('do-while')} ist fußgesteuert: Der Rumpf läuft <b>mindestens einmal</b>, erst danach wird ${jc('i < ' + L)} geprüft. Ergebnis ${i}.` : `${jc('while')} ist kopfgesteuert: Die Bedingung wird <b>vor</b> jedem Durchlauf geprüft${S >= L ? ', hier ist sie schon am Anfang falsch, der Rumpf läuft gar nicht' : ''}. Ergebnis ${i}.`,
    java: { code, wrap: 'main', expect: String(i) } };
}),
gq('Schleifen', 'for-Durchläufe zählen', (r) => {
  const a = r.int(0, 5), b = r.int(a + 3, a + 12), step = r.pick([1, 1, 2, 3]), cmp = r.pick(['<', '<=']);
  const n = simLoop(a, cmp, b, step), head = `for (int i = ${a}; i ${cmp} ${b}; ${step === 1 ? 'i++' : 'i += ' + step})`;
  const werte = []; for (let i = a; cmp === '<' ? i < b : i <= b; i += step) werte.push(i);
  return { q: `Wie oft läuft der Rumpf von ${jc(head)}?`, ok: `${n}-mal`, wrong: [`${n + 1}-mal`, `${n - 1}-mal`, `${b - a}-mal`, `${b - a + 1}-mal`, `${Math.max(1, n + 2)}-mal`],
    w: `i nimmt die Werte ${werte.join(', ')} an, das sind ${n} Durchläufe.`,
    java: { code: `int n = 0;\n${head} {\n    n++;\n}\nSystem.out.println(n);`, wrap: 'main', expect: String(n) } };
}),
gq('Schleifen', 'Halbieren in while', (r) => {
  const d = r.pick([2, 2, 3, 10]), n0 = d === 10 ? r.int(100, 99999) : r.int(10, 300);
  let n = n0, steps = 0; while (n > 1) { n = Math.trunc(n / d); steps++; }
  const code = `int n = ${n0};\nint steps = 0;\nwhile (n > 1) {\n    n = n / ${d};\n    steps++;\n}\nSystem.out.println(steps);`;
  const ws = []; let m = n0; while (m > 1) { m = Math.trunc(m / d); ws.push(m); }
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: String(steps), wrong: [String(steps + 1), String(steps - 1), String(n0 / d | 0), String(steps + 2)],
    w: `n wird bei int ganzzahlig geteilt: ${n0} → ${ws.join(' → ')}. Das sind ${steps} Durchläufe.`,
    java: { code, wrap: 'main', expect: String(steps) } };
}),
gq('Schleifen', 'Geschachtelte Schleifen', (r) => {
  const A = r.int(2, 6), B = r.int(2, 6), f = r.int(0, 3);
  const inner = [`int j = 0; j < ${B}; j++`, `int j = 0; j < i; j++`, `int j = 0; j <= i; j++`, `int j = i; j < ${B}; j++`][f];
  let c = 0; for (let i = 0; i < A; i++) for (let j = [0, 0, 0, i][f]; [j < B, j < i, j <= i, j < B][f]; j++) c++;
  const code = `int count = 0;\nfor (int i = 0; i < ${A}; i++) {\n    for (${inner}) {\n        count++;\n    }\n}\nSystem.out.println(count);`;
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: String(c), wrong: [String(A * B), String(A + B), String(c + A), String(c - 1), String(c + 1)],
    w: f === 0 ? `Die innere Schleife läuft bei jedem der ${A} äußeren Durchläufe ${B}-mal: ${A} · ${B} = ${c}.` : `Die innere Schleife hängt von i ab, darum zählt man je Durchlauf einzeln: ${Array.from({ length: A }, (_, i) => [0, i, i + 1, Math.max(0, B - i)][f]).join(' + ')} = ${c}.`,
    java: { code, wrap: 'main', expect: String(c) } };
})
);

/* ---------- SUD: Testen ---------- */
D.mc.sud.push(
gq('Testen', 'Grenzwerte (Black-Box)', (r) => {
  const N = r.pick([50, 100, 200, 250, 500, 1000, 2000]), P = r.pick([3, 5, 10, 15]), ding = r.pick(['Stück', 'Packungen', 'Lizenzen', 'Artikel']);
  const ab = r.int(0, 1) === 1;
  if (ab) return { q: `Regel: „Ab ${fmtNum(N, 0)} ${ding} gibt es ${P} % Rabatt.“ Welche Mengen sind die wichtigsten Grenzwerte für einen Black-Box-Test?`, ok: `${N - 1} und ${N}`,
    wrong: [`${N} und ${N + 1}`, `${N - 10} und ${N + 10}`, `0 und ${N}`, `1 und ${N - 1}`],
    w: `Grenzwerte liegen direkt <b>an der Grenze</b>: ${N - 1} (gerade noch ohne Rabatt) und ${N} (erster Wert mit Rabatt). Dort passieren Fehler wie ${jc('>')} statt ${jc('>=')}.` };
  return { q: `Regel: „Bis ${fmtNum(N, 0)} ${ding} kostet der Versand pauschal, darüber ist er kostenlos.“ Welche Mengen sind die wichtigsten Grenzwerte für einen Black-Box-Test?`, ok: `${N} und ${N + 1}`,
    wrong: [`${N - 1} und ${N}`, `${N - 10} und ${N + 10}`, `0 und ${N}`, `${N + 1} und ${N + 2}`],
    w: `„Bis ${N}“ schließt ${N} ein. Die Grenze liegt also zwischen ${N} (letzter Wert mit Versandkosten) und ${N + 1} (erster ohne).` };
}),
gq('Testen', 'Zahnbürsten-Preis berechnen', (r) => {
  const menge = r.pick([r.int(20, 499), 499, 500, r.int(501, 19999), 20000, r.int(20001, 40000)]);
  const kat = r.pick(['w', 'm', 'h']), griff = r.pick(['g', 'n', 'k']), names = { w: 'weich', m: 'mittelhart', h: 'hart', g: 'groß', n: 'normal', k: 'klein' };
  const c = zbCalc(menge, kat, griff), v = Math.round(c.p * 100) / 100, brutto = menge * 2.5;
  const mRab = menge >= 20000 ? 0.9 : menge >= 500 ? 0.95 : 1;
  const sumPct = c.st.slice(1).map((s) => parseFloat((s.match(/([+−-])(\d+(?:,\d+)?) %/) || [0, '+', '0'])[2].replace(',', '.')) * ((s.match(/([+−-])\d/) || [0, '+'])[1] === '+' ? 1 : -1)).reduce((a, b) => a + b, 0);
  const add = Math.round(brutto * (1 + sumPct / 100) * 100) / 100, onlyM = Math.round(brutto * mRab * 100) / 100;
  const e = (x) => fmtNum(x, 2) + ' €';
  return { q: `<div class="muted">${ZB.rules}</div>Erwarteter Endpreis (auf Cent gerundet) für: Menge <b>${fmtNum(menge, 0)}</b>, Kategorie <b>${kat}</b> (${names[kat]}), Griff <b>${griff}</b> (${names[griff]})?`, ok: e(v),
    wrong: [e(brutto), e(add), e(onlyM), e(Math.round(v * 101) / 100), e(Math.round(v * 99) / 100)],
    w: `${c.st.join('<br>')}<br>Ergebnis: <b>${e(v)}</b>. Rabatte wirken nacheinander auf den schon veränderten Preis, sie werden nicht addiert.` };
})
);

/* ---------- SUD: Methoden ---------- */
D.mc.sud.push(
gq('Methoden', 'Überladung', (r) => {
  const t = SUD.overload.fn(r), types = (t.code.match(/\((int|long|double|String) x\)/g) || []).map((s) => s.slice(1, -3));
  return { q: `Welche Zeile gibt das Programm aus?${jpre(t.code)}`, ok: t.ans, wrong: types.filter((x) => x !== t.ans).concat(['Compilerfehler: mehrdeutiger Aufruf']),
    w: t.solution.replace(/^<b>[^<]*<\/b><br>/, ''), java: { code: t.code, wrap: 'class', expect: t.ans } };
}),
gq('Methoden', 'call-by-value / Referenz', (r) => {
  const f = r.int(0, 4), K = r.int(2, 9), N = r.int(3, 20), V = r.int(50, 99), F = r.int(1, 9);
  const P = [
    [`static void change(int x) {\n    x = x + ${K};\n}\n\npublic static void main(String[] args) {\n    int n = ${N};\n    change(n);\n    System.out.println(n);\n}`, N, [N + K, K, 0], `Bei primitiven Typen wird der <b>Wert kopiert</b> (call-by-value). Die Methode ändert nur ihre Kopie x, n bleibt ${N}.`],
    [`static int change(int x) {\n    return x + ${K};\n}\n\npublic static void main(String[] args) {\n    int n = ${N};\n    n = change(n);\n    System.out.println(n);\n}`, N + K, [N, K, N + 2 * K], `Der Rückgabewert wird ${jc('n')} zugewiesen: ${N} + ${K} = ${N + K}.`],
    [`static void fill(int[] a) {\n    a[0] = ${V};\n}\n\npublic static void main(String[] args) {\n    int[] arr = {${F}, 2, 3};\n    fill(arr);\n    System.out.println(arr[0]);\n}`, V, [F, 0, 2], `Bei Arrays wird die <b>Referenz</b> kopiert. Methode und main zeigen auf dasselbe Array, die Änderung ist sichtbar: ${V}.`],
    [`static void fill(int[] a) {\n    a = new int[] {${V}, 2, 3};\n}\n\npublic static void main(String[] args) {\n    int[] arr = {${F}, 2, 3};\n    fill(arr);\n    System.out.println(arr[0]);\n}`, F, [V, 0, 2], `${jc('a = new int[] …')} lässt nur die <b>lokale Kopie der Referenz</b> auf ein neues Array zeigen. arr in main zeigt weiter auf das alte Array: ${F}.`],
    [`static void twice(int x) {\n    x = x * 2;\n    System.out.print(x + " ");\n}\n\npublic static void main(String[] args) {\n    int n = ${N};\n    twice(n);\n    System.out.print(n);\n}`, `${2 * N} ${N}`, [`${2 * N} ${2 * N}`, `${N} ${N}`, `${N} ${2 * N}`], `In der Methode wird die Kopie verdoppelt und ausgegeben (${2 * N}), n in main bleibt ${N}.`]][f];
  return { q: `Was gibt ${jc('main')} aus?${jpre(P[0])}`, ok: String(P[1]), wrong: P[2].map(String), w: P[3], java: { code: P[0], wrap: 'class', expect: String(P[1]) } };
})
);

/* ---------- SUD: Arrays ---------- */
D.mc.sud.push(
gq('Arrays', 'Array: Index und Länge', (r) => {
  const N = r.int(3, 12);
  if (r.int(0, 1)) return { q: `Was ist der höchste gültige Index bei ${jc('new int[' + N + ']')}?`, ok: String(N - 1), wrong: [String(N), String(N + 1), '1', String(N - 2)],
    w: `Der Index beginnt bei 0, also 0 bis ${N - 1}.`, java: { code: `System.out.println(new int[${N}].length - 1);`, wrap: 'main', expect: String(N - 1) } };
  return { q: `Welchen Wert liefert ${jc('a.length')} nach ${jc('int[] a = new int[' + N + '];')}?`, ok: String(N), wrong: [String(N - 1), String(N + 1), '0'],
    w: `${jc('length')} ist die <b>Anzahl</b> der Elemente (${N}), der höchste Index ist ${N - 1}.`, java: { code: `int[] a = new int[${N}];\nSystem.out.println(a.length);`, wrap: 'main', expect: String(N) } };
}),
gq('Arrays', 'Array: Index außerhalb', (r) => {
  const N = r.int(3, 10), K = r.pick([N, N, N - 1, -1, N + 1]), bad = K >= N || K < 0;
  const ok = bad ? 'ArrayIndexOutOfBoundsException zur Laufzeit' : `a[${K}] wird auf 1 gesetzt`;
  return { q: `Was passiert bei ${jc(`int[] a = new int[${N}]; a[${K}] = 1;`)}?`, ok,
    wrong: ['ArrayIndexOutOfBoundsException zur Laufzeit', 'Compilerfehler', `a[${K}] wird auf 1 gesetzt`, 'Das Array wird automatisch vergrößert'].filter((s) => s !== ok),
    w: bad ? `Gültig sind nur die Indizes 0 bis ${N - 1}. Der Compiler prüft das nicht, erst beim Ausführen kommt die Exception.` : `Index ${K} liegt im gültigen Bereich 0 bis ${N - 1}.`,
    java: { code: `try {\n    int[] a = new int[${N}];\n    a[${K}] = 1;\n    System.out.print("ok");\n} catch (ArrayIndexOutOfBoundsException e) {\n    System.out.print("aioobe");\n}`, wrap: 'main', expect: bad ? 'aioobe' : 'ok' } };
}),
gq('Arrays', 'Array: Referenz oder Kopie', (r) => {
  const a = uniqInts(r, 3, 1, 9), i = r.int(0, 2), V = r.int(10, 99), f = r.int(0, 2);
  const copy = ['int[] b = a;', 'int[] b = a.clone();', 'int[] b = Arrays.copyOf(a, a.length);'][f], out = f === 0 ? V : a[i];
  const code = `int[] a = {${a.join(', ')}};\n${copy}\nb[${i}] = ${V};\nSystem.out.println(a[${i}]);`;
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: String(out), wrong: [String(f === 0 ? a[i] : V), '0', String(a[(i + 1) % 3])],
    w: f === 0 ? `${jc('b = a')} kopiert nur die <b>Referenz</b>. a und b sind dasselbe Array, darum ist a[${i}] jetzt ${V}.` : `${jc(copy.slice(10, -1))} legt ein <b>neues</b> Array an. Die Änderung an b betrifft a nicht: ${a[i]}.`,
    java: { code, wrap: 'main', expect: String(out) } };
}),
gq('Arrays', 'Array: Ganzzahl-Mittelwert', (r) => {
  const n = r.int(2, 4); let a, s; do { a = Array.from({ length: n }, () => r.int(1, 9)); s = a.reduce((x, y) => x + y, 0); } while (s % n === 0);
  const expr = `(${a.map((_, i) => `a[${i}]`).join(' + ')}) / a.length`, out = Math.trunc(s / n);
  return { q: `Was ergibt ${jc(expr)} bei ${jc(`int[] a = {${a.join(', ')}}`)}?`, ok: `${out} (Ganzzahldivision)`,
    wrong: [String(Math.round(s / n * 100) / 100), String(Math.round(s / n)), String(s), dstr(out)],
    w: `(${a.join(' + ')}) / ${n} = ${s} / ${n}. Beide Operanden sind ${jc('int')}, darum ${out}. Für den genauen Mittelwert braucht man ${jc('(double)')}.`,
    java: { code: `int[] a = {${a.join(', ')}};\nSystem.out.println(${expr});`, wrap: 'main', expect: String(out) } };
}),
gq('Arrays', 'Arrays.sort', (r) => {
  const n = r.int(4, 6), a = uniqInts(r, n, 1, 60), s = a.slice().sort((x, y) => x - y), K = r.int(0, n - 1);
  const code = `int[] a = {${a.join(', ')}};\nArrays.sort(a);\nSystem.out.println(a[${K}]);`;
  return { q: `Was gibt das Programm aus?${jpre(code)}`, ok: String(s[K]), wrong: [String(a[K]), String(s[n - 1 - K]), String(s[(K + 1) % n]), String(s[(K + n - 1) % n]), String(a[(K + 1) % n]), String(a[(K + 2) % n])],
    w: `${jc('Arrays.sort')} sortiert aufsteigend: ${jlist(s)}. Index ${K} ist ${s[K]}.`, java: { code, wrap: 'main', expect: String(s[K]) } };
}),
gq('Arrays', 'toCharArray', (r) => {
  const w = r.pick(['Hallo', 'Java', 'Array', 'Klausur', 'Schule', 'Code', 'Methode', 'Index', 'Byte', 'SUD']);
  return { q: `Wie viele Elemente hat ${jc('"' + w + '".toCharArray()')}?`, ok: String(w.length), wrong: [String(w.length - 1), String(w.length + 1), '1'],
    w: `Für jedes Zeichen ein Element: ${w.split('').join(', ')}.`, java: { code: `System.out.println("${w}".toCharArray().length);`, wrap: 'main', expect: String(w.length) } };
}),
gq('Arrays', 'Zweidimensionales Array', (r) => {
  const R = r.int(2, 6); let C = r.int(2, 6); if (C === R) C++;
  const f = r.int(0, 2), expr = ['m.length', 'm[0].length', 'm.length * m[0].length'][f], out = [R, C, R * C][f];
  return { q: `Was ergibt ${jc(expr)} bei ${jc(`int[][] m = new int[${R}][${C}];`)}?`, ok: String(out), wrong: [String([C, R, R + C][f]), String(R * C), String(R + C), String(out + 1), String(out - 1), String(R * C + R)],
    w: `${jc(`new int[${R}][${C}]`)} hat ${R} Zeilen mit je ${C} Spalten. ${jc('m.length')} = Zeilen (${R}), ${jc('m[0].length')} = Spalten der ersten Zeile (${C}).`,
    java: { code: `int[][] m = new int[${R}][${C}];\nSystem.out.println(${expr});`, wrap: 'main', expect: String(out) } };
}),
gq('Arrays', 'for-each ändert Array nicht', (r) => {
  const a = uniqInts(r, 3, 1, 9), k = r.int(2, 3), fe = r.int(0, 1) === 1, d = a.map((v) => v * k);
  const code = fe ? `int[] a = {${a.join(', ')}};\nfor (int v : a) {\n    v = v * ${k};\n}` : `int[] a = {${a.join(', ')}};\nfor (int i = 0; i < a.length; i++) {\n    a[i] = a[i] * ${k};\n}`;
  const res = fe ? a : d;
  return { q: `Welchen Inhalt hat ${jc('a')} danach?${jpre(code)}`, ok: jlist(res), wrong: [jlist(fe ? d : a), jlist([d[0], a[1], a[2]]), jlist(a.map(() => 0))],
    w: fe ? `In der for-each-Schleife ist ${jc('v')} nur eine <b>Kopie</b> des Elements. Das Array bleibt unverändert.` : `Über den Index wird jedes Element direkt im Array geändert.`,
    java: { code: code + '\nSystem.out.println(Arrays.toString(a));', wrap: 'main', expect: '[' + res.join(', ') + ']' } };
})
);

/* ---------- SUD: Freitext ---------- */
D.self.sud.push(
gs('Variablen & Operatoren', 3, (r) => {
  const b = r.pick([2, 4, 5, 8]); let a = r.int(b + 1, 9 * b); if (a % b === 0) a++;
  return { q: `Erkläre den Unterschied zwischen ${jc(a + ' / ' + b)} und ${jc('(double) ' + a + ' / ' + b)} und nenne jeweils das Ergebnis.`,
    m: `${jc(a + ' / ' + b)}: beide Operanden sind ${jc('int')}, es wird <b>ganzzahlig</b> geteilt, die Nachkommastellen entfallen: <b>${Math.trunc(a / b)}</b>. ${jc('(double) ' + a + ' / ' + b)}: der Cast macht ${a} zu ${dstr(a)}, damit rechnet die Division mit ${jc('double')}: <b>${a / b}</b>. <i>1 P. Ganzzahldivision, 1 P. Cast/double, 1 P. beide Ergebnisse.</i>` };
}),
gs('Verzweigungen', 4, (r) => {
  const g = r.pick([[90, 75, 50], [92, 81, 67], [85, 70, 50], [88, 72, 55]]);
  return { q: `Schreibe eine Verzweigung, die zu einer Punktzahl ${jc('punkte')} ausgibt: ab ${g[0]} „sehr gut“, ab ${g[1]} „gut“, ab ${g[2]} „bestanden“, sonst „nicht bestanden“.`,
    m: `${jpre(`if (punkte >= ${g[0]}) {\n    System.out.println("sehr gut");\n} else if (punkte >= ${g[1]}) {\n    System.out.println("gut");\n} else if (punkte >= ${g[2]}) {\n    System.out.println("bestanden");\n} else {\n    System.out.println("nicht bestanden");\n}`)}Wichtig: von der <b>höchsten</b> Grenze abwärts prüfen und ${jc('>=')} verwenden („ab“ schließt die Grenze ein). <i>1 P. Reihenfolge, 1 P. ${jc('>=')}, 1 P. else-if-Kette, 1 P. else.</i>` };
}),
gs('Schleifen', 3, (r) => {
  const N = r.int(12, 40), f = r.int(0, 2), k = r.int(3, 7);
  const d = [['geraden Zahlen', 'i % 2 == 0'], ['ungeraden Zahlen', 'i % 2 != 0'], [`Vielfachen von ${k}`, `i % ${k} == 0`]][f];
  let s = 0; for (let i = 1; i <= N; i++) if ([i % 2 === 0, i % 2 !== 0, i % k === 0][f]) s += i;
  return { q: `Schreibe eine Schleife, die die Summe aller ${d[0]} von 1 bis ${N} berechnet und ausgibt. Wie lautet das Ergebnis?`,
    m: `${jpre(`int summe = 0;\nfor (int i = 1; i <= ${N}; i++) {\n    if (${d[1]}) {\n        summe += i;\n    }\n}\nSystem.out.println(summe);   // ${s}`)}Ergebnis: <b>${s}</b>. Achtung: ${jc('<= ' + N)}, damit ${N} selbst mitgeprüft wird. <i>1 P. Schleife, 1 P. Bedingung, 1 P. Ergebnis.</i>` };
}),
gs('Schleifen', 4, (r) => {
  const n = r.int(100, 99999), ds = String(n).split('').map(Number), s = ds.reduce((a, b) => a + b, 0);
  return { q: `Schreibe eine Schleife, die die Quersumme einer positiven Zahl ${jc('n')} berechnet. Welches Ergebnis liefert sie für ${n}? Erkläre, warum die Schleife endet.`,
    m: `${jpre(`int sum = 0;\nwhile (n > 0) {\n    sum += n % 10;   // letzte Ziffer addieren\n    n /= 10;         // letzte Ziffer abschneiden\n}\nSystem.out.println(sum);`)}Für ${n}: ${ds.slice().reverse().join(' + ')} = <b>${s}</b>. Die Schleife endet, weil ${jc('n /= 10')} die Zahl bei jedem Durchlauf um eine Stelle kürzt, bis n = 0 ist. <i>1 P. % 10, 1 P. / 10, 1 P. Ergebnis, 1 P. Abbruch.</i>` };
}),
gs('Testen', 3, (r) => {
  const N = r.pick([100, 200, 250, 500, 1000]), P = r.pick([3, 5, 10]), typ = r.int(N / 5, N / 2);
  return { q: `Du sollst die Regel „ab ${N} Stück ${P} % Rabatt“ per Black-Box-Test prüfen. Nenne vier sinnvolle Testmengen und begründe sie.`,
    m: `Sinnvoll sind z. B. <b>${typ}</b> (typischer Wert ohne Rabatt), <b>${N - 1}</b> (Grenzwert knapp darunter, kein Rabatt), <b>${N}</b> (Grenzwert, Rabatt gilt), <b>${N * 2}</b> (typischer Wert mit Rabatt). Zusätzlich ungültige Eingaben wie <b>0</b> oder <b>−5</b>. Den erwarteten Preis rechnet man aus der Regel, nicht aus dem Programm. <i>Je Testmenge mit Begründung ¾ P., max. 3 P.</i>` };
})
);

/* ===== Einstellungen ===== */
FACH.sud = { label: 'SUD-Klausur', titel: 'Softwareentwicklung mit Java', sub: 'Variablen · Verzweigungen · Schleifen · Methoden · Arrays · Sortieren · Rekursion', gens: SUD };
PLAN.sud = {
      kurz: { name: 'Kurztest', min: 30, gens: ['intDiv', 'typeMix', 'incDec', 'forCount', 'switchFall', 'arrLoop', 'callByValue', 'overload', 'bubbleRun', 'sortWhich', 'recursion'], mc: 9, self: 3 },
      voll: { name: 'Vollständiger Test', min: 90, gens: ['intDiv', 'typeMix', 'incDec', 'strConcat', 'castRound', 'forCount', 'whileTrace', 'digitSum', 'switchFall', 'arrLoop', 'arrMaxIdx', 'arr2d', 'callByValue', 'overload', 'zahnbuerste', 'bubbleRun', 'selectionRun', 'insertionRun', 'sortWhich', 'sortCount', 'quickPart', 'recursion'], mc: 17, self: 8 }
    };
OPTIONAL.sud = ['Sortieren', 'Rekursion & Quicksort'];
