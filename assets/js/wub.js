'use strict';
/* ===== WUB-Rechnungen ===== */
// Satz-Sets (AN-Anteil = Hälfte des Gesamtbeitrags). "blatt" = Tabelle auf dem Arbeitsblatt (Stand 2024), "aktuell" = 2026.
const SATZ = {
  blatt:   { key: 'blatt',   name: 'Arbeitsblatt (Stand 2024)', kv: 7.3, zusatz: 1.7, pv: 1.7, pvKl: 0.6, rv: 9.3, av: 1.2, bbgKv: 5175, bbgRv: 7550 },
  aktuell: { key: 'aktuell', name: 'aktuell (2026)',            kv: 7.3, zusatz: 2.9, pv: 1.8, pvKl: 0.6, rv: 9.3, av: 1.3, bbgKv: 5812.5, bbgRv: 8450 }
};
const SV = { kistSatz: 9 };
function nettoCalc(o) {
  // o: brutto (EUR), lst (EUR), kirche (bool), zusatz (%), kinderlos (bool), vl (EUR), satz ('blatt'|'aktuell'), rates (Überschreibung)
  const R = Object.assign({}, SATZ[o.satz || 'blatt'], o.rates || {});
  const zusatz = o.zusatz === undefined ? R.zusatz : o.zusatz;
  const baseKv = Math.min(o.brutto, R.bbgKv), baseRv = Math.min(o.brutto, R.bbgRv);
  const c = (base, rate) => Math.round(base * rate);          // Euro * Prozent = Cent, kaufmännisch gerundet
  const rKv = R.kv + zusatz / 2, rPv = R.pv + (o.kinderlos ? R.pvKl : 0), rRv = R.rv, rAv = R.av;
  const kv = c(baseKv, rKv), pv = c(baseKv, rPv), rv = c(baseRv, rRv), av = c(baseRv, rAv);
  const kist = o.kirche ? Math.floor(o.lst * SV.kistSatz + 1e-6) : 0;   // Kirchensteuer und Soli werden abgerundet
  const lst = Math.round(o.lst * 100), bruttoC = Math.round(o.brutto * 100), vl = Math.round((o.vl || 0) * 100);
  const svSum = kv + pv + rv + av;
  const netto = bruttoC - lst - kist - svSum;
  return { bruttoC, lst, soli: 0, kist, kv, pv, rv, av, svSum, netto, vl, auszahlung: netto - vl,
    agKv: kv, agPv: c(baseKv, R.pv), agRv: rv, agAv: av, rates: { kv: rKv, pv: rPv, rv: rRv, av: rAv, zusatz },
    ueberKv: o.brutto > R.bbgKv, ueberRv: o.brutto > R.bbgRv, bbgKv: R.bbgKv, bbgRv: R.bbgRv };
}
function nettoTable(o, x) {
  const row = (a, b, neg) => `<tr><td>${a}</td><td class="num">${neg ? '− ' : ''}${eur(b)}</td></tr>`;
  const p = (v) => fmtNum(v, 2);
  return `<table class="calc"><tbody>
    <tr><td><b>Bruttoentgelt</b></td><td class="num"><b>${eur(x.bruttoC)}</b></td></tr>
    ${row('Lohnsteuer (laut Aufgabe)', x.lst, true)}
    ${row('Solidaritätszuschlag (fällt hier nicht an)', 0, true)}
    ${o.kirche ? row('Kirchensteuer ' + SV.kistSatz + ' % der Lohnsteuer (abgerundet)', x.kist, true) : ''}
    ${row('Krankenversicherung ' + p(x.rates.kv) + ' % (7,3 % + halber Zusatzbeitrag ' + p(x.rates.zusatz / 2) + ' %)', x.kv, true)}
    ${row('Pflegeversicherung ' + p(x.rates.pv) + ' %' + (o.kinderlos ? ' (inkl. 0,6 % Zuschlag für Kinderlose)' : ''), x.pv, true)}
    ${row('Rentenversicherung ' + p(x.rates.rv) + ' %', x.rv, true)}
    ${row('Arbeitslosenversicherung ' + p(x.rates.av) + ' %', x.av, true)}
    <tr class="sum"><td><b>Nettoentgelt (gesetzliches Netto)</b></td><td class="num"><b>${eur(x.netto)}</b></td></tr>
    ${o.vl ? row('Überweisung vermögenswirksame Leistungen', x.vl, true) : ''}
    <tr class="sum"><td><b>Auszahlungsbetrag</b></td><td class="num"><b>${eur(x.auszahlung)}</b></td></tr></tbody></table>`;
}
function satzText(key, zusatz) {
  const R = SATZ[key || 'blatt'], z = zusatz === undefined ? R.zusatz : zusatz;
  return `Beitragssätze (Gesamtbeitrag, Arbeitnehmer und Arbeitgeber je zur Hälfte): Krankenversicherung 14,6 % plus Zusatzbeitrag ${fmtNum(z, 1)} %, Pflegeversicherung ${fmtNum(R.pv * 2, 1)} % (Kinderlose zahlen zusätzlich 0,6 % allein), Rentenversicherung 18,6 %, Arbeitslosenversicherung ${fmtNum(R.av * 2, 1)} %.`;
}

/* Sozialauswahl nach dem Punkteschema des Arbeitsblatts (JIKU IT-Solutions GmbH) */
function sozialPunkte(p) {
  const alter = Math.min(p.alter, 55);
  const eintritt = p.alter - p.jahre, gez = Math.max(0, Math.min(p.alter, 55) - eintritt);   // nur Zeiten bis zum 55. Lebensjahr
  const bz = gez <= 10 ? gez : Math.min(70, 10 + 2 * (gez - 10));
  const unterhalt = p.kinder * 4 + (p.verh ? 8 : 0), schwer = p.schwer ? 5 : 0;
  return { alter, bz, unterhalt, schwer, summe: alter + bz + unterhalt + schwer };
}
const SCHEMA_HTML = 'Punkteschema: <b>Alter</b> 1 Punkt je vollendetes Lebensjahr (höchstens 55) · <b>Betriebszugehörigkeit</b> bis 10 Jahre 1 Punkt je Jahr, ab dem 11. Jahr 2 Punkte je Jahr (höchstens 70), nur Zeiten bis zum 55. Lebensjahr · <b>Unterhaltspflichten</b> je Kind 4 Punkte, verheiratet 8 Punkte · <b>Schwerbehinderung</b> bis 50 % 5 Punkte.';

const WUB = {};
WUB.netto = { label: 'Brutto → Netto → Auszahlung', topic: 'Abrechnung', fn(r, opt) {
  const sk = (opt && opt.satz) || 'blatt';
  const o = { satz: sk, brutto: r.int(22, 46) * 100, kirche: r.next() < 0.5, zusatz: r.pick(sk === 'blatt' ? [1.5, 1.7, 1.9] : [2.5, 2.9, 3.1]), kinderlos: r.next() < 0.3, vl: r.pick([0, 0, 40]) };
  o.lst = Math.round(o.brutto * r.pick([0.09, 0.10, 0.11, 0.12, 0.13]) / 10) * 10;
  const x = nettoCalc(o);
  return { pts: 6, ph: 'Betrag in €',
    prompt: `Bruttoentgelt <b>${eur(o.brutto * 100)}</b>, Lohnsteuer <b>${eur(o.lst * 100)}</b>, Solidaritätszuschlag 0 €, ${o.kirche ? 'Kirchensteuer <b>9 %</b> der Lohnsteuer (NRW)' : 'keine Kirchensteuer'}, ${o.kinderlos ? '<b>kinderlos</b>' : 'mit Kind'}.${o.vl ? ' Vermögenswirksame Leistungen von <b>40 €</b> werden vom Nettoentgelt abgezogen und überwiesen.' : ''} ${satzText(sk, o.zusatz)} Alle Beträge liegen unter der Beitragsbemessungsgrenze. Wie hoch ist der <b>Auszahlungsbetrag</b>?`,
    check: (s) => near(s, x.auszahlung / 100, 0.011),
    solution: `<b>${eur(x.auszahlung)}</b><br>${nettoTable(o, x)}<small>Jeder Posten wird auf Cent gerundet (Kirchensteuer abgerundet). Die Reihenfolge der Zeilen kann bei euch anders sein, das Ergebnis bleibt gleich.</small>` };
} };

WUB.svAn = { label: 'Sozialversicherung: Arbeitnehmeranteil', topic: 'Abrechnung', fn(r, opt) {
  const sk = (opt && opt.satz) || 'blatt';
  const o = { satz: sk, brutto: r.int(18, 50) * 100, zusatz: r.pick(sk === 'blatt' ? [1.5, 1.7, 1.9] : [2.5, 2.9, 3.1]), kinderlos: r.next() < 0.3, lst: 0, kirche: false };
  const x = nettoCalc(o), sum = x.rates.kv + x.rates.pv + x.rates.rv + x.rates.av;
  return { pts: 4, ph: 'Betrag in €',
    prompt: `Ein Arbeitnehmer verdient <b>${eur(o.brutto * 100)}</b> brutto (unter der Beitragsbemessungsgrenze), ${o.kinderlos ? '<b>kinderlos</b>' : 'mit Kind'}. ${satzText(sk, o.zusatz)} Wie hoch ist die <b>Summe seiner Sozialversicherungsbeiträge</b> (Kranken-, Pflege-, Renten- und Arbeitslosenversicherung)?`,
    check: (s) => near(s, x.svSum / 100, 0.011),
    solution: `<b>${eur(x.svSum)}</b><br>KV ${eur(x.kv)} + PV ${eur(x.pv)} + RV ${eur(x.rv)} + AV ${eur(x.av)}.<br>Zusammen ${fmtNum(sum, 2)} % vom Brutto (Arbeitnehmeranteil).` };
} };

WUB.agKosten = { label: 'Arbeitgeberanteil Sozialversicherung', topic: 'Abrechnung', fn(r, opt) {
  const sk = (opt && opt.satz) || 'blatt';
  const o = { satz: sk, brutto: r.int(20, 48) * 100, zusatz: r.pick(sk === 'blatt' ? [1.5, 1.7, 1.9] : [2.5, 2.9, 3.1]), kinderlos: r.next() < 0.5, lst: 0, kirche: false };
  const x = nettoCalc(o), ag = x.agKv + x.agPv + x.agRv + x.agAv, R = SATZ[sk];
  return { pts: 4, ph: 'Betrag in €',
    prompt: `Ein Arbeitnehmer verdient <b>${eur(o.brutto * 100)}</b> brutto, ${o.kinderlos ? 'kinderlos' : 'mit Kind'}. ${satzText(sk, o.zusatz)} Wie hoch ist der <b>Arbeitgeberanteil</b> zur Sozialversicherung (KV, PV, RV, AV; ohne Unfallversicherung)?`,
    check: (s) => near(s, ag / 100, 0.011),
    solution: `<b>${eur(ag)}</b><br>KV ${eur(x.agKv)} + PV ${eur(x.agPv)} + RV ${eur(x.agRv)} + AV ${eur(x.agAv)}. Den Zuschlag für Kinderlose (0,6 %) in der Pflegeversicherung trägt allein der Arbeitnehmer, der Arbeitgeber zahlt nur ${fmtNum(R.pv, 1)} %.` };
} };

WUB.sozialauswahl = { label: 'Sozialauswahl (Punkteschema)', topic: 'Kündigung', fn(r) {
  const namen = r.shuffle(['Karola', 'Amalia', 'Gundula', 'Sophie', 'Tobias', 'Marcel', 'Mehmet', 'Eva', 'Büsra', 'Jonas', 'Lena', 'Murat', 'Petra', 'Jan']).slice(0, 4);
  let pers, pts, tries = 0;
  do {
    pers = namen.map((n) => { const alter = r.int(24, 60); return { n, alter, jahre: r.int(1, Math.min(alter - 18, 38)), verh: alter >= 26 && r.next() < 0.55, kinder: r.int(0, 3), schwer: r.next() < 0.12 }; });
    pts = pers.map(sozialPunkte);
    const sorted = pts.map((p) => p.summe).sort((a, b) => a - b);
    if (sorted[1] - sorted[0] >= 2 || tries++ > 200) break;
  } while (true);
  const tbl = `<div class="scroll"><table class="tbl"><thead><tr><th>Name</th><th>Alter</th><th>Betriebs-<br>zugehörigkeit</th><th>Familienstand</th><th>Kinder</th><th>Schwer-<br>behinderung</th></tr></thead><tbody>${pers.map((p) =>
    `<tr><td>${p.n}</td><td>${p.alter}</td><td>${p.jahre} ${p.jahre === 1 ? 'Jahr' : 'Jahre'}</td><td>${p.verh ? 'verheiratet' : 'ledig'}</td><td>${p.kinder}</td><td>${p.schwer ? '50 %' : 'nein'}</td></tr>`).join('')}</tbody></table></div>`;
  const sol = `<div class="scroll"><table class="tbl"><thead><tr><th>Name</th><th>Alter</th><th>Betriebszugehörigkeit</th><th>Unterhalt</th><th>Schwerbeh.</th><th>Summe</th></tr></thead><tbody>${pers.map((p, i) =>
    `<tr><td>${p.n}</td><td>${pts[i].alter}</td><td>${pts[i].bz}</td><td>${pts[i].unterhalt}</td><td>${pts[i].schwer}</td><td><b>${pts[i].summe}</b></td></tr>`).join('')}</tbody></table></div>`;
  const kind = r.int(1, 2);
  if (kind === 1) {
    const i = r.int(0, 3);
    return { pts: 4, ph: 'Punkte',
      prompt: `${SCHEMA_HTML}<br>In einem Betrieb soll aus betrieblichen Gründen einer Person gekündigt werden (Sozialauswahl):${tbl}Wie viele Punkte hat <b>${pers[i].n}</b>?`,
      check: (s) => near(s, pts[i].summe), solution: `<b>${pts[i].summe}</b><br>${sol}<small>Alter ${pts[i].alter} (max. 55) + Betriebszugehörigkeit ${pts[i].bz} + Unterhalt ${pts[i].unterhalt} + Schwerbehinderung ${pts[i].schwer}.</small>` };
  }
  let low = 0; pts.forEach((p, i) => { if (p.summe < pts[low].summe) low = i; });
  return { pts: 6, ph: 'Vorname',
    prompt: `${SCHEMA_HTML}<br>Der Arbeitgeber muss aus betrieblichen Gründen einer Person kündigen. Führe die Sozialauswahl durch:${tbl}<b>Wem wird gekündigt?</b> (Vorname)`,
    check: (s) => String(s).trim().toLowerCase().indexOf(pers[low].n.toLowerCase()) === 0,
    solution: `<b>${pers[low].n}</b><br>${sol}<small>Gekündigt wird, wer am wenigsten schutzbedürftig ist, also die <b>niedrigste Punktzahl</b> hat (${pts[low].summe} Punkte).</small>` };
} };

WUB.kuendFrist = { label: 'Kündigungsfrist (§ 622 BGB)', topic: 'Kündigung', fn(r) {
  const years = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17, 20, 25]);
  const m = years >= 20 ? 7 : years >= 15 ? 6 : years >= 12 ? 5 : years >= 10 ? 4 : years >= 8 ? 3 : years >= 5 ? 2 : 1;
  return { pts: 3, ph: 'Anzahl Monate',
    prompt: `Der <b>Arbeitgeber</b> kündigt einem Arbeitnehmer, der seit <b>${years} Jahren</b> im Betrieb ist (keine abweichende Regelung im Vertrag, keine Probezeit). Wie viele <b>Monate zum Monatsende</b> beträgt die gesetzliche Kündigungsfrist?`,
    check: (s) => near(s, m),
    solution: `<b>${m} Monat${m > 1 ? 'e' : ''} zum Ende eines Kalendermonats</b><br>§ 622 Abs. 2 BGB (für Kündigung durch den Arbeitgeber): ab 2 Jahren 1 Monat, ab 5 Jahren 2, ab 8 Jahren 3, ab 10 Jahren 4, ab 12 Jahren 5, ab 15 Jahren 6, ab 20 Jahren 7 Monate. Bei ${years} Jahren gilt die Stufe „ab ${years >= 20 ? 20 : years >= 15 ? 15 : years >= 12 ? 12 : years >= 10 ? 10 : years >= 8 ? 8 : years >= 5 ? 5 : 2} Jahren“. Kündigt der Arbeitnehmer selbst, bleibt es bei 4 Wochen.` };
} };

WUB.entfPausch = { label: 'Entfernungspauschale 2026 (Zusatz)', topic: 'Zusatz: Steuererklärung', fn(r) {
  const km = r.int(4, 38), tage = r.pick([150, 180, 200, 210, 220, 230]), v = Math.round(km * tage * 38) / 100;
  return { pts: 3, ph: 'Betrag in €',
    prompt: `Du fährst <b>${km} km</b> (einfache Strecke) zur ersten Tätigkeitsstätte und das an <b>${tage} Tagen</b> im Jahr 2026. Wie hoch ist die <b>Entfernungspauschale</b>? (38 Cent je Entfernungskilometer ab dem ersten Kilometer)`,
    check: (s) => near(s, v, 0.011),
    solution: `<b>${fmtNum(v, 2)} €</b><br>${km} km · ${tage} Tage · 0,38 € = ${fmtNum(v, 2)} €. Nur die einfache Strecke zählt, nicht Hin- und Rückweg.` };
} };

WUB.wkVergleich = { label: 'Werbungskosten vs. Pauschbetrag (Zusatz)', topic: 'Zusatz: Steuererklärung', fn(r) {
  const km = r.int(3, 30), tage = r.pick([200, 210, 220]), fahrt = Math.round(km * tage * 38) / 100, mittel = r.pick([60, 120, 180, 240]), fort = r.pick([0, 50, 90, 150]);
  const sum = Math.round((fahrt + mittel + fort) * 100) / 100, v = Math.max(sum, 1230);
  return { pts: 4, ph: 'Betrag in €',
    prompt: `Ein Arbeitnehmer hat 2026 folgende Werbungskosten: Fahrten zur Arbeit (${km} km einfach, ${tage} Tage, 0,38 € je km), Arbeitsmittel <b>${mittel} €</b>${fort ? ', Fortbildung <b>' + fort + ' €</b>' : ''}. Welchen Betrag erkennt das Finanzamt an? (Arbeitnehmer-Pauschbetrag: 1.230 €)`,
    check: (s) => near(s, v, 0.011),
    solution: `<b>${fmtNum(v, 2)} €</b><br>Fahrten ${fmtNum(fahrt, 2)} € + Arbeitsmittel ${mittel} €${fort ? ' + Fortbildung ' + fort + ' €' : ''} = ${fmtNum(sum, 2)} €. ${sum > 1230 ? 'Das ist mehr als der Pauschbetrag von 1.230 € → die tatsächlichen Kosten werden angesetzt.' : 'Das liegt unter 1.230 € → das Finanzamt setzt automatisch den Arbeitnehmer-Pauschbetrag von 1.230 € an.'}` };
} };

D.lern.wub = [];

/* ======================= 1 · GRUNDLAGEN DER BERUFSAUSBILDUNG ======================= */
D.lern.wub.push({ id: 'ba', title: '1 · Grundlagen der Berufsausbildung (Blätter 001 bis 006)', html: `
<div class="box">Aufgebaut nach euren Arbeitsblättern. Die Aufgaben darin (Kompetenzchecks) sind mit Lösung enthalten. <b>Zusatz</b> kennzeichnet Wissen, das nicht auf den Blättern steht.</div>

<h4>1.1 Ausbildungsrahmen in der IT (001)</h4>
<p>Seit der Neuordnung 2020 dauert die IT-Ausbildung <b>3 Jahre</b> (Verkürzung oder Verlängerung auf Antrag möglich). Zu Beginn lernen alle gemeinsame <b>Kernqualifikationen</b>, später steigt der Anteil der <b>Fachqualifikationen</b>. Im 3. Jahr arbeitet man zunehmend selbstständig.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>IT-Beruf</th><th>Aufgabenfeld</th></tr></thead><tbody>
<tr><td><b>IT-Systemelektroniker/-in</b></td><td>IT-Infrastruktur, Service und Instandsetzung von IT-Geräten</td></tr>
<tr><td><b>Kaufleute für IT-Systemmanagement</b></td><td>vermarkten IT-Dienstleistungen, entwickeln Kundenkonzepte, beschaffen Hard- und Software, kaufmännische Steuerung</td></tr>
<tr><td><b>Kaufleute für Digitalisierungsmanagement</b></td><td>steuern die Digitalisierung operativer Geschäftsprozesse, um wirtschaftlichen Nutzen zu erzielen</td></tr>
<tr><td><b>Fachinformatiker/-in</b></td><td>vier Fachrichtungen (siehe unten)</td></tr></tbody></table></div>
<div class="scroll"><table class="tbl"><thead><tr><th>Fachrichtung</th><th>Kern</th></tr></thead><tbody>
<tr><td><b>Anwendungsentwicklung</b></td><td>Konzeption und Entwicklung von Softwarelösungen, IT-Sicherheit und Datenschutz, Kundenberatung zu Geschäftsmodellen</td></tr>
<tr><td><b>Systemintegration</b></td><td>Konzeption, Installation und Administration vernetzter IT-Systeme, Kundenberatung, IT-Sicherheit und Systembetreuung</td></tr>
<tr><td><b>Daten- und Prozessanalyse</b> (neu)</td><td>Analyse von Geschäftsprozessen und Datenquellen, Datenqualität und Datenschutz, Optimierung von Geschäftsmodellen</td></tr>
<tr><td><b>Digitale Vernetzung</b> (neu)</td><td>Planung von Vernetzung und Automation (v. a. Produktion), Schnittstellen zu cyber-physischen Systemen, Schutz vor Ausfällen und unerlaubten Zugriffen</td></tr></tbody></table></div>

<p><b>Arbeitsauftrag des Blattes, Antworten:</b></p>
<ul>
<li><b>Ausbildungsordnung:</b> bundeseinheitliche Rechtsverordnung für einen Ausbildungsberuf. Sie legt fest, welche Inhalte und Kompetenzen vermittelt werden (Ausbildungsberufsbild, Ausbildungsrahmenplan mit sachlicher und zeitlicher Gliederung), wie lange die Ausbildung dauert und was geprüft wird. <b>Bedeutung:</b> Grundlage für den betrieblichen Ausbildungsplan und für die Prüfungen.</li>
<li><b>Gestreckte Abschlussprüfung</b> (Zusatz, nach IHK/FIAusbV geprüft): <b>AP1 (Teil 1)</b> im 4. Ausbildungshalbjahr, „Einrichten eines IT-gestützten Arbeitsplatzes“, schriftlich, 90 Minuten, <b>20 %</b> der Gesamtnote. <b>AP2 (Teil 2)</b> am Ende der Ausbildung, <b>80 %</b>. Beispiel Anwendungsentwicklung: Planen und Umsetzen eines Softwareprojekts (betriebliche Projektarbeit, 80 Std., mit Präsentation und Fachgespräch) 50 %, Planen eines Softwareproduktes 10 %, Entwicklung und Umsetzung von Algorithmen 10 %, Wirtschafts- und Sozialkunde (60 Min.) 10 %. In den anderen Fachrichtungen unterscheiden sich die berufsspezifischen Bereiche.</li></ul>

<h4>1.2 Duales System (002)</h4>
<div class="box">Die Berufsausbildung ist durch das <b>Berufsbildungsgesetz (BBiG)</b> geregelt. Sie findet an <b>zwei Lernorten</b> statt (Betrieb und Berufsschule) und ist in über <b>300 anerkannten Berufen</b> möglich. <b>Ziel (§ 1 BBiG):</b> berufliche Handlungsfähigkeit, also Fertigkeiten, Kenntnisse und Fähigkeiten, und der Erwerb der nötigen Berufserfahrung.</div>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>Betrieb</th><th>Berufsschule</th></tr></thead><tbody>
<tr><td><b>Grundlage</b></td><td>Ausbildungsordnung (nach BBiG)</td><td>Rahmenlehrplan mit Lernfeldern, schulisches Curriculum</td></tr>
<tr><td><b>Planung</b></td><td>Ausbildungsplan des Betriebs (was, wann, von wem, wie), Anlage zum Vertrag</td><td>schulische Jahresplanung</td></tr>
<tr><td><b>Vertrag</b></td><td>Berufsausbildungsvertrag: privatrechtlich, schriftlich (§ 4 Abs. 1 BBiG laut Blatt); Mindestinhalte § 11 BBiG</td><td>–</td></tr>
<tr><td><b>Nachweis</b></td><td>Ausbildungsnachweis (Berichtsheft), wird vom Azubi geführt und regelmäßig durchgesehen, bei der Prüfung vorgelegt</td><td>–</td></tr>
<tr><td><b>Aufsicht</b></td><td><b>IHK</b> (bzw. zuständige Stelle)</td><td>Schulleitung bzw. obere Schulaufsichtsbehörde</td></tr></tbody></table></div>
<p><b>Lernfelder:</b> 1 bis 6 für alle IT-Berufe: 1 Unternehmen und eigene Rolle · 2 Arbeitsplätze nach Kundenwunsch ausstatten · 3 Clients in Netzwerke einbinden · 4 Schutzbedarfsanalyse · 5 Software zur Verwaltung von Daten anpassen · 6 Serviceanfragen bearbeiten. Lernfelder 7 bis 9 getrennt für technische und kaufmännische IT-Berufe, 10 bis 13 individuell je Beruf bzw. Fachrichtung (Projektarbeit begleitet die Prüfungsvorbereitung).</p>
<p><b>Beteiligte:</b> <b>Auszubildende</b> (erlernen nach BBiG und Ausbildungsordnung einen anerkannten Beruf) · <b>Ausbildender</b> = der Betrieb, <b>Ausbilder</b> müssen <b>persönlich und fachlich geeignet</b> sein (§§ 28 bis 30 BBiG), nachgewiesen i. d. R. durch die Ausbildereignungsprüfung bei der IHK · <b>Berufsschule</b> · <b>IHK</b> (Ausbildungsberater, berät Betriebe <b>und</b> Azubis).</p>
<p><b>Kompetenzcheck, Lösung:</b></p>
<div class="scroll"><table class="tbl"><thead><tr><th>Aussage</th><th>Lösung</th></tr></thead><tbody>
<tr><td>a) Die duale Berufsausbildung dauert grundsätzlich zwei Jahre.</td><td><b>Falsch</b> (IT-Berufe 3 Jahre, je nach Beruf 2 bis 3,5 Jahre)</td></tr>
<tr><td>b) Rechtsgrundlage ist das BBiG.</td><td><b>Richtig</b></td></tr>
<tr><td>c) Ausbilder kann jeder Mitarbeiter ohne Eignungsprüfung sein.</td><td><b>Falsch</b></td></tr>
<tr><td>d) Ein Ausbilder muss persönlich und fachlich geeignet sein.</td><td><b>Richtig</b> (§§ 28 bis 30)</td></tr>
<tr><td>e) Lernorte sind Betrieb und Berufsschule.</td><td><b>Richtig</b></td></tr>
<tr><td>f) Der Ausbildungsvertrag kann auch mündlich geschlossen werden.</td><td><b>Falsch</b> (schriftlich)</td></tr>
<tr><td>g) Die IHK berät ausschließlich Betriebe, nicht Azubis.</td><td><b>Falsch</b> (beide)</td></tr>
<tr><td>h) Jeder Betrieb erstellt nach der Ausbildungsordnung einen Ausbildungsplan.</td><td><b>Richtig</b></td></tr>
<tr><td>i) Die Berufsschule unterrichtet nach dem Rahmenlehrplan in Lernfeldern.</td><td><b>Richtig</b></td></tr>
<tr><td>j) Die Abschlussprüfung der IHK findet am Ende der Ausbildung statt.</td><td><b>Richtig</b> (bei der gestreckten Prüfung Teil 1 früher, Teil 2 am Ende)</td></tr>
<tr><td>k) Der Unterricht ist in allen IT-Berufen von Anfang bis Ende identisch.</td><td><b>Falsch</b> (erst gemeinsame Kernqualifikationen, dann berufsspezifisch)</td></tr></tbody></table></div>

<h4>1.3 Rechte und Pflichten (003, §§ 13 bis 17 BBiG)</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Pflichten des Ausbildenden = Rechte des Azubi</th><th>Pflichten des Azubi</th></tr></thead><tbody>
<tr><td><b>Ausbildungspflicht:</b> Fertigkeiten, Kenntnisse und Erfahrungen planmäßig vermitteln (§ 14)</td><td><b>Lernpflicht:</b> sich bemühen, das Ausbildungsziel zu erreichen (§ 13)</td></tr>
<tr><td><b>Zeugnispflicht:</b> Zeugnis bei Beendigung (§ 16)</td><td><b>Geheimhaltungspflicht:</b> über Betriebs- und Geschäftsgeheimnisse schweigen</td></tr>
<tr><td><b>Freistellung</b> für Berufsschule, außerbetriebliche Ausbildung und Prüfungen (§§ 14, 15)</td><td><b>Teilnahme</b> an Berufsschule, Ausbildungsmaßnahmen und Prüfungen</td></tr>
<tr><td><b>Weisungsberechtigte Personen</b> benennen</td><td><b>Weisungsgebundenheit:</b> Weisungen folgen</td></tr>
<tr><td><b>Aufsichtspflicht</b> bei Minderjährigen (§ 1631 BGB)</td><td><b>Ordnung</b> der Ausbildungsstätte einhalten</td></tr>
<tr><td><b>Ausbildungsnachweis:</b> kostenfrei aushändigen, Führung überwachen</td><td><b>Ausbildungsnachweis</b> ordnungsgemäß (schriftlich oder digital) führen und vorlegen</td></tr>
<tr><td><b>Ausbildungsmittel</b> kostenfrei bereitstellen</td><td>Ausbildungsmittel und Einrichtungen <b>pfleglich behandeln</b></td></tr>
<tr><td><b>Urlaub</b> gewähren (BUrlG, JArbSchG), möglichst zusammenhängend</td><td><b>Erholungspflicht:</b> im Urlaub keine dem Zweck widersprechende Erwerbstätigkeit (§ 8 BUrlG)</td></tr>
<tr><td><b>Vergütung:</b> angemessen, spätestens am <b>letzten Arbeitstag des Monats</b>, jährlich steigend, nicht unter der Mindestausbildungsvergütung, Tarif geht vor; bei Krankheit <b>6 Wochen</b> weiter, danach Krankengeld (§§ 17, 18)</td><td><b>Benachrichtigungspflicht:</b> bei Fehlen unverzüglich Bescheid geben, bei Krankheit ab dem <b>3. Tag</b> ärztliche Bescheinigung</td></tr>
<tr><td><b>Zweckgebundene Aufgaben:</b> nur Aufgaben, die dem Ausbildungszweck dienen und den körperlichen Kräften angemessen sind (§ 14)</td><td><b>Sorgfältige Ausführung</b> der aufgetragenen Aufgaben</td></tr></tbody></table></div>
<p><b>Weitere Regelungen im BBiG:</b> § 7 Anrechnung beruflicher Vorbildung · § 8 Abkürzung und Verlängerung · §§ 10 bis 12 Vertrag und Ausbilder · <b>§ 20 Probezeit</b> · §§ 21 und 24 Beendigung.</p>

<h4>1.4 Ausbildungsvertrag (004)</h4>
<p>Der Vertrag wird <b>vor Beginn schriftlich</b> geschlossen, von Ausbildendem, Azubi und (bei Minderjährigen) den gesetzlichen Vertretern unterschrieben, ausgehändigt und bei der <b>IHK</b> zur Eintragung ins Verzeichnis der Berufsausbildungsverhältnisse eingereicht. Beizufügen ist der <b>Ausbildungsplan</b>. Vereinbarungen gegen Sinn und Zweck der Ausbildung oder gegen Gesetze sind unzulässig.</p>
<div class="box"><b>Mindestinhalte nach § 11 BBiG:</b> 1. Art, sachliche und zeitliche Gliederung und Ziel · 2. Beginn und Dauer · 3. Maßnahmen außerhalb der Ausbildungsstätte · 4. tägliche Ausbildungszeit · 5. <b>Dauer der Probezeit</b> · 6. Zahlung und Höhe der Vergütung · 7. Dauer des Urlaubs · 8. Voraussetzungen für die Kündigung · 9. Hinweise auf Tarifverträge und Betriebsvereinbarungen · 10. Form des Ausbildungsnachweises</div>
<p><b>Kompetenzcheck Aufgabe 1:</b> Nicht in den Vertrag aufgenommen werden müssen: <b>c)</b> Bescheinigung über die ärztliche Erstuntersuchung (steht im Anhang/ist Voraussetzung, nicht Vertragsinhalt), <b>e)</b> „entspricht dem BBiG und der Ausbildungsordnung“, <b>i)</b> kalkulierte Kosten der Ausbildung. Alle anderen (Beginn, Probezeit, Vergütung, Urlaub, Maßnahme außerhalb, tägliche Zeit) stehen in § 11.</p>
<p><b>Kompetenzcheck Aufgabe 2:</b></p>
<div class="scroll"><table class="tbl"><thead><tr><th>Aussage</th><th>Lösung</th></tr></thead><tbody>
<tr><td>a) Der Vertrag enthält einen Anhang mit Hinweisen zur ärztlichen Untersuchung.</td><td><b>Richtig</b></td></tr>
<tr><td>b) Die Probezeit muss mindestens 1 Monat und darf höchstens 4 Monate betragen.</td><td><b>Richtig</b> (§ 20 BBiG)</td></tr>
<tr><td>c) Nach der Probezeit kann <b>fristlos</b> gekündigt werden, wenn man sich für eine andere Ausbildung entscheidet.</td><td><b>Falsch</b>: der Azubi kann dann mit <b>4 Wochen</b> Frist kündigen (§ 22 Abs. 2 Nr. 2)</td></tr>
<tr><td>d) Der Tätigkeitsnachweis darf nicht in der Ausbildungszeit geführt werden.</td><td><b>Falsch</b> (er wird während der Ausbildung geführt)</td></tr>
<tr><td>e) Vorangegangene Vorbildungen können die Ausbildungszeit verkürzen.</td><td><b>Richtig</b> (§ 7)</td></tr>
<tr><td>f) Eine Verlängerung ist jederzeit ohne Begründung möglich.</td><td><b>Falsch</b> (nur in Ausnahmefällen, wenn nötig für das Ausbildungsziel, auf Antrag, § 8)</td></tr>
<tr><td>g) Die Ausbildung endet immer genau am vereinbarten Termin.</td><td><b>Falsch</b> (endet mit bestandener Abschlussprüfung, ggf. früher; bei Nichtbestehen auf Verlangen Verlängerung)</td></tr>
<tr><td>h) Azubis müssen sich selbst bei der IHK zur Prüfung anmelden.</td><td><b>Falsch</b> (der Ausbildende meldet an)</td></tr>
<tr><td>i) Nach Ende der Ausbildung darf man den Betrieb nicht mehr ohne Vertrag betreten.</td><td><b>Falsch</b> (wer ohne Vereinbarung weiterbeschäftigt wird, hat nach § 24 BBiG ein unbefristetes Arbeitsverhältnis)</td></tr></tbody></table></div>

<h4>Probezeit und Kündigung bei Azubis (Prüfungsthema)</h4>
<div class="scroll"><table class="tbl"><tbody>
<tr><th>Dauer</th><td><b>mindestens 1, höchstens 4 Monate</b> (§ 20 BBiG), steht im Vertrag. Fünf Monate sind nicht erlaubt.</td></tr>
<tr><th>Kündigung in der Probezeit</th><td>von <b>beiden Seiten jederzeit ohne Frist</b> und ohne Angabe von Gründen (§ 22 Abs. 1). Nicht „14 Tage“, das gilt für normale Arbeitsverhältnisse mit Probezeit (2 Wochen).</td></tr>
<tr><th>Nach der Probezeit</th><td>Betrieb: nur <b>fristlos aus wichtigem Grund</b> (innerhalb von 2 Wochen nach Kenntnis). Azubi: mit <b>4 Wochen</b> Frist bei Aufgabe der Ausbildung oder Wechsel des Berufs, sonst ebenfalls aus wichtigem Grund.</td></tr>
<tr><th>Form</th><td><b>schriftlich</b>; nach der Probezeit mit Angabe der Kündigungsgründe (§ 22 Abs. 3)</td></tr>
<tr><th>Zusatz: Unterbrechung</th><td>Wird die Ausbildung in der Probezeit um <b>mehr als ein Drittel</b> der Probezeit unterbrochen (z. B. Krankheit), verlängert sich die Probezeit um diese Zeit. Kürzere Unterbrechungen verlängern nichts.</td></tr></tbody></table></div>

<h4>1.5 Jugendarbeitsschutzgesetz (005)</h4>
<p>Gilt für alle <b>unter 18-Jährigen</b> in Berufsausbildung oder Beschäftigung über zwei Monate außerhalb des Familienhaushalts. Ab 18 gilt das Arbeitszeitgesetz.</p>
<div class="scroll"><table class="tbl"><tbody>
<tr><th>Ärztliche Untersuchung</th><td><b>Erstuntersuchung</b> vor Beginn und <b>Nachuntersuchung nach einem Jahr</b> (§ 32 f.)</td></tr>
<tr><th>Arbeitszeit</th><td>täglich <b>8 Stunden</b> (ausnahmsweise 8,5), <b>40 Stunden</b> pro Woche, <b>5-Tage-Woche</b>. Samstags-, Sonntags-, Feiertags- und Nachtarbeit in IT-Betrieben i. d. R. nicht erlaubt.</td></tr>
<tr><th>Beschäftigungszeit</th><td>nur von <b>6 bis 20 Uhr</b>, in mehrschichtigen Betrieben bis 23 Uhr</td></tr>
<tr><th>Freizeit</th><td>nach der Arbeit mindestens <b>12 Stunden</b></td></tr>
<tr><th>Ruhepausen</th><td><b>30 Minuten</b> bei mehr als 4,5 bis 6 Stunden, <b>60 Minuten</b> bei mehr als 6 Stunden</td></tr>
<tr><th>Urlaub</th><td>unter 16 Jahren <b>30</b> Tage, unter 17 Jahren <b>27</b>, unter 18 Jahren <b>25</b>. Möglichst in den Berufsschulferien; ein Berufsschultag im Urlaub ist kein Urlaubstag.</td></tr>
<tr><th>Berufsschule</th><td>Freistellung, <b>ganztägig einmal pro Woche</b> bei mehr als 5 Unterrichtsstunden (8 Zeitstunden werden angerechnet); <b>am Tag vor der schriftlichen Prüfung</b> frei</td></tr>
<tr><th>Mehrarbeit</th><td>Ausgleich innerhalb der <b>folgenden drei Wochen</b></td></tr>
<tr><th>Ausnahmen</th><td>in Notfällen, wenn kein Ersatz möglich ist (§§ 21, 23)</td></tr>
<tr><th>Betreuung</th><td>Betriebsarzt bzw. Fachkraft für Arbeitssicherheit muss die Jugendlichen betreuen</td></tr></tbody></table></div>
<p><b>Kompetenzcheck, Lösung:</b></p>
<div class="scroll"><table class="tbl"><thead><tr><th>Aussage</th><th>Lösung</th></tr></thead><tbody>
<tr><td>a) Jugendliche müssen nur einmal zur ärztlichen Untersuchung.</td><td><b>Falsch</b> (Erst- und Nachuntersuchung nach 1 Jahr)</td></tr>
<tr><td>b) Eine Probezeit von fünf Monaten ist erlaubt.</td><td><b>Falsch</b> (höchstens 4)</td></tr>
<tr><td>c) In der Probezeit kann jeder mit einer Frist von 14 Tagen kündigen.</td><td><b>Falsch</b> (jederzeit ohne Frist)</td></tr>
<tr><td>d) Die Arbeits- bzw. Ausbildungszeit ist auf 40 Stunden/Woche festgeschrieben.</td><td><b>Richtig</b></td></tr>
<tr><td>e) Die normale Ausbildungszeit kann auch 8,5 Stunden = 42,5 Stunden/Woche betragen.</td><td><b>Falsch</b> (8,5 nur ausnahmsweise, Woche höchstens 40)</td></tr>
<tr><td>f) Für 6 Unterrichtsstunden Berufsschule können einmal pro Woche 8 Zeitstunden gerechnet werden.</td><td><b>Richtig</b></td></tr>
<tr><td>g) Bei einem 8-stündigen Ausbildungstag sind mindestens 30 Minuten Pause hinzuzurechnen.</td><td><b>Falsch</b> (mehr als 6 Stunden = 60 Minuten)</td></tr>
<tr><td>h) Jugendliche in IT-Betrieben können einen Tag pro Woche samstags, sonntags oder feiertags eingesetzt werden.</td><td><b>Falsch</b> (i. d. R. nicht erlaubt)</td></tr>
<tr><td>i) In Notfällen und ohne Alternativen gelten Ausnahmen.</td><td><b>Richtig</b></td></tr>
<tr><td>j) Mehrarbeit wird notiert und am Monatsende ausgeglichen.</td><td><b>Falsch</b> (innerhalb von drei Wochen)</td></tr>
<tr><td>k) Jugendliche müssen mindestens an einem von zwei Berufsschultagen anwesend sein.</td><td><b>Falsch</b> (Berufsschulpflicht besteht an allen Schultagen; freigestellt wird ganztägig nur einmal pro Woche)</td></tr>
<tr><td>l) Gibt es einen Betriebsarzt oder eine Sicherheitsfachkraft, muss er/sie sich besonders um Jugendliche kümmern.</td><td><b>Richtig</b></td></tr>
<tr><td>m) Urlaub nach betrieblichen Regeln, Familien haben in den Ferien Vorrang, Jugendliche außerhalb.</td><td><b>Falsch</b> (Urlaub soll in den Berufsschulferien liegen)</td></tr>
<tr><td>n) Ein 17-jähriger Azubi erhält 25 Urlaubstage, eine 16-jährige 30.</td><td><b>Falsch</b> (17-Jähriger: 25 stimmt, aber die 16-Jährige bekommt 27; 30 gibt es nur unter 16)</td></tr>
<tr><td>o) Azubis sind für Berufsschule und Prüfungen freizustellen, Jugendliche auch am Tag vor der Prüfung.</td><td><b>Richtig</b></td></tr></tbody></table></div>

<h4>1.6 Arbeitsrechte der Arbeitnehmer (006)</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Gesetz / Prinzip</th><th>Kern</th></tr></thead><tbody>
<tr><td><b>Günstigkeitsprinzip</b></td><td>Einzelvertrag ist frei gestaltbar. Tarifvertrag und Betriebsvereinbarung gelten als kollektives Recht. Es gilt immer die für den Arbeitnehmer <b>günstigere</b> Regelung.</td></tr>
<tr><td><b>Arbeitszeitgesetz (ArbZG)</b></td><td>begrenzt tägliche Arbeitszeit, regelt Pausen und Ruhezeiten, gilt nicht für leitende Angestellte und Beamte</td></tr>
<tr><td><b>Teilzeit- und Befristungsgesetz (TzBfG)</b></td><td>Teilzeit und Befristung. Nach <b>mehr als 6 Monaten</b> kann man eine Verringerung der Arbeitszeit verlangen. Befristung braucht i. d. R. einen sachlichen Grund.</td></tr>
<tr><td><b>§ 622 BGB und KSchG</b></td><td>Kündigung schriftlich und fristgerecht. KSchG gilt bei <b>mehr als 10 Vollbeschäftigten</b> (Azubis zählen nicht, Teilzeit anteilig) und nach <b>6 Monaten</b> Betriebszugehörigkeit. Betriebsrat anhören.</td></tr>
<tr><td><b>AGG</b></td><td>verhindert Benachteiligung wegen Rasse/ethnischer Herkunft, Geschlecht, Religion/Weltanschauung, Behinderung, Alter, sexueller Identität (bei Einstellung, Umbesetzung, Kündigung)</td></tr>
<tr><td><b>Mindestlohngesetz (MiLoG)</b></td><td>Mindestlohnkommission legt den Mindestlohn fest, auch eine Mindestausbildungsvergütung gibt es</td></tr>
<tr><td><b>Entgeltfortzahlungsgesetz</b></td><td>bis zu <b>6 Wochen</b> Lohnfortzahlung bei unverschuldeter Krankheit, wenn man dem Betrieb <b>mehr als 5 Wochen</b> angehört (gilt auch für Azubis)</td></tr>
<tr><td><b>BEM</b> (SGB IX, früher § 84 Abs. 2)</td><td>Betriebliches Eingliederungsmanagement bei <b>mehr als 6 Wochen</b> Krankheit (ununterbrochen oder wiederholt) innerhalb eines Jahres: Prüfung, wie der Arbeitsplatz erhalten werden kann</td></tr>
<tr><td><b>Bundesurlaubsgesetz</b></td><td>mindestens <b>24 Werktage</b> (= 20 Arbeitstage bei 5-Tage-Woche). Resturlaub bis 31. März. Krankheitstage sind keine Urlaubstage.</td></tr>
<tr><td><b>Mutterschutzgesetz</b></td><td>besonderer Kündigungsschutz in Schwangerschaft und nach der Geburt. Schutzfrist <b>6 Wochen vor</b> und i. d. R. <b>8 Wochen nach</b> der Entbindung. Mutterschaftsgeld der Krankenkasse, Arbeitgeber stockt bis zum Nettogehalt auf.</td></tr>
<tr><td><b>BEEG</b> (Elternzeit)</td><td>Anspruch jedes Elternteils bis zur Vollendung des <b>3. Lebensjahres</b> des Kindes. Hauptpflichten ruhen, Rückkehranspruch. Elterngeld, ElterngeldPlus, Partnerbonus.</td></tr>
<tr><td><b>Schwerbehindertenrecht (SGB IX)</b></td><td>Arbeitgeber ab 20 Arbeitsplätzen müssen <b>5 %</b> mit Schwerbehinderten besetzen, sonst <b>Ausgleichsabgabe</b>. Zusatzurlaub, besonderer Kündigungsschutz.</td></tr>
<tr><td><b>Kurzarbeit</b></td><td>nicht einseitig anordenbar. Die Arbeitsagentur zahlt <b>67 % oder 60 %</b> des ausgefallenen pauschalierten Nettoentgelts (mit/ohne Kind).</td></tr>
<tr><td><b>Personalakte</b></td><td>Der Mitarbeiter darf sie <b>vollständig einsehen</b>. Zweifelhafte Unterlagen, mit denen er nicht rechnen kann, gehören nicht hinein. Falsches kann entfernt werden, Stellungnahmen können beigefügt werden. Schweigepflicht.</td></tr>
<tr><td><b>Aushangpflichtige Gesetze</b></td><td>müssen jederzeit zugänglich sein (auch im Intranet)</td></tr></tbody></table></div>
<p><b>Arbeitszeitgesetz, Merkzettel des Blattes:</b></p>
<div class="scroll"><table class="tbl"><tbody>
<tr><th>Werktägliche Arbeitszeit</th><td><b>8 Stunden</b></td></tr>
<tr><th>Maximale tägliche Arbeitszeit</th><td><b>10 Stunden</b> (bis 60 Std./Woche), wenn innerhalb von <b>6 Monaten</b> im Schnitt höchstens 8 Stunden täglich gearbeitet wird</td></tr>
<tr><th>Pause bei 8,5 Stunden</th><td><b>30 Minuten</b> (bei mehr als 6 bis 9 Stunden); bei mehr als 9 Stunden mindestens 45 Minuten. Eine Pause zählt erst ab 15 Minuten.</td></tr>
<tr><th>Mindest-Ruhezeit</th><td><b>11 Stunden</b> ununterbrochen zwischen Arbeitsende und -beginn (in Gaststätten, Hotels, Krankenhäusern um 1 Stunde verkürzbar)</td></tr>
<tr><th>Sonntagsarbeit</th><td>grundsätzlich <b>verboten</b>, Ausnahmen z. B. in Krankenhäusern, Gaststätten, Verkehr, mit Ersatzruhetag (Zusatz, steht nicht auf dem Blatt)</td></tr></tbody></table></div>` });

/* ======================= 2 · KÜNDIGEN ======================= */
D.lern.wub.push({ id: 'ku', title: '2 · Kündigen (Kündigungen, Rechtmäßigkeit, Arbeitsgerichtsbarkeit)', html: `
<div class="box">Aufgebaut nach euren drei Blättern „Kündigungen“, „Rechtmäßigkeit von Kündigungen“ und „Arbeitsgerichtsbarkeit“. Aufgaben darin sind mit Lösung enthalten. Bei den Aufgaben gilt: <b>immer mit Angabe der gesetzlichen Grundlage</b>.</div>

<h4>2.1 Beendigung von Arbeitsverhältnissen (Schaubild des Blattes)</h4>
<p>Ein Arbeitsverhältnis endet durch <b>Aufhebungsvertrag</b>, durch <b>Fristablauf</b> (Befristung) oder durch <b>Kündigung</b>.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Kündigungsart</th><th>Merkmale</th></tr></thead><tbody>
<tr><td><b>Ordentliche Kündigung</b></td><td>ohne Angabe von Gründen nötig (wenn kein Kündigungsschutz), mit <b>gesetzlichen Kündigungsfristen</b></td></tr>
<tr><td><b>Außerordentliche Kündigung</b> (§ 626 BGB)</td><td>„fristlose Kündigung“, sofort wirksam, nur aus <b>wichtigem Grund</b>, innerhalb von <b>2 Wochen</b> ab Kenntnis der Tatsachen</td></tr>
<tr><td><b>Änderungskündigung</b> (§ 2 KSchG)</td><td>Kündigung des Arbeitsvertrags <b>plus</b> Angebot eines neuen Vertrags mit geänderten Bedingungen. Der Arbeitnehmer kann das Angebot <b>unter Vorbehalt</b> annehmen und die Änderung gerichtlich prüfen lassen.</td></tr></tbody></table></div>
<p><b>Form:</b> Schriftform ist zwingend (§ 623 BGB), die <b>elektronische Form ist ausgeschlossen</b> (also keine E-Mail, kein WhatsApp). Das gilt auch für den Aufhebungsvertrag.</p>

<h4>2.2 Kündigungsschutz bei ordentlicher Kündigung</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Art</th><th>Inhalt</th></tr></thead><tbody>
<tr><td><b>Allgemeiner Kündigungsschutz</b> (§ 1 KSchG)</td><td>gilt, wenn das Arbeitsverhältnis <b>länger als 6 Monate</b> ohne Unterbrechung besteht (Mindestbeschäftigungszeit) und der Betrieb mehr als 10 Vollbeschäftigte hat. Die Kündigung ist <b>unwirksam</b>, wenn sie <b>sozial ungerechtfertigt</b> ist.</td></tr>
<tr><td><b>Besonderer Kündigungsschutz</b></td><td>Betriebsratsmitglieder · Schwerbehinderte · werdende Mütter · Auszubildende · Datenschutzbeauftragte</td></tr></tbody></table></div>
<p>Sozial gerechtfertigt ist die Kündigung nur bei einem dieser <b>drei Gründe</b> (§ 1 Abs. 2 KSchG):</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Grund</th><th>Gemeint ist</th><th>Voraussetzung</th><th>Beispiel</th></tr></thead><tbody>
<tr><td><b>personenbedingt</b></td><td>Der AN kann die Arbeit aus Gründen in seiner Person nicht (mehr) leisten, ohne Schuld</td><td>negative Prognose, Interessenabwägung</td><td>lang andauernde Krankheit ohne Besserung</td></tr>
<tr><td><b>verhaltensbedingt</b></td><td>Pflichtverletzung, die der AN steuern kann</td><td><b>Abmahnung</b></td><td>wiederholtes Zuspätkommen, Verstoß gegen Arbeitsschutz</td></tr>
<tr><td><b>betriebsbedingt</b></td><td>dringende betriebliche Erfordernisse, der Arbeitsplatz fällt weg</td><td><b>Sozialauswahl</b></td><td>Umsatzrückgang, Personalabbau</td></tr></tbody></table></div>

<h4>2.3 Gesetzliche Grundlagen (Blatt „Kündigungen“, Abschnitte 5 und 6)</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Norm</th><th>Inhalt</th></tr></thead><tbody>
<tr><td><b>§ 622 BGB</b></td><td>Grundfrist <b>4 Wochen zum 15. oder Monatsende</b>. Bei <b>Kündigung durch den Arbeitgeber</b> gestaffelt länger: von <b>1 Monat (ab 2 Jahren)</b> bis <b>7 Monate (ab 20 Jahren)</b> zum Monatsende. In der <b>Probezeit</b> (höchstens 6 Monate) <b>2 Wochen</b>.</td></tr>
<tr><td><b>§ 623 BGB</b></td><td>Kündigung und Aufhebungsvertrag nur <b>schriftlich</b>, elektronische Form ausgeschlossen</td></tr>
<tr><td><b>§ 626 BGB</b></td><td>fristlose Kündigung aus wichtigem Grund, wenn die Fortsetzung <b>nicht zumutbar</b> ist. Nur innerhalb von <b>2 Wochen</b> ab Kenntnis der maßgebenden Tatsachen.</td></tr>
<tr><td><b>§ 1 KSchG</b></td><td>Kündigung nach mehr als 6 Monaten ist unwirksam, wenn sie sozial ungerechtfertigt ist (Person, Verhalten, dringende betriebliche Erfordernisse). Bei betriebsbedingter Kündigung <b>soziale Auswahl</b>: Betriebszugehörigkeit, Lebensalter, Unterhaltspflichten, Schwerbehinderung.</td></tr>
<tr><td><b>§ 2 KSchG</b></td><td>Änderungskündigung, Annahme unter Vorbehalt möglich</td></tr>
<tr><td><b>§ 102 BetrVG</b></td><td>Der Betriebsrat ist <b>vor jeder Kündigung zu hören</b>, sonst ist die Kündigung <b>unwirksam</b>. Er kann einer ordentlichen Kündigung widersprechen, z. B. wenn soziale Gesichtspunkte nicht ausreichend berücksichtigt wurden oder eine Weiterbeschäftigung möglich ist.</td></tr>
<tr><td><b>§ 38 SGB III</b></td><td>Wer vom Ende des Arbeits- oder Ausbildungsverhältnisses weiß, muss sich <b>spätestens 3 Monate vorher</b> bei der Agentur für Arbeit <b>arbeitsuchend melden</b>. Liegen weniger als 3 Monate zwischen Kenntnis und Ende: <b>innerhalb von 3 Tagen</b>.</td></tr></tbody></table></div>
<div class="box"><b>Zusatz (nicht auf dem Blatt):</b> Gegen eine Kündigung muss man <b>innerhalb von 3 Wochen nach Zugang</b> der schriftlichen Kündigung Kündigungsschutzklage beim Arbeitsgericht erheben (§ 4 KSchG).</div>

<h4>2.4 Aufgabe: Sozialauswahl mit Punkteschema</h4>
<p>Betriebsvereinbarung der JIKU IT-Solutions GmbH: Gekündigt wird, wen die Kündigung <b>am wenigsten hart</b> trifft, also wer die <b>wenigsten Punkte</b> hat. Kriterien: Lebensalter, Betriebszugehörigkeit, Unterhaltspflichten, Schwerbehinderung.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Kriterium</th><th>Punkte</th></tr></thead><tbody>
<tr><td>Alter</td><td>1 Punkt je vollendetes Lebensjahr, <b>höchstens 55</b></td></tr>
<tr><td>Betriebszugehörigkeit</td><td>bis 10 Jahre: 1 Punkt je Jahr · ab dem 11. Jahr: 2 Punkte je Jahr · <b>höchstens 70</b> · nur Zeiten <b>bis zum vollendeten 55. Lebensjahr</b></td></tr>
<tr><td>Unterhaltspflichten</td><td>je unterhaltsberechtigtem Kind <b>4</b> · verheiratet <b>8</b></td></tr>
<tr><td>Erwerbsminderung</td><td>Schwerbehinderung bis 50 %: <b>5</b> · über 50 %: je 10 % Erwerbsminderung 1 Punkt</td></tr></tbody></table></div>
<p><b>Lösung der Aufgabe (vier Mitarbeiterinnen):</b></p>
<div class="scroll"><table class="tbl"><thead><tr><th>Name</th><th>Alter</th><th>Betriebszugehörigkeit</th><th>Unterhalt</th><th>Summe</th></tr></thead><tbody>
<tr><td>Karola Klein (44 J., 17 Jahre, verheiratet, 2 Kinder)</td><td>44</td><td>10 + 7 · 2 = 24</td><td>8 + 2 · 4 = 16</td><td><b>84</b></td></tr>
<tr><td>Amalia Pfeifer (57 J., 2 Jahre, geschieden, 3 Kinder)</td><td>55 (Deckel)</td><td>0 (eingetreten mit 55, danach zählt nichts mehr)</td><td>3 · 4 = 12</td><td><b>67</b></td></tr>
<tr><td>Gundula Langer (49 J., 4 Monate, ledig, 3 Kinder)</td><td>49</td><td>0 (noch kein vollendetes Jahr)</td><td>3 · 4 = 12</td><td><b>61</b></td></tr>
<tr><td>Sophie Buchmann (34 J., 8 Jahre, verheiratet, kinderlos)</td><td>34</td><td>8</td><td>8</td><td><b>50</b></td></tr></tbody></table></div>
<p><b>Ergebnis nach dem Punkteschema: Sophie Buchmann (50 Punkte)</b> wird gekündigt, denn sie hat die niedrigste Punktzahl und ist am wenigsten schutzbedürftig.</p>
<div class="warn"><b>Aufgepasst bei Gundula Langer:</b> Sie ist erst <b>4 Monate</b> im Betrieb, das Kündigungsschutzgesetz gilt für sie noch nicht (Wartezeit 6 Monate). Rechtlich könnte man sie ohne Sozialauswahl kündigen, nur Form, Frist und Betriebsrat müssen stimmen. Welche Lösung euer Lehrer erwartet (nach Punkten Buchmann, oder mit diesem Hinweis Langer), kann ich nicht wissen. Notiere beides und begründe, dann bist du auf jeden Fall abgesichert.</div>
<p class="muted">Im Rechentrainer („Sozialauswahl“) und im Probetest übst du das mit zufälligen Personen.</p>

<h4>2.5 Aufgabe: Abmahnung</h4>
<div class="box"><b>Funktionen der Abmahnung:</b> <b>Rüge</b> (das Fehlverhalten wird beanstandet) · <b>Dokumentation/Hinweis</b> (die Pflichtverletzung wird konkret festgehalten) · <b>Warnung</b> (bei Wiederholung drohen arbeitsrechtliche Folgen bis zur Kündigung). Ohne Abmahnung ist eine verhaltensbedingte Kündigung meist unwirksam.</div>
<p><b>Bestandteile:</b> Absender und Datum · Empfänger mit Anschrift · Betreff „Abmahnung“ · <b>genaue Beschreibung</b> des Verhaltens (Datum, Uhrzeit, Dauer) · die verletzte <b>Pflicht</b> (vereinbarter Arbeitsbeginn) · <b>Aufforderung</b> zu vertragsgemäßem Verhalten · <b>Androhung</b> von Konsequenzen bis zur Kündigung · Hinweis auf Aufnahme in die <b>Personalakte</b> · Unterschrift.</p>
<p><b>Auswertung des Zeiterfassungs-Auszugs</b> (vereinbart 07:00 Uhr, ohne Gleitzeit): Zu spät war Sarah Klein am <b>Dienstag, 2. Juni</b> (07:20, 20 Minuten), am <b>Mittwoch, 3. Juni</b> (08:15, 1 Stunde 15 Minuten) und am <b>Mittwoch, 10. Juni</b> (07:30, 30 Minuten). Am 1., 4. und 8. Juni war sie 5 Minuten früher da, am 5. und 9. Juni pünktlich. Das sind drei Verspätungen in acht Arbeitstagen.</p>
<div class="scroll"><div class="sol" style="margin:6px 0">
<p><b>Betreff: Abmahnung wegen wiederholten Zuspätkommens</b><br>
Sehr geehrte Frau Klein, (Pers.-Nr. 345, Schulweg 9, 70771 Leinfelden-Echterdingen)</p>
<p>Ihr Arbeitsbeginn ist vertraglich auf 07:00 Uhr festgelegt, Gleitzeit besteht nicht. Wir stellen fest, dass Sie diese Pflicht wiederholt verletzt haben:</p>
<p>Dienstag, 2. Juni 20xx: Arbeitsbeginn 07:20 Uhr (20 Minuten zu spät)<br>Mittwoch, 3. Juni 20xx: Arbeitsbeginn 08:15 Uhr (1 Stunde 15 Minuten zu spät)<br>Mittwoch, 10. Juni 20xx: Arbeitsbeginn 07:30 Uhr (30 Minuten zu spät)</p>
<p>Wir <b>rügen</b> dieses Verhalten ausdrücklich. Wir fordern Sie auf, künftig pünktlich um 07:00 Uhr zu erscheinen. Sollten Sie erneut zu spät kommen, müssen Sie mit arbeitsrechtlichen Konsequenzen bis hin zur <b>Kündigung</b> Ihres Arbeitsverhältnisses rechnen. Diese Abmahnung wird zu Ihrer Personalakte genommen. Sie haben das Recht, eine Stellungnahme abzugeben.</p>
<p>Mit freundlichen Grüßen, Ort, Datum, Unterschrift der Personalabteilung</p></div></div>

<h4>2.6 Rechtmäßigkeit von Kündigungen: die vier Fälle</h4>
<p>Prüfreihenfolge: Form (§ 623) · Betriebsrat (§ 102 BetrVG) · Frist (§ 622) · Sonderkündigungsschutz · gilt das KSchG (§ 1: mehr als 6 Monate)? · wenn ja: Grund nach § 1 Abs. 2.</p>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>Eva T.</th><th>Mehmet A.</th><th>Büsra P.</th><th>Marcel S.</th></tr></thead><tbody>
<tr><td><b>Person</b></td><td>43, verheiratet, 3 Kinder, 8 Jahre Verkäuferin, gute Leistung, schon zweimal über 8 Wochen krank, keine Besserung in Sicht</td><td>59, verheiratet, 2 Kinder, 28 Jahre Fachlagerist, zufriedenstellend, Probleme mit der Digitalisierung</td><td>22, ledig, alleinerziehend, 1 Kind, 5 Monate Sekretärin, sehr gute Leistung, unauffällig</td><td>30, ledig, 7 Jahre Chemielaborant, durchschnittlich, bereits <b>eine Abmahnung</b> wegen Arbeitsschutzverstoß</td></tr>
<tr><td><b>Möglicher Anlass</b></td><td>lange und häufige Krankheit</td><td>mangelnde Kenntnisse bei der Digitalisierung (Überforderung)</td><td>keiner erkennbar</td><td>erneuter Verstoß gegen Arbeitsschutzmaßnahmen</td></tr>
<tr><td><b>Grund nach § 1 (2) KSchG</b></td><td><b>personenbedingt</b></td><td><b>personenbedingt</b> (Fähigkeiten), keine Pflichtverletzung, also nicht verhaltensbedingt</td><td>keiner nötig</td><td><b>verhaltensbedingt</b></td></tr>
<tr><td><b>KSchG anwendbar?</b></td><td><b>Ja</b> (8 Jahre, bei mehr als 10 Beschäftigten)</td><td><b>Ja</b> (28 Jahre)</td><td><b>Nein</b>, erst 5 Monate (Wartezeit 6 Monate)</td><td><b>Ja</b> (7 Jahre)</td></tr>
<tr><td><b>Kündigung gerechtfertigt?</b></td><td><b>Möglich</b>: bei dauerhafter Krankheit mit negativer Prognose und erheblicher Belastung des Betriebs. Sorgfältig prüfen (Interessenabwägung, BEM). Frist: 3 Monate zum Monatsende.</td><td><b>Eher nein</b>: Leistungen zufriedenstellend, mildere Mittel (Schulung, Weiterbildung) nicht ausgeschöpft, sehr lange Betriebszugehörigkeit, hohes Alter. Frist wäre 7 Monate.</td><td><b>Ja, rechtlich möglich</b>: ohne Angabe von Gründen, nur Form (schriftlich), Frist und ggf. Betriebsrat. Aber: kein Sonderkündigungsschutz (nicht schwanger), keine Diskriminierung (AGG).</td><td><b>Nein, solange nichts Neues passiert</b>: Wegen der alten, abgemahnten Sache nicht. Bei <b>erneutem gleichartigen Verstoß</b> nach der Abmahnung ja, gerade bei Arbeitsschutz. Frist 2 Monate.</td></tr></tbody></table></div>
<p class="muted">Allen Fällen gemeinsam: Schriftform, Betriebsrat anhören, Frist nach § 622 beachten. Die Lösungen sind meine Begründung. Ob euer Lehrer andere Schwerpunkte setzt, weiß ich nicht.</p>

<p><b>Weitere Fallfragen, Lösung:</b></p>
<p><b>2) Einmonatige Probezeit nur vergütet, wenn ein endgültiger Vertrag zustande kommt. Rechtens?</b> <b>Nein.</b> Die Probezeit ist <b>Teil des Arbeitsverhältnisses</b>, nicht ein Vorspiel. Für geleistete Arbeit besteht <b>Anspruch auf Vergütung</b> (§ 611a BGB), mindestens in Höhe des Mindestlohns (MiLoG). Eine Abrede, die die Vergütung vom späteren Vertragsabschluss abhängig macht, ist <b>unwirksam</b>.</p>
<p><b>3) Chiara ist im 3. Monat der Probezeit zwei Wochen krank, der Chef will die Probezeit um zwei Wochen verlängern. Rechtens?</b> <b>Nein.</b> Die Probezeit endet mit der vereinbarten Dauer (höchstens 6 Monate, § 622 Abs. 3 BGB). Krankheit verlängert sie <b>nicht automatisch</b>; eine Verlängerung geht nur im gegenseitigen Einvernehmen und insgesamt höchstens bis 6 Monate. <b>Zusatz:</b> Wäre Chiara <b>Auszubildende</b>, verlängert sich die Probezeit nur, wenn die Unterbrechung mehr als ein Drittel der Probezeit beträgt (§ 20 BBiG). Zwei Wochen sind bei einer 4-monatigen Probezeit weniger als ein Drittel, also keine Verlängerung.</p>

<h4>2.7 Arbeitsgerichtsbarkeit</h4>
<p><b>Aufbau</b> (eigenständig, unabhängig von der Zivilgerichtsbarkeit, drei Instanzen):</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Instanz</th><th>Gericht</th><th>Spruchkörper</th><th>Rechtsmittel dorthin</th></tr></thead><tbody>
<tr><td>1.</td><td><b>Arbeitsgericht</b></td><td><b>Kammer</b>: 1 Berufsrichter + je 1 ehrenamtlicher Richter von Arbeitgeber- und Arbeitnehmerseite</td><td>–</td></tr>
<tr><td>2.</td><td><b>Landesarbeitsgericht</b></td><td><b>Kammer</b> (wie oben)</td><td><b>Berufung</b> und <b>Beschwerde</b></td></tr>
<tr><td>3.</td><td><b>Bundesarbeitsgericht</b> (höchste Instanz, einer der fünf obersten Gerichtshöfe des Bundes)</td><td><b>Senat</b>: 3 Berufsrichter (Vorsitzender + 2 Beisitzer) + 2 ehrenamtliche Richter</td><td><b>Revision</b> und <b>Rechtsbeschwerde</b></td></tr></tbody></table></div>
<div class="scroll"><table class="tbl"><thead><tr><th>Urteilsverfahren</th><th>Beschlussverfahren</th></tr></thead><tbody><tr>
<td>Parteien müssen die entscheidungserheblichen <b>Tatsachen selbst vortragen</b> und beweisen (wie im Zivilprozess). Es geht um Ansprüche und Streitfragen aus einem bestehenden Arbeitsverhältnis, auch um Zustandekommen und Beendigung.</td>
<td>Das Gericht <b>ermittelt den Sachverhalt von Amts wegen</b> (<b>Amtsermittlung</b>). Richtig u. a. für Angelegenheiten aus dem <b>Betriebsverfassungsgesetz</b>, Sprecherausschussgesetz und den Mitbestimmungsgesetzen.</td></tr></tbody></table></div>
<p><b>Typische Streitfälle:</b> Kündigungsschutzklage, Wirksamkeit einer Befristung, Anfechtung eines Aufhebungsvertrags · Lohn, Gehalt, Gratifikationen · Urlaub und Urlaubsgeld · Zeugniserteilung und -berichtigung · Arbeitspapiere · Entfernung von Abmahnungen, Betriebsrente · Wettbewerbsverbote.</p>
<p><b>Ablauf:</b> Wenige Wochen nach der Klage folgt im Urteilsverfahren eine <b>Güteverhandlung</b>, bei der <b>nur der Berufsrichter</b> anwesend ist. Ziel: Beschleunigung und eine <b>gütliche Einigung</b>. Gelingt sie nicht, folgt die <b>Kammerverhandlung</b> mit den ehrenamtlichen Richtern, die <b>gleiches Stimmrecht</b> haben. Das Gericht soll im ganzen Verfahren auf eine Einigung hinwirken.</p>
<p><b>Berufung zum Landesarbeitsgericht</b> ist möglich, wenn das Arbeitsgericht sie zugelassen hat (z. B. grundsätzliche Bedeutung), wenn die unterlegene Partei um <b>mehr als 600 Euro</b> beschwert ist oder bei Streit über das Bestehen, Nichtbestehen oder die <b>Kündigung</b> eines Arbeitsverhältnisses. Beim Beschlussverfahren geht <b>Beschwerde</b> ohne weitere Voraussetzungen. Das LAG verhandelt <b>neu in tatsächlicher und rechtlicher Hinsicht</b>, neue Tatsachen sind mit Einschränkungen möglich.</p>
<p><b>Revision / Rechtsbeschwerde zum BAG</b> nur, wenn das LAG sie <b>zugelassen</b> hat (z. B. grundsätzliche Bedeutung). Sonst <b>Nichtzulassungsbeschwerde</b> beim BAG. Das BAG prüft <b>nur auf Rechtsfehler</b>, auf Grundlage des vom LAG festgestellten Sachverhalts, <b>keine neuen Tatsachen</b> (wenige Ausnahmen). Reicht der Sachverhalt nicht aus, wird das Urteil aufgehoben und an das LAG <b>zurückverwiesen</b>. Weitere Aufgaben des BAG: <b>Einheitlichkeit der Rechtsprechung</b> wahren und das <b>Recht fortbilden</b> (z. B. Arbeitskampfrecht).</p>
<p><b>Prozessvertretung:</b> vor dem Arbeitsgericht selbst, durch einen Rechtsanwalt, Verbandsvertreter (Arbeitgeberverband, Gewerkschaft) oder sonstigen Bevollmächtigten. <b>Vor dem LAG und BAG Vertretungszwang</b> durch Rechtsanwalt oder Verbands-/Gewerkschaftsvertreter.</p>
<p><b>Aufgaben des Blattes, Lösung:</b> 1 b · 2 c · 3 a · 4 b · 5 b · 6 b · 7 c · 8 b · 9 c · 10 b</p>` });

/* ======================= 3 · GEHALT ======================= */
D.lern.wub.push({ id: 'ge', title: '3 · Gehalt (Lohn und Gehalt, Was bleibt vom Lohn?)', html: `
<div class="warn"><b>Zwei Zahlenwelten, bitte merken:</b> Euer Arbeitsblatt rechnet mit den <b>Sätzen von 2024</b> (Zusatzbeitrag 1,7 %, Pflege 3,4 %, Arbeitslosenversicherung 2,4 %). Heute gelten andere Sätze (2026). Ich zeige beides nebeneinander. <b>Im Test gelten die Zahlen, die in der Aufgabe oder auf eurem Blatt stehen.</b> Der Rechner unten kann zwischen beiden Sätzen umschalten.</div>

<h4>3.1 Formen der Entlohnung (Schaubild des Blattes)</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Entgeltform</th><th>Unterformen und Beispiele</th></tr></thead><tbody>
<tr><td><b>Zeitentgelt</b></td><td><b>Lohn</b> für Arbeiter, abhängig von den geleisteten <b>Stunden</b> · <b>Gehalt</b> für Angestellte für einen Zeitraum, z. B. Monat</td></tr>
<tr><td><b>Leistungsentgelt</b></td><td><b>Akkordlohn</b> (Stückakkord, Zeitakkord) · <b>Provisionen</b> (Umsatzprovision, Abschlussprovision) · <b>Prämien</b> (Qualitäts-, Einspar-, Anerkennungsprämie)</td></tr>
<tr><td><b>Zulagen</b></td><td><b>Erschwernis-, Sonntags-, Feiertags-, Nachtzulagen</b> · Leistungszulagen · <b>Funktionszulagen</b> (z. B. Übernahme der Sicherheitsbeauftragten-Funktion) · <b>Sozialzulagen</b> (Familien-, Kinder-, Orts-, Haushaltszulagen)</td></tr>
<tr><td><b>Beteiligungen</b></td><td><b>Umsatz- und Gewinnbeteiligung</b> · <b>Kapitalbeteiligung</b> (z. B. Aktienoptionen)</td></tr>
<tr><td><b>Zusatzleistungen</b></td><td><b>Vermögenswirksame Leistungen</b> (z. B. Zuschuss zum Bausparvertrag) · Beitrag zur <b>betrieblichen Altersvorsorge</b> · <b>Sachbezüge</b> (Firmenwagen, Arbeitskleidung, Betriebsverpflegung, Werkswohnung)</td></tr></tbody></table></div>
<p class="muted">Rechenbeispiel Zeitakkord (Zusatz): Akkordrichtsatz 18 €/h → Minutenfaktor 0,30 €; Vorgabezeit 6 Minuten je Stück → 1,80 € je Stück; 90 Stück → 162 €.</p>

<h4>3.2 Ausbildungsvergütung und Teilzeitausbildung</h4>
<ul>
<li>Die Höhe wird zwischen Betrieb und Azubi <b>individuell vereinbart</b>, wenn kein Tarifvertrag oder keine Betriebsvereinbarung gilt. Sie muss Gesetzen und dem Grundgesetz entsprechen.</li>
<li><b>§ 17 BBiG:</b> Die Vergütung muss <b>angemessen</b> sein und <b>mindestens jährlich ansteigen</b>. <b>Mehrarbeit</b> ist besonders zu vergüten.</li>
<li><b>Mindestausbildungsvergütung</b> (Recherche-Aufgabe des Blattes): Das Blatt nennt <b>620 €</b> für das 1. Jahr bis 2023. Für einen <b>Ausbildungsbeginn 2026</b> gilt: 1. Jahr <b>724 €</b>, 2. Jahr <b>854 €</b>, 3. Jahr <b>977 €</b>, 4. Jahr <b>1.014 €</b> pro Monat. IT-Berufe liegen i. d. R. deutlich darüber.</li>
<li>Abgezogen werden <b>Lohn-, Kirchensteuer und Soli</b> (nur wenn Freigrenzen überschritten sind bzw. bei Kirchenzugehörigkeit) sowie <b>Kranken-, Pflege-, Renten-, Arbeitslosenversicherung</b>. Der Arbeitgeber beteiligt sich anteilig und überweist alles. Die <b>Unfallversicherung</b> bei der Berufsgenossenschaft trägt der <b>Betrieb allein</b>.</li>
<li>Die Sozialleistungsträger sind <b>Körperschaften des öffentlichen Rechts mit Selbstverwaltung</b> (SGB III und IV), keine staatlichen Einrichtungen. Der Mitarbeiter muss dem Arbeitgeber seine Krankenkasse und seine Rentenversicherung mitteilen.</li>
<li><b>Teilzeitausbildung (§ 8 BBiG):</b> mit Begründung möglich, v. a. für <b>Alleinerziehende, junge Eltern</b> oder bei Pflege in der Familie. Gesamtzeit (Schule + Betrieb) <b>20 bis 30 Wochenstunden</b>. Unter 25 Wochenstunden kann man wählen, ob sich die Ausbildung verlängert. Antrag <b>gemeinsam mit dem Ausbildenden bei der IHK</b>. Hilfen: <b>Berufsausbildungsbeihilfe</b> (Agentur für Arbeit), Kindergeld (Familienkasse).</li></ul>

<h4>3.3 Zusammensetzung der Lohn- und Gehaltsabrechnung</h4>
<p>Der Arbeitgeber muss <b>monatlich eine Abrechnung ausstellen</b> (§ 108 GewO). Sie ist ein wichtiges steuerrechtliches Dokument und muss korrekt sein. Aufbewahrung in der Regel <b>6 Jahre</b> (§ 41 EStG).</p>
<div class="box"><b>Vorgehen in 5 Schritten:</b> 1. Bruttogehalt notieren · 2. Steuern und Sozialversicherungsbeiträge berechnen · 3. Nettogehalt ermitteln · 4. weitere Abzüge und Zuschüsse berechnen · 5. Auszahlungsbetrag ermitteln</div>
<div class="scroll"><table class="tbl"><thead><tr><th>Nr.</th><th>Bereich auf der Abrechnung</th></tr></thead><tbody>
<tr><td>1</td><td><b>Daten des Arbeitnehmers:</b> Name, Geburtsdatum, Datum des Beschäftigungsbeginns</td></tr>
<tr><td>2</td><td><b>Steuerklasse, Steuer-ID, Steuerfreibeträge</b>, Sozialversicherungsnummer, Abrechnungszeitraum</td></tr>
<tr><td>3</td><td><b>Anschrift</b> des Arbeitgebers und Arbeitnehmers</td></tr>
<tr><td>4</td><td><b>Bruttoverdienst</b> (u. a. Weihnachtsgeld, Urlaubsgeld, VL, Abfindungen, Leistungsprämie, Überstundenzuschläge)</td></tr>
<tr><td>5</td><td><b>Steuer- und Sozialversicherungsbeiträge</b></td></tr>
<tr><td>6</td><td><b>Nettoverdienst</b></td></tr>
<tr><td>7</td><td><b>Abzüge und Zuschüsse zum Nettoverdienst</b> (z. B. Arbeitgeberzuschuss zur freiwilligen Krankenversicherung)</td></tr>
<tr><td>8</td><td><b>Auszahlungsbetrag</b></td></tr>
<tr><td>9</td><td><b>Abgelaufene Jahreswerte</b> (alle Brutto-Beträge und Abzüge im laufenden Abrechnungsjahr bisher)</td></tr></tbody></table></div>

<h4>3.4 Steuerklassen, Kirchensteuer, Soli</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Klasse</th><th>Situation</th><th>Mtl. Freibetrag</th><th>Jährl. Freibetrag (2026)</th></tr></thead><tbody>
<tr><td><b>1</b></td><td>ledig</td><td>1.029 €</td><td>12.348 € (Grundfreibetrag)</td></tr>
<tr><td><b>2</b></td><td>alleinerziehend</td><td>1.384 €</td><td>16.608 € = 12.348 € + <b>Entlastungsbetrag 4.260 €</b> (+ 240 € je weiteres Kind)</td></tr>
<tr><td><b>3</b></td><td>verheiratet, <b>höheres</b> Gehalt als Ehepartner</td><td>2.058 €</td><td>24.696 € (doppelter Grundfreibetrag)</td></tr>
<tr><td><b>4</b></td><td>verheiratet, <b>ähnliches</b> Gehalt wie Ehepartner</td><td>1.029 €</td><td>12.348 € je Partner</td></tr>
<tr><td><b>5</b></td><td>verheiratet, <b>niedrigeres</b> Gehalt als Ehepartner</td><td>0 €</td><td>0 € (Grundfreibetrag steckt in Klasse 3 des Partners)</td></tr>
<tr><td><b>6</b></td><td>Neben- und Zweitjobs (kein Minijob)</td><td>0 €</td><td>0 € (kein Grundfreibetrag, höchster Abzug)</td></tr></tbody></table></div>
<p class="muted">Die Freibeträge sind eine Recherche (Stand 2026). Euer Blatt nennt als Steuerfreibetrag noch 10.347 € (Stand 2022). Das Lohnsteuer-Ergebnis in Aufgaben wird vorgegeben (aus der Lohnsteuertabelle), du musst es nicht berechnen.</p>
<ul>
<li><b>Lohnsteuer:</b> abhängig vom Bruttobetrag und der Steuerklasse. Der Arbeitgeber überweist sie ans <b>Finanzamt</b>. Eingangssteuersatz 14 %, Spitzensteuersatz 42 % (laut Blatt ab 66.760 € Jahresgehalt, Stand 2024), Höchststeuersatz 45 % (laut Blatt ab 277.826 € zu versteuerndem Einkommen).</li>
<li><b>Kirchensteuer:</b> nur für Kirchenmitglieder, Prozentsatz der <b>Lohnsteuer</b>: <b>9 %</b> in NRW und den meisten Ländern, <b>8 %</b> in Bayern (und Baden-Württemberg).</li>
<li><b>Solidaritätszuschlag:</b> <b>5,5 %</b> der Lohn- bzw. Einkommensteuer. Seit 2021 zahlen ihn nur noch Hochverdiener: laut Blatt erst ab einer monatlichen Lohnsteuer von <b>1.461 €</b>, in Klasse 1 also ab einem Monatsgehalt von <b>6.647 €</b>. Für Azubis und normale Gehälter ist er <b>0</b>.</li></ul>

<h4>3.5 Sozialversicherung: Sätze</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Versicherung</th><th>Gesamt laut Blatt (2024)</th><th>AN-Anteil laut Blatt</th><th>Gesamt 2026</th><th>AN-Anteil 2026</th></tr></thead><tbody>
<tr><td><b>Kranken</b></td><td>14,6 % + Zusatzbeitrag (Ø 1,7 %)</td><td>7,3 % + ½ Zusatz = <b>8,15 %</b></td><td>14,6 % + Zusatz (Ø 2,9 %)</td><td>7,3 % + ½ Zusatz = <b>8,75 %</b></td></tr>
<tr><td><b>Pflege</b></td><td>3,4 %</td><td>1,7 %, <b>kinderlos ab 23: + 0,6 % = 2,3 %</b></td><td>3,6 %</td><td>1,8 %, kinderlos 2,4 %</td></tr>
<tr><td><b>Renten</b></td><td>18,6 %</td><td><b>9,3 %</b></td><td>18,6 %</td><td><b>9,3 %</b></td></tr>
<tr><td><b>Arbeitslosen</b></td><td>2,4 % (!)</td><td>1,2 %</td><td>2,6 %</td><td><b>1,3 %</b></td></tr>
<tr><td><b>Unfall</b></td><td colspan="4">zahlt <b>allein der Arbeitgeber</b> (Berufsgenossenschaft)</td></tr></tbody></table></div>
<p>Den <b>Zuschlag für Kinderlose</b> (0,6 %) zahlt der Arbeitnehmer <b>allein</b>, der Arbeitgeber zahlt auch bei Kinderlosen nur seine Hälfte des Grundsatzes. Auch der <b>Zusatzbeitrag</b> der Krankenkasse wird je zur Hälfte getragen.</p>
<div class="warn"><b>Widerspruch im Blatt „Was bleibt vom Lohn?“:</b> In der Satz-Tabelle steht für die Arbeitslosenversicherung <b>2,4 %</b> (AN 1,2 %). Das ist der Satz bis 2022. Die <b>Musterlösung</b> des Beispiels (Netto 1.649,25 €) kommt nur heraus, wenn man mit <b>2,6 % (AN 1,3 %)</b> rechnet, wie es 2023 und 2024 tatsächlich galt. Wenn in deinem Test die Beitragssätze angegeben sind, rechne mit <b>diesen</b>. Stehen keine da, frag kurz nach.</div>
<p><b>Beitragsbemessungsgrenzen</b> (Recherche-Aufgabe des Blattes): <b>2026</b> monatlich Kranken- und Pflegeversicherung <b>5.812,50 €</b> (69.750 €/Jahr), Renten- und Arbeitslosenversicherung <b>8.450 €</b> (101.400 €/Jahr). Zum Vergleich 2024: 5.175 € bzw. 7.550 € (West). Was darüber liegt, bleibt beitragsfrei. Versicherungspflichtgrenze der Krankenversicherung 2026: <b>77.400 €</b> im Jahr (darüber ist die private Krankenversicherung möglich).</p>
<p><b>Rundung:</b> Die Beiträge werden auf Cent <b>kaufmännisch gerundet</b>. <b>Kirchensteuer und Soli werden abgerundet</b> (so passt auch euer Beispiel auf den Cent).</p>

<h4>3.6 Beispiel Gehaltsrechner (806 € brutto, Blatt „Lohn und Gehalt“)</h4>
<div class="scroll"><table class="calc"><tbody>
<tr><td>Bruttogehalt</td><td class="num">806,00 €</td></tr><tr><td>− Lohnsteuer, Kirchensteuer, Soli</td><td class="num">0,00 €</td></tr>
<tr><td>− Rentenversicherung</td><td class="num">63,02 €</td></tr><tr><td>− Arbeitslosenversicherung</td><td class="num">8,13 €</td></tr>
<tr><td>− Krankenversicherung</td><td class="num">49,48 €</td></tr><tr><td>− Zusatzbeitrag</td><td class="num">3,13 €</td></tr>
<tr><td>− Pflegeversicherung</td><td class="num">10,33 €</td></tr><tr class="sum"><td><b>Nettogehalt</b></td><td class="num"><b>671,31 €</b></td></tr></tbody></table></div>
<p class="muted">Achtung: Nach der einfachen Prozentrechnung wären es bei 806 € zum Beispiel 9,3 % Rentenversicherung = 74,96 €, im Blatt stehen 63,02 €. Die Abweichung kommt sehr wahrscheinlich vom <b>Übergangsbereich für niedrige Einkommen</b> (Midijob), bei dem die Beiträge aus einer geringeren Bemessungsgrundlage berechnet werden. Das ist eine Vermutung von mir. Im Test rechnet ihr mit den vorgegebenen Prozentsätzen; frag deinen Lehrer, falls so ein Fall dran kommen kann.</p>

<h4>3.7 Aufgabe „Was bleibt vom Lohn?“, gelöst</h4>
<div class="scroll"><table class="calc"><tbody>
<tr><td>Gehalt (Monat)</td><td class="num">2.300,00 €</td></tr>
<tr><td>+ Arbeitgeberzuschuss VL</td><td class="num">27,00 €</td></tr>
<tr class="sum"><td><b>Brutto gesamt</b></td><td class="num"><b>2.327,00 €</b></td></tr>
<tr><td>− Lohnsteuer (vorgegeben)</td><td class="num">172,41 €</td></tr>
<tr><td>− Solidaritätszuschlag</td><td class="num">0,00 €</td></tr>
<tr><td>− Kirchensteuer 9 % von 172,41 € (abgerundet)</td><td class="num">15,51 €</td></tr>
<tr><td>− Krankenversicherung 7,3 % + 0,85 % = 8,15 %</td><td class="num">189,65 €</td></tr>
<tr><td>− Pflegeversicherung 1,7 % + 0,6 % (25 J., kinderlos) = 2,3 %</td><td class="num">53,52 €</td></tr>
<tr><td>− Rentenversicherung 9,3 %</td><td class="num">216,41 €</td></tr>
<tr><td>− Arbeitslosenversicherung 1,3 % (nur so passt die Musterlösung)</td><td class="num">30,25 €</td></tr>
<tr class="sum"><td><b>Gesetzliches Netto</b></td><td class="num"><b>1.649,25 €</b></td></tr>
<tr><td>− Überweisung VL</td><td class="num">27,00 €</td></tr>
<tr class="sum"><td><b>Auszahlungsbetrag</b></td><td class="num"><b>1.622,25 €</b></td></tr></tbody></table></div>
<p><b>Wichtig:</b> Die vermögenswirksamen Leistungen werden <b>zum Brutto addiert</b> (und mitversteuert), später aber vom <b>Netto</b> direkt an Bank oder Versicherung überwiesen. Darum ist „gesetzliches Netto“ <b>vor</b> VL und „Auszahlungsbetrag“ <b>nach</b> VL.</p>
<p><b>Rechner:</b> Hier kannst du eigene Werte eingeben. Der Rechner ist mit dem Beispiel oben vorausgefüllt (Arbeitsblatt-Sätze, Arbeitslosenversicherung 1,3 %), du siehst also 1.622,25 €. Ändere Werte oder wechsle zu den Sätzen von 2026.</p>
<div id="nettocalc" class="calcbox"></div>

<h4>3.8 Lückentext „Tobias und sein erster Job“</h4>
<p>(1) <b>Brutto-Gehalt</b> · (2) <b>Gehaltsabrechnung</b> (steht nicht in der Wortliste, gemeint ist aber das Dokument) · (3) <b>Auszahlungsbetrag</b> · (4) <b>vermögenswirksamen Leistungen</b> · (5) <b>Kirchensteuer</b> · (6) <b>Lohnsteuer</b> · (7) <b>Krankenversicherung</b> · (8) <b>Pflegeversicherung</b> · (9) <b>Rentenversicherung</b> · (10) <b>Arbeitslosigkeit</b> · (11) <b>Gesetzliches Netto</b> (nach Abzug aller Steuern und Sozialabgaben, vor VL).</p>
<p class="muted">Hinweis: Zu (2) passt kein Wort der Liste („Gehaltsabrechnung“ fehlt). Bei (3) und (11) können „Auszahlungsbetrag“, „Gesetzliches Netto“ und „Netto-Gehalt“ je nach Besprechung im Unterricht anders verteilt sein. Prüf das in der Auswertung bei deinem Lehrer.</p>` });

/* ======================= WUB – KARTEIKARTEN (Kern) ======================= */
D.cards.wub = [
/* --- Berufsausbildung --- */
{ t: 'Berufsausbildung', q: 'Rechtsgrundlage und Lernorte der dualen Ausbildung?', a: 'Berufsbildungsgesetz (BBiG). Zwei Lernorte: Ausbildungsbetrieb und Berufsschule. Über 300 staatlich anerkannte Ausbildungsberufe.' },
{ t: 'Berufsausbildung', q: 'Ziel der Berufsbildung nach § 1 BBiG?', a: 'Vermittlung der nötigen Fertigkeiten, Kenntnisse und Fähigkeiten (berufliche Handlungsfähigkeit) und Erwerb der erforderlichen Berufserfahrung.' },
{ t: 'Berufsausbildung', q: 'Dauer der IT-Ausbildung und Aufbau?', a: '3 Jahre (Verkürzung/Verlängerung auf Antrag). Zuerst gemeinsame Kernqualifikationen, dann wachsender Anteil an Fachqualifikationen.' },
{ t: 'Berufsausbildung', q: 'Die vier Fachrichtungen der Fachinformatiker?', a: 'Anwendungsentwicklung · Systemintegration · Daten- und Prozessanalyse (neu) · Digitale Vernetzung (neu).' },
{ t: 'Berufsausbildung', q: 'Was ist die Ausbildungsordnung und wozu dient sie?', a: 'Bundeseinheitliche Verordnung je Beruf: legt Inhalte, Dauer und Prüfungsanforderungen fest. Grundlage für den betrieblichen Ausbildungsplan und die Prüfungen.' },
{ t: 'Berufsausbildung', q: 'Aufbau und Gewichtung der gestreckten Abschlussprüfung (Fachinformatiker)?', a: 'AP1 (Teil 1) im 4. Ausbildungshalbjahr: „Einrichten eines IT-gestützten Arbeitsplatzes“, schriftlich, 90 Min., 20 %. AP2 (Teil 2) am Ende, 80 % (z. B. Projektarbeit 50 %, zwei berufsspezifische Bereiche je 10 %, Wirtschafts- und Sozialkunde 10 %).' },
{ t: 'Berufsausbildung', q: 'Duales System: Was gehört zu Betrieb, was zur Schule?', a: 'Betrieb: Ausbildungsordnung, Ausbildungsplan, Vertrag, Ausbildungsnachweis, Aufsicht IHK. Schule: Rahmenlehrplan mit Lernfeldern, Aufsicht Schulleitung/Schulaufsicht.' },
{ t: 'Berufsausbildung', q: 'Wer darf ausbilden?', a: 'Der Ausbildende (Betrieb) mit Ausbildern, die persönlich und fachlich geeignet sind (§§ 28 bis 30 BBiG), i. d. R. mit Ausbildereignungsprüfung bei der IHK.' },
{ t: 'Berufsausbildung', q: 'Aufgaben der IHK in der Ausbildung?', a: 'Aufsicht (zuständige Stelle), Eintragung der Verträge, Ausbildungsberatung für Betriebe und Azubis, Abschlussprüfungen.' },
{ t: 'Berufsausbildung', q: 'Pflichten des Ausbildenden (Auswahl)?', a: 'Ausbildungspflicht (planmäßig vermitteln), Zeugnis, Freistellung für Schule/Prüfungen, Ausbildungsmittel kostenfrei, Vergütung, Urlaub, zweckgebundene Aufgaben, Aufsicht bei Minderjährigen, Nachweisführung kontrollieren (§§ 14 bis 17).' },
{ t: 'Berufsausbildung', q: 'Pflichten des Auszubildenden (Auswahl)?', a: 'Lernpflicht, Weisungen folgen, Ordnung einhalten, Geheimhaltung, Teilnahme an Schule/Maßnahmen, Ausbildungsnachweis führen, Ausbildungsmittel pfleglich behandeln, sorgfältig arbeiten, unverzüglich melden bei Fehlen (§ 13).' },
{ t: 'Berufsausbildung', q: 'Vergütung des Azubis: wann, wie, bei Krankheit?', a: 'Angemessen, jährlich steigend, nicht unter der Mindestausbildungsvergütung, spätestens am letzten Arbeitstag des Monats. Tarif geht vor. Bei Krankheit 6 Wochen weiter, danach Krankengeld (§§ 17, 18).' },
{ t: 'Berufsausbildung', q: 'Krankmeldung des Azubis: Fristen?', a: 'Unverzüglich Bescheid geben, ab dem 3. Tag eine ärztliche Bescheinigung (Benachrichtigungspflicht).' },
{ t: 'Berufsausbildung', q: 'Form des Ausbildungsvertrags und Weg zur IHK?', a: 'Schriftlich, vor Ausbildungsbeginn, von Ausbildendem, Azubi und gesetzlichen Vertretern unterschrieben, ausgehändigt und bei der IHK eingereicht (mit Ausbildungsplan).' },
{ t: 'Berufsausbildung', q: 'Mindestinhalte des Ausbildungsvertrags (§ 11 BBiG)?', a: 'Art/Gliederung/Ziel · Beginn und Dauer · Maßnahmen außerhalb · tägliche Ausbildungszeit · Probezeit · Vergütung · Urlaub · Kündigungsvoraussetzungen · Tarifverträge/Betriebsvereinbarungen · Form des Ausbildungsnachweises.' },
{ t: 'Berufsausbildung', q: 'Was muss NICHT im Ausbildungsvertrag stehen?', a: 'Die ärztliche Erstuntersuchung (nur Anhang/Voraussetzung), die Aussage „entspricht dem BBiG“ und die kalkulierten Ausbildungskosten.' },
{ t: 'Berufsausbildung', q: 'Probezeit bei Azubis: Dauer?', a: 'Mindestens 1 Monat, höchstens 4 Monate (§ 20 BBiG), im Vertrag festgelegt. Fünf Monate sind nicht zulässig.' },
{ t: 'Berufsausbildung', q: 'Kündigung des Azubis in der Probezeit?', a: 'Von beiden Seiten jederzeit ohne Frist und ohne Grund, schriftlich (§ 22 Abs. 1 BBiG). Nicht 14 Tage.' },
{ t: 'Berufsausbildung', q: 'Kündigung des Ausbildungsverhältnisses nach der Probezeit?', a: 'Betrieb: nur fristlos aus wichtigem Grund (2 Wochen ab Kenntnis). Azubi: mit 4 Wochen Frist bei Aufgabe der Ausbildung oder Berufswechsel. Schriftlich mit Kündigungsgründen.' },
{ t: 'Berufsausbildung', q: 'Wann verlängert sich die Probezeit bei Unterbrechung (Azubi)?', a: 'Nur wenn die Ausbildung in der Probezeit um mehr als ein Drittel der Probezeit unterbrochen wird, dann um die Unterbrechungszeit (§ 20 BBiG).' },
{ t: 'Berufsausbildung', q: 'Wann endet das Ausbildungsverhältnis (§§ 21, 24 BBiG)?', a: 'Mit Ablauf der Ausbildungszeit, bei vorzeitig bestandener Prüfung mit dem Bestehen. Bei Nichtbestehen auf Verlangen bis zur Wiederholungsprüfung (höchstens 1 Jahr). Wird man ohne Vereinbarung weiterbeschäftigt, entsteht ein unbefristetes Arbeitsverhältnis (§ 24).' },
{ t: 'Berufsausbildung', q: 'Verkürzung und Verlängerung der Ausbildung (§§ 7, 8 BBiG)?', a: 'Verkürzung durch Anrechnung beruflicher Vorbildung bzw. gute Leistungen. Verlängerung nicht jederzeit, nur in Ausnahmefällen auf Antrag, wenn nötig für das Ausbildungsziel.' },
{ t: 'Berufsausbildung', q: 'Für wen gilt das Jugendarbeitsschutzgesetz?', a: 'Für alle unter 18-Jährigen in Berufsausbildung oder Beschäftigung über zwei Monate außerhalb des Familienhaushalts. Ab 18 gilt das Arbeitszeitgesetz.' },
{ t: 'Berufsausbildung', q: 'JArbSchG: ärztliche Untersuchungen?', a: 'Erstuntersuchung vor Beginn und Nachuntersuchung nach einem Jahr (§ 32 f.).' },
{ t: 'Berufsausbildung', q: 'JArbSchG: Arbeitszeit und Beschäftigungszeit?', a: 'Täglich 8 Stunden (ausnahmsweise 8,5), 40 Stunden pro Woche, 5-Tage-Woche. Beschäftigung nur 6 bis 20 Uhr (mehrschichtig bis 23 Uhr). Samstag, Sonntag, Feiertag, Nacht in IT-Betrieben i. d. R. nicht.' },
{ t: 'Berufsausbildung', q: 'JArbSchG: Pausen und Freizeit?', a: 'Pausen: 30 Minuten bei mehr als 4,5 bis 6 Stunden, 60 Minuten bei mehr als 6 Stunden. Nach der Arbeit mindestens 12 Stunden Freizeit.' },
{ t: 'Berufsausbildung', q: 'JArbSchG: Urlaubstage?', a: 'Unter 16 Jahren 30 Tage, unter 17 Jahren 27, unter 18 Jahren 25. Möglichst in den Berufsschulferien.' },
{ t: 'Berufsausbildung', q: 'JArbSchG: Berufsschule und Prüfung?', a: 'Ganztägige Freistellung einmal pro Woche bei mehr als 5 Unterrichtsstunden (8 Zeitstunden angerechnet). Freistellung am Tag vor der schriftlichen Prüfung. Mehrarbeit in den folgenden drei Wochen ausgleichen.' },
{ t: 'Berufsausbildung', q: 'Arbeitszeitgesetz: Arbeitszeit, Pausen, Ruhezeit?', a: 'Werktäglich 8 Std., bis 10 Std. (60 Std./Woche) bei Schnitt von 8 Std. in 6 Monaten. Pause 30 Min. bei mehr als 6 bis 9 Std., 45 Min. über 9 Std. (ab 15 Min. am Stück). Ruhezeit mindestens 11 Std. Sonntagsarbeit grundsätzlich verboten.' },
{ t: 'Berufsausbildung', q: 'Günstigkeitsprinzip?', a: 'Gibt es Einzelvertrag, Tarifvertrag und Betriebsvereinbarung, gilt die Regelung, die für den Arbeitnehmer günstiger ist.' },
{ t: 'Berufsausbildung', q: 'Entgeltfortzahlung und BEM?', a: 'Entgeltfortzahlung bis zu 6 Wochen bei unverschuldeter Krankheit (nach mehr als 5 Wochen Betriebszugehörigkeit, auch Azubis). BEM bei mehr als 6 Wochen Krankheit innerhalb eines Jahres: Prüfung, wie der Arbeitsplatz erhalten werden kann.' },
{ t: 'Berufsausbildung', q: 'Urlaub, Mutterschutz, Elternzeit: Eckdaten?', a: 'BUrlG: mindestens 24 Werktage (20 Arbeitstage bei 5-Tage-Woche). Mutterschutz: 6 Wochen vor, 8 Wochen nach der Geburt, besonderer Kündigungsschutz. Elternzeit: bis zum 3. Geburtstag, Rückkehranspruch.' },
{ t: 'Berufsausbildung', q: 'Schwerbehinderung, Kurzarbeit, Personalakte: Kernaussagen?', a: 'Ab 20 Arbeitsplätzen 5 % Schwerbehinderte, sonst Ausgleichsabgabe; besonderer Kündigungsschutz. Kurzarbeit: Arbeitsagentur zahlt 67 % bzw. 60 % des Netto, nicht einseitig anordenbar. Personalakte: Mitarbeiter darf alles einsehen, Falsches muss entfernt werden.' },
/* --- Kündigung --- */
{ t: 'Kündigung', q: 'Wie kann ein Arbeitsverhältnis enden?', a: 'Durch Aufhebungsvertrag, Fristablauf (Befristung) oder Kündigung (ordentlich, außerordentlich, Änderungskündigung).' },
{ t: 'Kündigung', q: 'Ordentliche und außerordentliche Kündigung?', a: 'Ordentlich: mit gesetzlicher Frist. Außerordentlich (§ 626 BGB): fristlos, sofort wirksam, nur aus wichtigem Grund, binnen 2 Wochen ab Kenntnis der Tatsachen.' },
{ t: 'Kündigung', q: 'Was ist eine Änderungskündigung (§ 2 KSchG)?', a: 'Kündigung mit gleichzeitigem Angebot zu geänderten Bedingungen. Der Arbeitnehmer kann es unter Vorbehalt annehmen und die Änderung gerichtlich prüfen lassen.' },
{ t: 'Kündigung', q: 'Welche Form braucht eine Kündigung (§ 623 BGB)?', a: 'Schriftform, elektronische Form ausgeschlossen (keine E-Mail, kein WhatsApp). Gilt auch für den Aufhebungsvertrag.' },
{ t: 'Kündigung', q: 'Allgemeiner und besonderer Kündigungsschutz?', a: 'Allgemein (§ 1 KSchG): nach mehr als 6 Monaten (und mehr als 10 Beschäftigten) nur bei sozialer Rechtfertigung. Besonders: Betriebsratsmitglieder, Schwerbehinderte, werdende Mütter, Auszubildende, Datenschutzbeauftragte.' },
{ t: 'Kündigung', q: 'Die drei Kündigungsgründe nach § 1 Abs. 2 KSchG?', a: 'Personenbedingt (z. B. dauerhafte Krankheit), verhaltensbedingt (Pflichtverletzung, Voraussetzung Abmahnung), betriebsbedingt (dringende betriebliche Erfordernisse, Voraussetzung Sozialauswahl).' },
{ t: 'Kündigung', q: 'Gesetzliche Kündigungsfristen nach § 622 BGB?', a: 'Grundfrist 4 Wochen zum 15. oder Monatsende. Probezeit (höchstens 6 Monate): 2 Wochen. Bei Kündigung durch den Arbeitgeber nach 2 / 5 / 8 / 10 / 12 / 15 / 20 Jahren: 1 / 2 / 3 / 4 / 5 / 6 / 7 Monate zum Monatsende.' },
{ t: 'Kündigung', q: 'Gilt die verlängerte Frist auch für die Kündigung durch den Arbeitnehmer?', a: 'Nein, für den Arbeitnehmer bleibt es bei 4 Wochen (sofern der Vertrag nichts anderes regelt).' },
{ t: 'Kündigung', q: 'Betriebsrat und Kündigung (§ 102 BetrVG)?', a: 'Der Betriebsrat ist vor jeder Kündigung zu hören, sonst ist sie unwirksam. Er kann einer ordentlichen Kündigung widersprechen (z. B. soziale Gesichtspunkte nicht berücksichtigt, Weiterbeschäftigung möglich).' },
{ t: 'Kündigung', q: 'Arbeitsuchend melden (§ 38 SGB III)?', a: 'Spätestens 3 Monate vor dem Ende des Arbeits- oder Ausbildungsverhältnisses. Wer weniger als 3 Monate vorher davon erfährt: innerhalb von 3 Tagen.' },
{ t: 'Kündigung', q: 'Wie funktioniert die Sozialauswahl?', a: 'Gekündigt wird, wen es am wenigsten hart trifft. Kriterien: Lebensalter, Betriebszugehörigkeit, Unterhaltspflichten, Schwerbehinderung. Nach Punkteschema: wer die niedrigste Punktzahl hat, wird gekündigt.' },
{ t: 'Kündigung', q: 'Punkteschema (JIKU): Alter und Betriebszugehörigkeit?', a: 'Alter: 1 Punkt je Lebensjahr, max. 55. Betriebszugehörigkeit: bis 10 Jahre 1 Punkt je Jahr, ab dem 11. Jahr 2 Punkte, max. 70, nur Zeiten bis zum 55. Lebensjahr.' },
{ t: 'Kündigung', q: 'Punkteschema (JIKU): Unterhalt und Schwerbehinderung?', a: 'Je Kind 4 Punkte, verheiratet 8 Punkte. Schwerbehinderung bis 50 %: 5 Punkte, darüber je 10 % Erwerbsminderung 1 Punkt.' },
{ t: 'Kündigung', q: 'Sozialauswahl: 44 Jahre, 17 Jahre im Betrieb, verheiratet, 2 Kinder?', a: 'Alter 44 + Betriebszugehörigkeit (10 + 7 · 2 = 24) + Unterhalt (8 + 2 · 4 = 16) = 84 Punkte.' },
{ t: 'Kündigung', q: 'Funktionen und Bestandteile einer Abmahnung?', a: 'Rüge-, Dokumentations- und Warnfunktion. Inhalt: genaue Beschreibung des Fehlverhaltens (Datum, Uhrzeit), verletzte Pflicht, Aufforderung zu Verhaltensänderung, Androhung der Kündigung, Personalakte, Unterschrift.' },
{ t: 'Kündigung', q: 'Wann ist eine verhaltensbedingte Kündigung meist unwirksam?', a: 'Wenn der Arbeitnehmer vorher nicht (einschlägig) abgemahnt wurde. Ausnahme: sehr schwere Pflichtverletzung.' },
{ t: 'Kündigung', q: 'Prüfschema: Ist eine Kündigung rechtmäßig?', a: 'Schriftform · Betriebsrat angehört · Frist richtig · Sonderkündigungsschutz? · gilt das KSchG (über 6 Monate)? · Grund (Person, Verhalten, Betrieb), Abmahnung bzw. Sozialauswahl.' },
{ t: 'Kündigung', q: 'Kündigung in den ersten 6 Monaten (kein KSchG): Was gilt?', a: 'Kein allgemeiner Kündigungsschutz, es braucht keinen Grund. Form, Frist (in der Probezeit 2 Wochen), Betriebsrat und Sonderkündigungsschutz gelten aber weiter.' },
{ t: 'Kündigung', q: 'Dauerhaft kranke Mitarbeiterin (keine Besserung): Kündigungsgrund?', a: 'Personenbedingt. Möglich bei negativer Gesundheitsprognose und erheblicher Betriebsbelastung, nach Interessenabwägung (und BEM).' },
{ t: 'Kündigung', q: 'Mitarbeiter hat Probleme mit der Digitalisierung, gute Leistung, 28 Jahre im Betrieb: Kündigung?', a: 'Eher unwirksam: personenbedingt, mildere Mittel (Schulung) nicht ausgeschöpft, lange Betriebszugehörigkeit. Frist wäre 7 Monate zum Monatsende.' },
{ t: 'Kündigung', q: 'Neue Mitarbeiterin (5 Monate), sehr gute Leistungen, wird gekündigt: zulässig?', a: 'Rechtlich ja: KSchG gilt erst nach 6 Monaten, kein Grund nötig. Form, Frist und Betriebsrat müssen stimmen, keine Diskriminierung (AGG).' },
{ t: 'Kündigung', q: 'Probezeit ohne Vergütung, wenn kein endgültiger Vertrag kommt: erlaubt?', a: 'Nein. Die Probezeit ist Teil des Arbeitsverhältnisses, die geleistete Arbeit muss vergütet werden (mindestens Mindestlohn). Die Abrede ist unwirksam.' },
{ t: 'Kündigung', q: 'Krankheit in der Probezeit: Verlängert sie die Probezeit?', a: 'Nein, nicht automatisch. Verlängerung nur im Einvernehmen, insgesamt höchstens 6 Monate. Bei Azubis nur, wenn die Unterbrechung mehr als ein Drittel der Probezeit ausmacht (§ 20 BBiG).' },
/* --- Arbeitsgericht --- */
{ t: 'Arbeitsgericht', q: 'Aufbau der Arbeitsgerichtsbarkeit?', a: 'Drei Instanzen: Arbeitsgericht → Landesarbeitsgericht (Berufung/Beschwerde) → Bundesarbeitsgericht (Revision/Rechtsbeschwerde). Eigenständig neben der Zivilgerichtsbarkeit.' },
{ t: 'Arbeitsgericht', q: 'Besetzung der Gerichte?', a: 'Arbeits- und Landesarbeitsgericht: Kammer mit 1 Berufsrichter + je 1 ehrenamtlichem Richter (Arbeitgeber/Arbeitnehmer). Bundesarbeitsgericht: Senat mit 3 Berufsrichtern + 2 ehrenamtlichen Richtern.' },
{ t: 'Arbeitsgericht', q: 'Urteilsverfahren und Beschlussverfahren?', a: 'Urteilsverfahren: Parteien tragen Tatsachen selbst vor (Ansprüche aus dem Arbeitsverhältnis). Beschlussverfahren: Amtsermittlung durch das Gericht, v. a. Betriebsverfassungsrecht.' },
{ t: 'Arbeitsgericht', q: 'Ablauf der ersten Instanz im Urteilsverfahren?', a: 'Güteverhandlung wenige Wochen nach der Klage (nur Berufsrichter, Ziel gütliche Einigung, Beschleunigung). Scheitert sie: Kammerverhandlung mit ehrenamtlichen Richtern, die gleiches Stimmrecht haben.' },
{ t: 'Arbeitsgericht', q: 'Wann ist Berufung zum Landesarbeitsgericht möglich?', a: 'Wenn das Arbeitsgericht sie zugelassen hat, oder bei Beschwer über 600 €, oder bei Streit über Bestehen/Nichtbestehen/Kündigung eines Arbeitsverhältnisses.' },
{ t: 'Arbeitsgericht', q: 'Wann gibt es Revision zum BAG?', a: 'Nur wenn das LAG sie zugelassen hat (z. B. grundsätzliche Bedeutung). Sonst Nichtzulassungsbeschwerde beim BAG. Rechtsbeschwerde bei Beschlüssen unter denselben Voraussetzungen.' },
{ t: 'Arbeitsgericht', q: 'Was prüft das Bundesarbeitsgericht?', a: 'Nur Rechtsfehler des LAG, auf Grundlage des festgestellten Sachverhalts, ohne neue Tatsachen. Bei unzureichendem Sachverhalt: Aufhebung und Zurückverweisung an das LAG.' },
{ t: 'Arbeitsgericht', q: 'Weitere Aufgaben des Bundesarbeitsgerichts?', a: 'Einheitlichkeit der Rechtsprechung wahren, Recht fortbilden (z. B. Arbeitskampfrecht), neben Gerechtigkeit im Einzelfall.' },
{ t: 'Arbeitsgericht', q: 'Wer darf vor Gericht vertreten?', a: 'Arbeitsgericht: Partei selbst, Rechtsanwalt, Verbands-/Gewerkschaftsvertreter, sonstiger Bevollmächtigter. LAG und BAG: Vertretungszwang durch Rechtsanwalt oder Verbands-/Gewerkschaftsvertreter.' },
{ t: 'Arbeitsgericht', q: 'Typische Streitfälle vor dem Arbeitsgericht?', a: 'Kündigungsschutzklage, Befristung, Aufhebungsvertrag, Lohn und Gehalt, Urlaub, Zeugnis, Arbeitspapiere, Entfernung von Abmahnungen, Betriebsrente, Wettbewerbsverbot.' },
/* --- Entgelt --- */
{ t: 'Entgelt', q: 'Die fünf Entgeltformen (Schaubild)?', a: 'Zeitentgelt · Leistungsentgelt · Zulagen · Beteiligungen · Zusatzleistungen.' },
{ t: 'Entgelt', q: 'Zeitentgelt: Lohn und Gehalt?', a: 'Lohn für Arbeiter nach geleisteten Stunden. Gehalt für Angestellte für einen Zeitraum, z. B. einen Monat.' },
{ t: 'Entgelt', q: 'Leistungsentgelt: drei Unterformen?', a: 'Akkordlohn (Stückakkord, Zeitakkord) · Provision (Umsatz-, Abschlussprovision) · Prämien (Qualitäts-, Einspar-, Anerkennungsprämie).' },
{ t: 'Entgelt', q: 'Zulagen: Beispiele?', a: 'Erschwernis-, Sonntags-, Feiertags-, Nachtzulagen · Leistungszulagen · Funktionszulagen (z. B. Sicherheitsbeauftragter) · Sozialzulagen (Familien-, Kinder-, Orts-, Haushaltszulagen).' },
{ t: 'Entgelt', q: 'Beteiligungen und Zusatzleistungen?', a: 'Beteiligungen: Umsatz-/Gewinnbeteiligung, Kapitalbeteiligung (Aktienoptionen). Zusatzleistungen: vermögenswirksame Leistungen, betriebliche Altersvorsorge, Sachbezüge (Firmenwagen, Arbeitskleidung, Betriebsverpflegung, Werkswohnung).' },
{ t: 'Entgelt', q: 'Mindestausbildungsvergütung (Beginn 2026)?', a: '1. Jahr 724 €, 2. Jahr 854 €, 3. Jahr 977 €, 4. Jahr 1.014 €. Nach § 17 BBiG muss die Vergütung angemessen sein und jährlich steigen, Mehrarbeit ist besonders zu vergüten.' },
{ t: 'Entgelt', q: 'Teilzeitausbildung (§ 8 BBiG)?', a: 'Mit Begründung (z. B. Alleinerziehende, junge Eltern, Pflege). 20 bis 30 Wochenstunden inkl. Schule. Antrag mit dem Ausbildenden bei der IHK. Hilfen: Berufsausbildungsbeihilfe, Kindergeld.' },
{ t: 'Entgelt', q: 'Was ist VL und wie wird sie abgerechnet?', a: 'Vermögenswirksame Leistungen (z. B. Bausparvertrag). Der Arbeitgeberzuschuss wird zum Brutto addiert, die Überweisung wird vom Netto abgezogen und direkt an Bank/Versicherung gezahlt.' },
/* --- Abrechnung --- */
{ t: 'Abrechnung', q: 'Die 5 Schritte der Gehaltsabrechnung?', a: '1. Brutto notieren · 2. Steuern und SV-Beiträge berechnen · 3. Netto ermitteln · 4. weitere Abzüge und Zuschüsse · 5. Auszahlungsbetrag.' },
{ t: 'Abrechnung', q: 'Was muss der Arbeitgeber zur Abrechnung beachten?', a: 'Monatlich ausstellen, korrekt nach § 108 GewO, 6 Jahre aufbewahren (§ 41 EStG).' },
{ t: 'Abrechnung', q: 'Unterschied Brutto gesamt, gesetzliches Netto, Auszahlungsbetrag?', a: 'Brutto gesamt = Gehalt + AG-Zuschuss VL. Gesetzliches Netto = Brutto − Steuern − SV. Auszahlungsbetrag = gesetzliches Netto − VL-Überweisung (und weitere Abzüge).' },
{ t: 'Abrechnung', q: 'Die sechs Steuerklassen?', a: '1 ledig · 2 alleinerziehend · 3 verheiratet, höheres Gehalt · 4 verheiratet, ähnliches Gehalt · 5 verheiratet, niedrigeres Gehalt · 6 Neben- und Zweitjob.' },
{ t: 'Abrechnung', q: 'Freibeträge nach Steuerklasse (2026)?', a: '1 und 4: 12.348 € · 2: 12.348 € + 4.260 € Entlastungsbetrag · 3: 24.696 € · 5 und 6: kein Grundfreibetrag.' },
{ t: 'Abrechnung', q: 'Kirchensteuer: Satz und Basis?', a: '9 % der Lohnsteuer (NRW), 8 % in Bayern/Baden-Württemberg, nur für Kirchenmitglieder. Wird abgerundet.' },
{ t: 'Abrechnung', q: 'Solidaritätszuschlag: Satz und wer zahlt?', a: '5,5 % der Lohn-/Einkommensteuer. Seit 2021 nur Hochverdiener (laut Blatt ab 1.461 € Lohnsteuer monatlich, Klasse 1 ab 6.647 € Gehalt). Für Azubis 0.' },
{ t: 'Abrechnung', q: 'SV-Sätze laut Arbeitsblatt (2024), Arbeitnehmeranteil?', a: 'KV 7,3 % + ½ Zusatzbeitrag (Ø 1,7 % → 0,85 %) = 8,15 % · PV 1,7 % (kinderlos + 0,6 % = 2,3 %) · RV 9,3 % · AV 1,2 % laut Tabelle (die Musterlösung rechnet mit 1,3 %).' },
{ t: 'Abrechnung', q: 'SV-Sätze 2026, Arbeitnehmeranteil?', a: 'KV 7,3 % + ½ Zusatzbeitrag (Ø 2,9 % → 1,45 %) = 8,75 % · PV 1,8 % (kinderlos 2,4 %) · RV 9,3 % · AV 1,3 %.' },
{ t: 'Abrechnung', q: 'Wer trägt den Kinderlosenzuschlag und die Unfallversicherung?', a: 'Den Zuschlag für Kinderlose (0,6 % Pflege) trägt der Arbeitnehmer allein. Die Unfallversicherung (Berufsgenossenschaft) trägt der Arbeitgeber allein.' },
{ t: 'Abrechnung', q: 'Beitragsbemessungsgrenzen 2026 (monatlich)?', a: 'Kranken- und Pflegeversicherung 5.812,50 €, Renten- und Arbeitslosenversicherung 8.450 €. Auf den Betrag darüber werden keine Beiträge erhoben.' },
{ t: 'Abrechnung', q: 'Wie rundet man in der Abrechnung?', a: 'SV-Beiträge auf Cent kaufmännisch. Kirchensteuer und Soli werden abgerundet.' },
{ t: 'Abrechnung', q: 'Rechnung: 2.327 € brutto gesamt, Lohnsteuer 172,41 €, KiSt, SV (Blatt). Netto und Auszahlung bei 27 € VL?', a: 'KiSt 15,51 · KV 189,65 · PV 53,52 · RV 216,41 · AV 30,25 (mit 1,3 %). Gesetzliches Netto 1.649,25 €, Auszahlungsbetrag 1.622,25 €.' },
{ t: 'Abrechnung', q: 'Aufbau der Abrechnung (Bereiche 1 bis 9)?', a: 'Daten AN · Steuerklasse/Steuer-ID/SV-Nr. · Anschriften · Bruttoverdienst · Steuer und SV · Nettoverdienst · Abzüge/Zuschüsse zum Netto · Auszahlungsbetrag · Jahreswerte.' }
];

/* ======================= WUB – QUIZ (Kern) ======================= */
D.mc.wub = [
/* --- Berufsausbildung: Kompetenzcheck Duales System (Blatt 002) --- */
tf('Berufsausbildung', 'Die duale Berufsausbildung dauert grundsätzlich zwei Jahre.', false, 'IT-Berufe dauern 3 Jahre (je nach Beruf 2 bis 3,5 Jahre).'),
tf('Berufsausbildung', 'Rechtsgrundlage der Berufsausbildung ist das BBiG.', true, 'Das Berufsbildungsgesetz regelt die Ausbildung.'),
tf('Berufsausbildung', 'Ausbilder kann jeder Mitarbeiter im Betrieb auch ohne Eignungsprüfung sein.', false, 'Ausbilder müssen persönlich und fachlich geeignet sein (§§ 28 bis 30 BBiG), nachgewiesen i. d. R. durch die Ausbildereignungsprüfung.'),
tf('Berufsausbildung', 'Im Betrieb muss ein Ausbilder persönlich und fachlich geeignet sein.', true, '§§ 28 bis 30 BBiG.'),
tf('Berufsausbildung', 'Lernorte der dualen Berufsausbildung sind insbesondere Betrieb und Berufsschule.', true, 'Daher „dual“.'),
tf('Berufsausbildung', 'Der Ausbildungsvertrag kann auch mündlich geschlossen werden.', false, 'Er ist schriftlich zu schließen.'),
tf('Berufsausbildung', 'Die IHK berät ausschließlich Betriebe, nicht Auszubildende.', false, 'Die IHK berät Betriebe und Auszubildende.'),
tf('Berufsausbildung', 'Jeder Betrieb erstellt entsprechend der Ausbildungsordnung einen Ausbildungsplan.', true, 'Der Ausbildungsplan ist Anlage zum Vertrag.'),
tf('Berufsausbildung', 'Die Berufsschule unterrichtet nach dem Rahmenlehrplan in Lernfeldern.', true, 'Lernfelder 1 bis 13.'),
tf('Berufsausbildung', 'Die Abschlussprüfung der IHK findet am Ende der Ausbildung statt.', true, 'Bei der gestreckten Prüfung gibt es zusätzlich Teil 1 nach etwa 18 Monaten.'),
tf('Berufsausbildung', 'Der Unterricht ist in allen IT-Berufen von Anfang bis Ende identisch.', false, 'Erst gemeinsame Kernqualifikationen, dann berufsspezifische Fachqualifikationen.'),
/* --- Ausbildungsvertrag (Blatt 004) --- */
{ t: 'Berufsausbildung', q: 'Welche Angabe muss laut BBiG NICHT in den Berufsausbildungsvertrag aufgenommen werden?', o: ['Eine Bescheinigung über die ärztliche Erstuntersuchung liegt vor.', 'Die Dauer der Probezeit beträgt vier Monate.', 'Der Urlaub beträgt jährlich 30 Tage.', 'Die regelmäßige tägliche Ausbildungszeit beträgt acht Stunden.'], a: 0, w: 'Probezeit, Urlaub und tägliche Ausbildungszeit stehen in § 11 BBiG. Die ärztliche Bescheinigung gehört nicht in den Vertrag.' },
{ t: 'Berufsausbildung', q: 'Welche Angabe muss laut BBiG NICHT in den Berufsausbildungsvertrag aufgenommen werden?', o: ['Die kalkulierten Kosten der Ausbildung betragen 65.000 €.', 'Die Ausbildung beginnt am 01.08.', 'Die Ausbildungsvergütung beträgt im ersten Jahr 850 € monatlich.', 'Im Februar erfolgt eine einmonatige Ausbildungsmaßnahme bei der IT Meier GmbH.'], a: 0, w: 'Kosten der Ausbildung stehen nicht in § 11 BBiG. Beginn, Vergütung und Maßnahmen außerhalb der Ausbildungsstätte schon.' },
{ t: 'Berufsausbildung', q: 'Welche Angabe muss laut BBiG NICHT in den Berufsausbildungsvertrag aufgenommen werden?', o: ['Die Berufsausbildung entspricht dem Berufsbildungsgesetz sowie der Ausbildungsordnung.', 'Die Dauer der Probezeit.', 'Die Höhe der Vergütung.', 'Die Dauer des Urlaubs.'], a: 0, w: 'Diese Feststellung ist kein Mindestinhalt nach § 11 BBiG.' },
tf('Berufsausbildung', 'Der Ausbildungsvertrag enthält einen Anhang mit Hinweisen zur ärztlichen Untersuchung.', true, 'Die IHK informiert im Anhang u. a. über ärztliche Bescheinigung, Probezeit, Vergütung, Urlaub.'),
tf('Berufsausbildung', 'Die Probezeit muss mindestens einen Monat und darf höchstens vier Monate betragen.', true, '§ 20 BBiG.'),
tf('Berufsausbildung', 'Das Ausbildungsverhältnis kann nach der Probezeit fristlos gekündigt werden, wenn man sich für eine andere Berufsausbildung entscheidet.', false, 'Der Azubi kann dann mit einer Frist von 4 Wochen kündigen (§ 22 Abs. 2 Nr. 2 BBiG).'),
tf('Berufsausbildung', 'Der Tätigkeitsnachweis darf nicht in der Ausbildungszeit geführt werden.', false, 'Der Ausbildungsnachweis wird während der Ausbildung geführt.'),
tf('Berufsausbildung', 'Vorangegangene Vorbildungen können die Ausbildungszeit verkürzen.', true, '§ 7 BBiG (Anrechnung beruflicher Vorbildung).'),
tf('Berufsausbildung', 'Eine Verlängerung der Ausbildung ist jederzeit ohne Begründung möglich.', false, 'Nur in Ausnahmefällen auf Antrag, wenn nötig für das Ausbildungsziel (§ 8).'),
tf('Berufsausbildung', 'Die Ausbildung endet immer genau an dem vertraglich vereinbarten Termin.', false, 'Sie endet mit bestandener Abschlussprüfung auch früher, bei Nichtbestehen kann sie verlängert werden (§ 21).'),
tf('Berufsausbildung', 'Auszubildende müssen sich selbst bei der IHK zur Prüfung anmelden.', false, 'Der Ausbildende meldet zur Prüfung an.'),
tf('Berufsausbildung', 'Wenn die Ausbildung beendet ist, dürfen Auszubildende den Betrieb nicht mehr ohne Vertrag betreten.', false, 'Wer ohne Vereinbarung weiterbeschäftigt wird, hat ein unbefristetes Arbeitsverhältnis (§ 24 BBiG).'),
/* --- Jugendarbeitsschutz (Blatt 005) --- */
tf('Berufsausbildung', 'Jugendliche müssen nur einmal zur ärztlichen Untersuchung.', false, 'Erstuntersuchung vor Beginn und Nachuntersuchung nach einem Jahr.'),
tf('Berufsausbildung', 'Eine Probezeit von fünf Monaten ist bei jugendlichen Auszubildenden erlaubt.', false, 'Höchstens vier Monate.'),
tf('Berufsausbildung', 'In der Probezeit kann jeder mit einer Frist von 14 Tagen kündigen.', false, 'Bei Azubis kann in der Probezeit jederzeit ohne Frist gekündigt werden.'),
tf('Berufsausbildung', 'Die Arbeits- bzw. Ausbildungszeit Jugendlicher ist auf 40 Stunden pro Woche festgeschrieben.', true, '8 Stunden täglich, 40 Stunden wöchentlich, 5-Tage-Woche.'),
tf('Berufsausbildung', 'Die normale Ausbildungszeit Jugendlicher kann auch 8,5 Stunden betragen und damit 42,5 Stunden pro Woche.', false, '8,5 Stunden nur ausnahmsweise (mit Ausgleich), die Woche bleibt bei 40 Stunden.'),
tf('Berufsausbildung', 'Für einen Berufsschulunterricht von 6 Unterrichtsstunden können einmal pro Woche 8 Zeitstunden gerechnet werden.', true, 'Mehr als 5 Unterrichtsstunden: ganztägige Freistellung, 8 Stunden angerechnet.'),
tf('Berufsausbildung', 'Bei einem 8-stündigen Ausbildungstag sind mindestens 30 Minuten Pause hinzuzurechnen.', false, 'Bei mehr als 6 Stunden sind es mindestens 60 Minuten.'),
tf('Berufsausbildung', 'Jugendliche in IT-Betrieben können maximal an einem Tag in der Woche auch samstags, sonntags oder feiertags eingesetzt werden.', false, 'Das ist in IT-Betrieben i. d. R. nicht erlaubt.'),
tf('Berufsausbildung', 'In Notfällen und bei keinen Alternativen gelten Ausnahmen vom Jugendarbeitsschutz.', true, '§§ 21 und 23 JArbSchG.'),
tf('Berufsausbildung', 'Mehrarbeitsstunden Jugendlicher werden notiert und am Monatsende ausgeglichen.', false, 'Ausgleich in den folgenden drei Wochen.'),
tf('Berufsausbildung', 'Jugendliche müssen mindestens an einem von zwei Berufsschultagen anwesend sein.', false, 'Berufsschulpflicht besteht an allen Schultagen, ganztägig freigestellt wird nur einmal pro Woche.'),
tf('Berufsausbildung', 'Gibt es im Betrieb eine Sicherheitsfachkraft oder einen Betriebsarzt, muss er sich besonders um die Jugendlichen kümmern.', true, 'Betriebsärztliche und sicherheitstechnische Betreuung der Jugendlichen ist sicherzustellen.'),
tf('Berufsausbildung', 'Jugendliche nehmen Urlaub außerhalb der Ferien, Familien erhalten in den Ferien Vorrang.', false, 'Urlaub soll in den Berufsschulferien gegeben werden.'),
tf('Berufsausbildung', 'Ein 17-jähriger Auszubildender erhält 25 Urlaubstage, eine 16-jährige Auszubildende 30 Tage.', false, 'Die 16-Jährige (unter 17) erhält 27 Tage; 30 Tage gibt es nur unter 16 Jahren.'),
tf('Berufsausbildung', 'Auszubildende sind für Berufsschule und Prüfungstage freizustellen, jugendliche auch einen Tag vor der Prüfung.', true, 'Freistellung am Tag vor der schriftlichen Prüfung (Jugendliche).'),
{ t: 'Berufsausbildung', q: 'Zwischen Arbeitsende und -beginn muss eine Ruhezeit liegen von mindestens …', o: ['11 Stunden (Erwachsene)', '8 Stunden', '12 Stunden (Erwachsene)', '10 Stunden (Erwachsene)'], a: 0, w: 'Arbeitszeitgesetz: 11 Stunden. Für Jugendliche gilt mindestens 12 Stunden Freizeit.' },
{ t: 'Berufsausbildung', q: 'Wie lange darf nach dem Arbeitszeitgesetz die tägliche Arbeitszeit höchstens sein, wenn im Schnitt von 6 Monaten 8 Stunden eingehalten werden?', o: ['10 Stunden', '9 Stunden', '12 Stunden', '8,5 Stunden'], a: 0, w: 'Bis zu 10 Stunden täglich und 60 Stunden wöchentlich bei Ausgleich innerhalb von 6 Monaten.' },
{ t: 'Berufsausbildung', q: 'Wie lange besteht Anspruch auf Entgeltfortzahlung bei unverschuldeter Krankheit?', o: ['bis zu 6 Wochen', 'bis zu 4 Wochen', 'bis zu 12 Wochen', 'bis zu 3 Monate'], a: 0, w: 'Danach zahlt die Krankenkasse Krankengeld.' },
{ t: 'Berufsausbildung', q: 'Wann ist ein Betriebliches Eingliederungsmanagement (BEM) fällig?', o: ['Bei mehr als 6 Wochen Krankheit (ununterbrochen oder wiederholt)', 'Bei jeder Krankmeldung', 'Erst nach 6 Monaten Krankheit', 'Nur bei Arbeitsunfällen'], a: 0, w: 'Prüfung, wie die Arbeitsunfähigkeit überwunden und der Arbeitsplatz erhalten werden kann.' },
{ t: 'Berufsausbildung', q: 'Welche Regelung gilt, wenn Einzelvertrag, Tarifvertrag und Betriebsvereinbarung Unterschiedliches bestimmen?', o: ['Die für den Arbeitnehmer günstigere (Günstigkeitsprinzip)', 'Immer der Tarifvertrag', 'Immer der Einzelvertrag', 'Die für den Arbeitgeber günstigere'], a: 0, w: 'Günstigkeitsprinzip.' },
{ t: 'Berufsausbildung', q: 'Wie lange dauert die Schutzfrist nach dem Mutterschutzgesetz im Normalfall?', o: ['6 Wochen vor und 8 Wochen nach der Entbindung', '4 Wochen vor und 4 Wochen nach der Entbindung', '8 Wochen vor und 12 Wochen nach der Entbindung', '3 Monate vor der Entbindung'], a: 0, w: 'Mutterschaftsgeld der Krankenkasse, der Arbeitgeber stockt auf das Netto auf.' },
{ t: 'Berufsausbildung', q: 'Bis wann kann Elternzeit je Elternteil genommen werden?', o: ['bis zur Vollendung des 3. Lebensjahres des Kindes', 'bis zum 1. Geburtstag', 'bis zur Einschulung', 'bis zum 18. Lebensjahr'], a: 0, w: 'Die Hauptpflichten des Arbeitsverhältnisses ruhen, es besteht Rückkehranspruch.' },
{ t: 'Berufsausbildung', q: 'Ab wie vielen Arbeitsplätzen müssen Arbeitgeber 5 % mit Schwerbehinderten besetzen?', o: ['20', '10', '50', '100'], a: 0, w: 'Sonst zahlen sie eine Ausgleichsabgabe.' },
{ t: 'Berufsausbildung', q: 'Wie hoch ist das Kurzarbeitergeld laut Blatt?', o: ['67 % oder 60 % des ausgefallenen pauschalierten Nettoentgelts', '100 % des Bruttos', '50 % des Bruttos', '80 % des Nettos'], a: 0, w: 'Je nach Kinderfreibetrag. Kurzarbeit darf der Arbeitgeber nicht einseitig anordnen.' },
/* --- Kündigung --- */
{ t: 'Kündigung', q: 'Welche Form verlangt § 623 BGB für eine Kündigung?', o: ['Schriftform, die elektronische Form ist ausgeschlossen', 'Mündlich reicht aus', 'E-Mail genügt', 'Beliebige Form mit Zeugen'], a: 0, w: 'Auch der Aufhebungsvertrag braucht Schriftform.' },
{ t: 'Kündigung', q: 'Wie lang ist die gesetzliche Grundkündigungsfrist?', o: ['4 Wochen zum 15. oder zum Monatsende', '1 Monat zum Quartalsende', '2 Wochen', '3 Monate zum Monatsende'], a: 0, w: '§ 622 Abs. 1 BGB.' },
{ t: 'Kündigung', q: 'Welche Frist gilt in einer vereinbarten Probezeit (höchstens 6 Monate) im normalen Arbeitsverhältnis?', o: ['2 Wochen', '4 Wochen', '1 Monat', 'keine Frist'], a: 0, w: '§ 622 Abs. 3 BGB. Nur bei Auszubildenden gilt in der Probezeit gar keine Frist.' },
{ t: 'Kündigung', q: 'Wann gilt der allgemeine Kündigungsschutz nach § 1 KSchG?', o: ['Wenn das Arbeitsverhältnis länger als 6 Monate besteht (und der Betrieb mehr als 10 Beschäftigte hat)', 'Ab dem ersten Tag', 'Erst nach 2 Jahren', 'Nur mit Betriebsrat'], a: 0, w: 'Mindestbeschäftigungszeit 6 Monate.' },
{ t: 'Kündigung', q: 'Wer genießt besonderen Kündigungsschutz?', o: ['Betriebsratsmitglieder, Schwerbehinderte, werdende Mütter, Auszubildende, Datenschutzbeauftragte', 'Abteilungsleiter und Prokuristen', 'Alle Teilzeitkräfte', 'Alle Beschäftigten mit mehr als 3 Jahren Betriebszugehörigkeit'], a: 0, w: 'So nennt es das Blatt „Kündigungen“.' },
{ t: 'Kündigung', q: 'Was muss in der Regel vor einer verhaltensbedingten Kündigung erfolgen?', o: ['Eine Abmahnung', 'Eine Sozialauswahl', 'Ein Aufhebungsvertrag', 'Eine Anhörung des Finanzamts'], a: 0, w: 'Die Abmahnung gibt Rüge, Dokumentation und Warnung.' },
{ t: 'Kündigung', q: 'Welche Voraussetzung gehört zur betriebsbedingten Kündigung?', o: ['Sozialauswahl', 'Abmahnung', 'Gesundheitsprognose', 'Zustimmung des Arbeitsgerichts'], a: 0, w: 'Betriebszugehörigkeit, Lebensalter, Unterhaltspflichten, Schwerbehinderung.' },
{ t: 'Kündigung', q: 'Welcher Fall ist ein Beispiel für eine personenbedingte Kündigung?', o: ['Lang andauernde Krankheit ohne Besserung', 'Wiederholtes Zuspätkommen', 'Auftragsrückgang', 'Diebstahl im Betrieb'], a: 0, w: 'Gründe in der Person, ohne Verschulden.' },
{ t: 'Kündigung', q: 'Innerhalb welcher Frist muss eine außerordentliche Kündigung nach Kenntnis des Grundes erklärt werden?', o: ['2 Wochen', '3 Wochen', '1 Monat', '3 Monate'], a: 0, w: '§ 626 Abs. 2 BGB.' },
{ t: 'Kündigung', q: 'Was gilt, wenn der Betriebsrat vor einer Kündigung nicht angehört wurde?', o: ['Die Kündigung ist unwirksam', 'Sie ist wirksam, aber anfechtbar', 'Die Frist verlängert sich', 'Das Arbeitsgericht muss zustimmen'], a: 0, w: '§ 102 BetrVG.' },
{ t: 'Kündigung', q: 'Was ist eine Änderungskündigung?', o: ['Kündigung mit dem Angebot, zu geänderten Bedingungen weiterzuarbeiten', 'Eine fristlose Kündigung', 'Ein Aufhebungsvertrag', 'Eine Kündigung durch den Betriebsrat'], a: 0, w: '§ 2 KSchG. Annahme unter Vorbehalt möglich.' },
{ t: 'Kündigung', q: 'Wann muss man sich nach § 38 SGB III arbeitsuchend melden, wenn das Ende des Arbeitsverhältnisses bekannt ist?', o: ['Spätestens 3 Monate vorher, bei weniger Vorlauf innerhalb von 3 Tagen', 'Erst am letzten Arbeitstag', 'Innerhalb von 3 Wochen nach der Kündigung', 'Nur bei Arbeitslosengeld-Antrag'], a: 0, w: 'Auch für das Ende eines Ausbildungsverhältnisses.' },
{ t: 'Kündigung', q: 'Wie viele Punkte gibt das Alter in der Sozialauswahl laut Punkteschema höchstens?', o: ['55', '70', '45', '100'], a: 0, w: '1 Punkt je Lebensjahr, höchstens 55.' },
{ t: 'Kündigung', q: 'Wie wird die Betriebszugehörigkeit im Punkteschema bewertet?', o: ['Bis 10 Jahre 1 Punkt je Jahr, ab dem 11. Jahr 2 Punkte je Jahr (max. 70)', '1 Punkt je Jahr, max. 55', '2 Punkte je Jahr', '5 Punkte je Jahr'], a: 0, w: 'Es werden nur Zeiten bis zum vollendeten 55. Lebensjahr berücksichtigt.' },
{ t: 'Kündigung', q: 'Wem wird in der Sozialauswahl nach Punkteschema gekündigt?', o: ['Wer die niedrigste Punktzahl hat', 'Wer die höchste Punktzahl hat', 'Wer zuletzt eingestellt wurde', 'Wer am häufigsten krank war'], a: 0, w: 'Die Kündigung soll den am wenigsten Schutzbedürftigen treffen.' },
{ t: 'Kündigung', q: 'Welche Funktion hat eine Abmahnung NICHT?', o: ['Sofortige Beendigung des Arbeitsverhältnisses', 'Rüge', 'Dokumentation', 'Warnung'], a: 0, w: 'Die Abmahnung beendet das Arbeitsverhältnis nicht, sie warnt vor der Kündigung.' },
{ t: 'Kündigung', q: 'Eine Arbeitnehmerin ist seit 5 Monaten im Betrieb und wird ohne Grund schriftlich gekündigt. Ist das zulässig?', o: ['Ja, das KSchG gilt noch nicht (Wartezeit 6 Monate)', 'Nein, jede Kündigung braucht einen Grund', 'Nein, sie ist alleinerziehend', 'Nur mit Zustimmung des Arbeitsgerichts'], a: 0, w: 'Form, Frist und Betriebsrat müssen stimmen, Diskriminierung (AGG) ist verboten.' },
{ t: 'Kündigung', q: 'Marcel wurde wegen eines Arbeitsschutzverstoßes abgemahnt und verstößt erneut gleichartig dagegen. Welche Kündigung ist möglich?', o: ['Verhaltensbedingt', 'Personenbedingt', 'Betriebsbedingt', 'Keine'], a: 0, w: 'Die einschlägige Abmahnung liegt vor.' },
{ t: 'Kündigung', q: 'Darf die Probezeit eines normalen Arbeitnehmers einseitig wegen einer zweiwöchigen Krankheit verlängert werden?', o: ['Nein', 'Ja, automatisch um die Krankheitszeit', 'Ja, nach Wunsch des Chefs', 'Ja, aber nur bis zu 12 Monate'], a: 0, w: 'Verlängerung nur im Einvernehmen, insgesamt höchstens 6 Monate.' },
{ t: 'Kündigung', q: 'Darf die Vergütung in der Probezeit vom Abschluss eines endgültigen Vertrags abhängig gemacht werden?', o: ['Nein, die Arbeit in der Probezeit muss vergütet werden', 'Ja, wenn es vereinbart wurde', 'Ja, bei Probezeiten bis 1 Monat', 'Nur bei Azubis'], a: 0, w: 'Die Probezeit ist Teil des Arbeitsverhältnisses.' },
/* --- Arbeitsgerichtsbarkeit: die 10 Fragen des Blattes --- */
{ t: 'Arbeitsgericht', q: 'Was ist das Bundesarbeitsgericht?', o: ['Ein Gericht erster Instanz für Arbeitsrecht', 'Die höchste Instanz in der Arbeitsgerichtsbarkeit', 'Eine Abteilung des Bundesverfassungsgerichts', 'Ein Schiedsgericht für Arbeitgeber und Arbeitnehmer'], a: 1, w: 'Das BAG ist die dritte und höchste Instanz.' },
{ t: 'Arbeitsgericht', q: 'Welche Aufgabe hat das Bundesarbeitsgericht in einem Revisionsverfahren?', o: ['Es überprüft neue Tatsachen und Beweise', 'Es entscheidet über die Schuldfrage', 'Es prüft, ob Rechtsfehler vorliegen', 'Es verhandelt den Fall in erster Instanz neu'], a: 2, w: 'Nur Rechtsprüfung auf Grundlage des vom LAG festgestellten Sachverhalts.' },
{ t: 'Arbeitsgericht', q: 'Welche Gerichte gehören zur Arbeitsgerichtsbarkeit?', o: ['Arbeitsgericht, Landesarbeitsgericht, Bundesarbeitsgericht', 'Amtsgericht, Landgericht, Bundesgerichtshof', 'Verwaltungsgericht, Oberverwaltungsgericht, Bundesverwaltungsgericht', 'Sozialgericht, Landessozialgericht, Bundessozialgericht'], a: 0, w: 'Drei Instanzen.' },
{ t: 'Arbeitsgericht', q: 'Woraus bestehen die Kammern bei den Arbeits- und Landesarbeitsgerichten?', o: ['Drei Berufsrichtern', 'Einem Berufsrichter und zwei ehrenamtlichen Richtern', 'Zwei Berufsrichtern und einem Schöffen', 'Vier ehrenamtlichen Richtern'], a: 1, w: 'Ein Berufsrichter plus je ein ehrenamtlicher Richter aus Arbeitgeber- und Arbeitnehmerkreisen.' },
{ t: 'Arbeitsgericht', q: 'Was ist die Hauptaufgabe der Güteverhandlung im Urteilsverfahren?', o: ['Die Beweisaufnahme durchführen', 'Eine schnelle gütliche Einigung der Parteien herbeiführen', 'Ein endgültiges Urteil fällen', 'Den Sachverhalt durch das Gericht ermitteln'], a: 1, w: 'Beschleunigung und gütliche Einigung, nur der Berufsrichter ist dabei.' },
{ t: 'Arbeitsgericht', q: 'Wann kann gegen ein Urteil eines Arbeitsgerichts Berufung eingelegt werden?', o: ['Nur, wenn das Arbeitsgericht dies zugelassen hat', 'Wenn der Streitwert über 600 Euro liegt oder es um eine Kündigung geht', 'In jedem Fall ohne Voraussetzungen', 'Erst nach einer Revision beim Bundesarbeitsgericht'], a: 1, w: 'Außerdem bei Zulassung durch das Arbeitsgericht.' },
{ t: 'Arbeitsgericht', q: 'Worin besteht der Unterschied zwischen dem Urteils- und dem Beschlussverfahren?', o: ['Im Urteilsverfahren entscheidet das Gericht per Beschluss', 'Im Urteilsverfahren ist das Gericht zur Amtsermittlung verpflichtet', 'Im Beschlussverfahren ermittelt das Gericht den Sachverhalt von sich aus', 'Es gibt keinen Unterschied'], a: 2, w: 'Beschlussverfahren: Amtsermittlung, v. a. Betriebsverfassungsrecht.' },
{ t: 'Arbeitsgericht', q: 'Wer darf die Parteien vor dem Bundesarbeitsgericht vertreten?', o: ['Jeder beliebige Bevollmächtigte', 'Nur ein zugelassener Rechtsanwalt oder Verbandsvertreter', 'Nur der Arbeitgeber selbst', 'Nur der Betriebsrat'], a: 1, w: 'Vor LAG und BAG gilt Vertretungszwang.' },
{ t: 'Arbeitsgericht', q: 'In welchen Fällen wird eine Rechtsbeschwerde beim Bundesarbeitsgericht zugelassen?', o: ['Wenn das Arbeitsgericht dies ausdrücklich anordnet', 'Nur auf Antrag einer der Parteien', 'Unter den gleichen Voraussetzungen wie eine Revision', 'Nur bei Streitigkeiten über Kündigungen'], a: 2, w: 'Rechtsbeschwerde bei Beschlüssen, Revision bei Urteilen, beide nur bei Zulassung.' },
{ t: 'Arbeitsgericht', q: 'Welche zentrale Funktion hat das Bundesarbeitsgericht neben der Rechtsprüfung?', o: ['Die Verhängung von Sanktionen gegen Unternehmen', 'Die Einheitlichkeit der Rechtsprechung und Fortbildung des Rechts', 'Die Überwachung der Landesarbeitsgerichte', 'Die Entscheidung über individuelle Arbeitsverträge'], a: 1, w: 'Außerdem z. B. Arbeitskampfrecht.' },
{ t: 'Arbeitsgericht', q: 'Wie ist ein Senat des Bundesarbeitsgerichts besetzt?', o: ['3 Berufsrichter und 2 ehrenamtliche Richter', '1 Berufsrichter und 2 ehrenamtliche Richter', '5 Berufsrichter', '2 Berufsrichter und 3 ehrenamtliche Richter'], a: 0, w: 'Ein Vorsitzender und zwei Beisitzer plus zwei ehrenamtliche Richter.' },
{ t: 'Arbeitsgericht', q: 'Der Betriebsrat streitet mit dem Arbeitgeber über die Mitbestimmung nach dem Betriebsverfassungsgesetz. Welche Verfahrensart ist richtig?', o: ['Beschlussverfahren', 'Urteilsverfahren', 'Mahnverfahren', 'Schiedsverfahren'], a: 0, w: 'Betriebsverfassungsrechtliche Streitigkeiten laufen im Beschlussverfahren mit Amtsermittlung.' },
/* --- Entgelt --- */
{ t: 'Entgelt', q: 'Bei welcher Entgeltform hängt der Lohn von der erzeugten Menge ab?', o: ['Akkordlohn', 'Zeitlohn', 'Monatsgehalt', 'Stundenlohn'], a: 0, w: 'Leistungsentgelt: Stück- oder Zeitakkord.' },
{ t: 'Entgelt', q: 'Welche Entgeltform ist der Stundenlohn der Arbeiter?', o: ['Zeitentgelt', 'Leistungsentgelt', 'Zulage', 'Beteiligung'], a: 0, w: 'Lohn nach geleisteten Stunden, Gehalt für einen Zeitraum.' },
{ t: 'Entgelt', q: 'Welche Entgeltform ist eine Umsatzprovision?', o: ['Leistungsentgelt', 'Zeitentgelt', 'Zusatzleistung', 'Sozialzulage'], a: 0, w: 'Provisionen zählen zum Leistungsentgelt.' },
{ t: 'Entgelt', q: 'Ein Zuschuss zum Bausparvertrag (VL) ist …', o: ['eine Zusatzleistung', 'ein Akkordlohn', 'eine Beteiligung', 'ein Zeitentgelt'], a: 0, w: 'Zusatzleistungen: VL, betriebliche Altersvorsorge, Sachbezüge.' },
{ t: 'Entgelt', q: 'Ein Firmenwagen zur privaten Nutzung ist …', o: ['ein Sachbezug (Zusatzleistung)', 'eine Provision', 'eine Funktionszulage', 'ein Zeitlohn'], a: 0, w: 'Weitere Sachbezüge: Arbeitskleidung, Betriebsverpflegung, Werkswohnung.' },
{ t: 'Entgelt', q: 'Eine Nachtzulage gehört zu …', o: ['den Zulagen', 'dem Leistungsentgelt', 'den Beteiligungen', 'den Zusatzleistungen'], a: 0, w: 'Erschwernis-, Sonntags-, Feiertags- und Nachtzulagen.' },
{ t: 'Entgelt', q: 'Aktienoptionen für Mitarbeiter sind …', o: ['eine Beteiligung (Kapitalbeteiligung)', 'ein Prämienlohn', 'eine Sozialzulage', 'ein Sachbezug'], a: 0, w: 'Beteiligungen: Umsatz-/Gewinnbeteiligung und Kapitalbeteiligung.' },
{ t: 'Entgelt', q: 'Wie hoch ist die Mindestausbildungsvergütung im 1. Ausbildungsjahr bei Ausbildungsbeginn 2026?', o: ['724 €', '620 €', '682 €', '854 €'], a: 0, w: '620 € war der Wert des Blattes bis 2023. 854 € gilt im 2. Jahr.' },
{ t: 'Entgelt', q: 'Wie viele Wochenstunden sind bei einer Teilzeitausbildung (§ 8 BBiG) insgesamt (Schule und Betrieb) möglich?', o: ['20 bis 30', '10 bis 20', '30 bis 35', '35 bis 40'], a: 0, w: 'Antrag gemeinsam mit dem Ausbildenden bei der IHK.' },
{ t: 'Entgelt', q: 'Nach § 17 BBiG muss die Ausbildungsvergütung …', o: ['angemessen sein und mindestens jährlich ansteigen', 'immer dem Tariflohn eines Gesellen entsprechen', 'nur im ersten Jahr gezahlt werden', 'bar ausgezahlt werden'], a: 0, w: 'Mehrarbeit ist besonders zu vergüten.' },
/* --- Abrechnung --- */
{ t: 'Abrechnung', q: 'Wie berechnet sich das gesetzliche Netto?', o: ['Brutto − Lohnsteuer − Soli − Kirchensteuer − SV-Beiträge (AN)', 'Brutto + Arbeitgeberanteile', 'Brutto − nur Lohnsteuer', 'Brutto − AG- und AN-Anteile'], a: 0, w: 'Danach folgen noch weitere Abzüge (z. B. VL-Überweisung) bis zum Auszahlungsbetrag.' },
{ t: 'Abrechnung', q: 'Was ist „Brutto gesamt“ im Blatt „Was bleibt vom Lohn?“?', o: ['Monatsgehalt plus Arbeitgeberzuschuss zu den VL', 'Gehalt minus VL', 'Gehalt plus Arbeitgeberanteile zur SV', 'Netto plus Steuern'], a: 0, w: '2.300 € + 27 € = 2.327 €.' },
{ t: 'Abrechnung', q: 'Warum werden die VL vom Nettogehalt überwiesen?', o: ['Sie fließen direkt in gesetzlich festgelegte Geldanlagen bei Bank oder Versicherung', 'Weil sie steuerfrei sind', 'Weil der Arbeitgeber sie nicht zahlen darf', 'Weil sie die Sozialversicherung senken'], a: 0, w: 'Der Arbeitgeber überweist sie direkt, deshalb mindern sie das Netto, nicht das Brutto.' },
{ t: 'Abrechnung', q: 'Wie lange müssen Gehaltsabrechnungen in der Regel aufbewahrt werden?', o: ['6 Jahre', '2 Jahre', '10 Jahre', '1 Jahr'], a: 0, w: '§ 41 EStG, sie enthalten Informationen über den Lohnsteuerabzug.' },
{ t: 'Abrechnung', q: 'Welche Steuerklasse haben Alleinerziehende?', o: ['2', '1', '3', '5'], a: 0, w: 'Klasse 2 enthält den Entlastungsbetrag für Alleinerziehende.' },
{ t: 'Abrechnung', q: 'Welche Steuerklasse gilt für verheiratete Arbeitnehmer mit höherem Gehalt als der Partner (Kombination 3/5)?', o: ['3', '4', '5', '1'], a: 0, w: 'Der Partner mit dem niedrigeren Gehalt hat Klasse 5.' },
{ t: 'Abrechnung', q: 'Welche Steuerklasse gilt für ein zweites Arbeitsverhältnis (kein Minijob)?', o: ['6', '5', '4', '2'], a: 0, w: 'Klasse 6 für Neben- und Zweitjobs.' },
{ t: 'Abrechnung', q: 'Wie hoch ist die Kirchensteuer in NRW?', o: ['9 % der Lohnsteuer', '8 % des Brutto', '9 % des Brutto', '5,5 % der Lohnsteuer'], a: 0, w: '8 % gelten z. B. in Bayern. 5,5 % ist der Soli.' },
{ t: 'Abrechnung', q: 'Wie hoch ist der Solidaritätszuschlag?', o: ['5,5 % der Lohn-/Einkommensteuer', '9 % der Lohnsteuer', '5,5 % des Brutto', '1,3 % der Lohnsteuer'], a: 0, w: 'Seit 2021 zahlen ihn nur noch Hochverdiener.' },
{ t: 'Abrechnung', q: 'Wie hoch ist laut Blatt der Arbeitnehmeranteil zur Krankenversicherung (Zusatzbeitrag Ø 1,7 %)?', o: ['8,15 %', '7,3 %', '14,6 %', '9,3 %'], a: 0, w: '7,3 % + 0,85 % (Hälfte des Zusatzbeitrags).' },
{ t: 'Abrechnung', q: 'Wie hoch ist laut Blatt der Arbeitnehmeranteil zur Pflegeversicherung für einen 25-Jährigen ohne Kinder?', o: ['2,3 %', '1,7 %', '3,4 %', '4,0 %'], a: 0, w: '1,7 % + 0,6 % Zuschlag, den der Arbeitnehmer allein trägt.' },
{ t: 'Abrechnung', q: 'Wie hoch ist der Arbeitnehmeranteil zur Rentenversicherung?', o: ['9,3 %', '18,6 %', '1,3 %', '7,3 %'], a: 0, w: '18,6 % gesamt, je zur Hälfte.' },
{ t: 'Abrechnung', q: 'Wer zahlt den Zuschlag von 0,6 % in der Pflegeversicherung für Kinderlose?', o: ['Allein der Arbeitnehmer', 'Allein der Arbeitgeber', 'Beide je zur Hälfte', 'Der Staat'], a: 0, w: 'Der Arbeitgeber zahlt immer nur seine Hälfte des Grundsatzes.' },
{ t: 'Abrechnung', q: 'Welche Sozialversicherung bezahlt allein der Arbeitgeber?', o: ['Unfallversicherung', 'Arbeitslosenversicherung', 'Pflegeversicherung', 'Rentenversicherung'], a: 0, w: 'Berufsgenossenschaft, Kosten trägt der Betrieb allein.' },
{ t: 'Abrechnung', q: 'Was bedeutet eine Beitragsbemessungsgrenze?', o: ['Über der Grenze fallen auf den übersteigenden Betrag keine SV-Beiträge mehr an', 'Mindestverdienst für Versicherungspflicht', 'Höchster Steuersatz', 'Grenze für Minijobs'], a: 0, w: '2026: Kranken-/Pflegeversicherung 5.812,50 €, Renten-/Arbeitslosenversicherung 8.450 € monatlich.' },
{ t: 'Abrechnung', q: 'Wie wird die Kirchensteuer in der Abrechnung gerundet?', o: ['Abgerundet', 'Kaufmännisch gerundet', 'Aufgerundet', 'Gar nicht'], a: 0, w: 'Kirchensteuer und Soli werden abgerundet, SV-Beiträge kaufmännisch gerundet.' },
{ t: 'Abrechnung', q: 'Wie hoch ist der Eingangssteuersatz laut Blatt?', o: ['14 %', '10 %', '24 %', '42 %'], a: 0, w: 'Spitzensteuersatz 42 %, Höchststeuersatz 45 %.' },
{ t: 'Abrechnung', q: 'Wer überweist die Lohnsteuer an das Finanzamt?', o: ['Der Arbeitgeber', 'Der Arbeitnehmer selbst', 'Die Krankenkasse', 'Das Berufskolleg'], a: 0, w: 'Der Arbeitgeber behält ein und führt ab.' },
{ t: 'Abrechnung', q: 'Wer sind die Sozialleistungsträger rechtlich?', o: ['Selbstständige Körperschaften des öffentlichen Rechts mit Selbstverwaltung', 'Staatliche Behörden', 'Private Unternehmen', 'Unselbstständige Abteilungen des Finanzamts'], a: 0, w: 'Organisation im SGB III und IV geregelt.' }
];

/* ======================= WUB – FREITEXTAUFGABEN (Kern) ======================= */
D.self.wub = [
{ t: 'Berufsausbildung', pts: 3, q: 'Das duale System hat zwei Lernorte. Nenne sie und je zwei Merkmale (Grundlage, Aufsicht).',
  m: '<b>Betrieb:</b> Ausbildung nach der Ausbildungsordnung und dem betrieblichen Ausbildungsplan, Berufsausbildungsvertrag, Ausbildungsnachweis, Aufsicht durch die <b>IHK</b>. <b>Berufsschule:</b> Unterricht nach dem Rahmenlehrplan in Lernfeldern (schulisches Curriculum), Aufsicht durch Schulleitung bzw. obere Schulaufsichtsbehörde. Rechtsgrundlage ist das <b>BBiG</b>. <i>1 P. Lernorte, je 1 P. Merkmale (max. 3).</i>' },
{ t: 'Berufsausbildung', pts: 5, q: 'Nenne je drei Pflichten des Ausbildenden und des Auszubildenden nach dem BBiG und gib bei zweien den Paragrafen an.',
  m: '<b>Ausbildender (§ 14):</b> Ausbildung planmäßig vermitteln, Ausbildungsmittel kostenfrei stellen, für Berufsschule und Prüfungen freistellen, Ausbildungsnachweis kontrollieren, nur ausbildungsbezogene Aufgaben übertragen; Vergütung (§ 17), Zeugnis (§ 16). <b>Auszubildender (§ 13):</b> Lernpflicht, Weisungen folgen, Ordnung einhalten, Geheimhaltung, Ausbildungsnachweis führen, Ausbildungsmittel pfleglich behandeln, bei Fehlen unverzüglich Bescheid geben. <i>Je 1 P. pro richtiger Pflicht (6 genannt, max. 5), Paragrafen zählen mit.</i>' },
{ t: 'Berufsausbildung', pts: 3, q: 'Nenne sechs Mindestinhalte eines Berufsausbildungsvertrags und nenne die gesetzliche Grundlage.',
  m: 'Grundlage: <b>§ 11 BBiG</b>. Mindestinhalte, z. B.: Art, sachliche und zeitliche Gliederung und Ziel · Beginn und Dauer · Maßnahmen außerhalb der Ausbildungsstätte · tägliche Ausbildungszeit · <b>Probezeit</b> · Zahlung und Höhe der Vergütung · Urlaub · Kündigungsvoraussetzungen · Hinweise auf Tarifverträge/Betriebsvereinbarungen · Form des Ausbildungsnachweises. <i>1 P. Grundlage, je 1 P. für 2 Inhalte (max. 3).</i>' },
{ t: 'Berufsausbildung', pts: 4, q: 'Erkläre die Probezeit im Ausbildungsverhältnis: Dauer, Kündigung in der Probezeit und Kündigung nach der Probezeit.',
  m: '<b>Dauer:</b> mindestens 1, höchstens 4 Monate (§ 20 BBiG). <b>In der Probezeit:</b> von beiden Seiten jederzeit <b>ohne Kündigungsfrist</b> und ohne Grund, schriftlich (§ 22 Abs. 1). <b>Nach der Probezeit:</b> der Betrieb nur <b>fristlos aus wichtigem Grund</b> (binnen 2 Wochen ab Kenntnis), der Azubi mit <b>4 Wochen</b> Frist, wenn er die Ausbildung aufgibt oder den Beruf wechselt; schriftlich mit Angabe der Gründe (§ 22 Abs. 2 und 3). <i>1 P. Dauer, 1 P. Probezeit, 2 P. danach.</i>' },
{ t: 'Berufsausbildung', pts: 5, q: 'Notiere die wichtigsten Aspekte des Arbeitszeitgesetzes: werktägliche Arbeitszeit, maximale tägliche Arbeitszeit, Pause bei 8,5 Stunden, Mindest-Ruhezeit, Sonntagsarbeit.',
  m: 'Werktägliche Arbeitszeit <b>8 Stunden</b> · maximal <b>10 Stunden</b> täglich (bis 60 Std./Woche), wenn innerhalb von 6 Monaten im Schnitt 8 Stunden nicht überschritten werden · Pause bei 8,5 Stunden mindestens <b>30 Minuten</b> (mehr als 6 bis 9 Std.) · Mindest-Ruhezeit <b>11 Stunden</b> · Sonntagsarbeit grundsätzlich <b>verboten</b> (Ausnahmen z. B. Krankenhaus, Gastronomie). <i>Je 1 P.</i>' },
{ t: 'Kündigung', pts: 5, q: 'Fallaufgabe: Frau K. arbeitet seit 3 Jahren in einem Betrieb mit 40 Beschäftigten. Am 28.10. erhält sie per WhatsApp die Nachricht: „Du bist entlassen, weil du dreimal zu spät gekommen bist.“ Beurteile, ob die Kündigung wirksam ist (mit gesetzlicher Grundlage).',
  m: '<b>Unwirksam.</b> (1) <b>Form:</b> Kündigung braucht Schriftform, die elektronische Form ist ausgeschlossen (<b>§ 623 BGB</b>), WhatsApp genügt nicht. (2) Das <b>KSchG gilt</b> (länger als 6 Monate, mehr als 10 Beschäftigte, § 1 KSchG). Die Kündigung wäre <b>verhaltensbedingt</b> und müsste sozial gerechtfertigt sein. (3) Bei verhaltensbedingter Kündigung ist in der Regel eine <b>vorherige Abmahnung</b> nötig, die fehlt. (4) Falls ein Betriebsrat besteht, muss er angehört werden (<b>§ 102 BetrVG</b>). (5) Frist nach § 622 BGB (3 Jahre: 1 Monat zum Monatsende bei Kündigung durch den Arbeitgeber). <i>1 P. je genannter Punkt, max. 5.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Unterscheide ordentliche und außerordentliche Kündigung. Nenne je ein Merkmal und die Rechtsgrundlage der außerordentlichen Kündigung.',
  m: '<b>Ordentliche Kündigung:</b> mit gesetzlicher oder vertraglicher Kündigungsfrist (§ 622 BGB), bei Geltung des KSchG nur bei sozialer Rechtfertigung. <b>Außerordentliche (fristlose) Kündigung:</b> <b>§ 626 BGB</b>, ohne Frist, nur aus <b>wichtigem Grund</b> (Fortsetzung unzumutbar, z. B. Diebstahl, Tätlichkeit), innerhalb von <b>2 Wochen</b> nach Kenntnis der Tatsachen. <i>1 P. ordentlich, 1 P. außerordentlich, 1 P. Rechtsgrundlage/Frist.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Nenne die drei Gruppen von Kündigungsgründen nach § 1 Abs. 2 KSchG, gib je ein Beispiel und nenne die jeweilige Voraussetzung.',
  m: '<b>Personenbedingt</b> (z. B. lang andauernde Krankheit mit negativer Prognose) · <b>verhaltensbedingt</b> (z. B. wiederholtes Zuspätkommen; Voraussetzung: <b>Abmahnung</b>) · <b>betriebsbedingt</b> (z. B. Wegfall des Arbeitsplatzes durch Umsatzrückgang; Voraussetzung: <b>Sozialauswahl</b>). <i>Je 1 P. pro Gruppe mit Beispiel.</i>' },
{ t: 'Kündigung', pts: 6, q: 'Verfasse eine Abmahnung an Sarah Klein (Pers.-Nr. 345, Schulweg 9, 70771 Leinfelden-Echterdingen). Vereinbarter Arbeitsbeginn 07:00 Uhr ohne Gleitzeit. Laut Zeiterfassung begann sie am Di 2. Juni um 07:20, am Mi 3. Juni um 08:15 und am Mi 10. Juni um 07:30 Uhr.',
  m: '<b>Muss enthalten:</b> Betreff „Abmahnung“, Empfängerin mit Anschrift, Datum, Absender · <b>genaue Beschreibung</b> der drei Verspätungen mit Datum, Uhrzeit und Dauer (20 Min., 1 Std. 15 Min., 30 Min.) · die verletzte Pflicht (Arbeitsbeginn 07:00 Uhr) · <b>Rüge</b> und <b>Aufforderung</b>, künftig pünktlich zu sein · <b>Androhung</b> arbeitsrechtlicher Konsequenzen bis zur Kündigung bei Wiederholung · Hinweis auf <b>Personalakte</b> und Möglichkeit zur Stellungnahme · Unterschrift. Sachlich, ohne Beleidigungen, ohne die pünktlichen oder zu frühen Tage zu erwähnen. <i>Je 1 P. für: Form/Adressat, genaue Daten, verletzte Pflicht, Rüge/Aufforderung, Androhung, Personalakte/Unterschrift.</i>' },
{ t: 'Kündigung', pts: 4, q: 'Funktionen und Bestandteile einer Abmahnung: Nenne die drei Funktionen und vier Bestandteile.',
  m: '<b>Funktionen:</b> Rüge-, Dokumentations- (Hinweis-) und Warnfunktion. <b>Bestandteile:</b> genaue Beschreibung des Fehlverhaltens (Datum, Uhrzeit), verletzte Pflicht, Aufforderung zu vertragsgemäßem Verhalten, Androhung von Konsequenzen bis zur Kündigung, Aufnahme in die Personalakte, Unterschrift. <i>2 P. Funktionen, 2 P. Bestandteile.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Eva T. (43 Jahre, verheiratet, 3 Kinder, 8 Jahre im Betrieb, zweimal über 8 Wochen krank, keine Besserung in Sicht) soll gekündigt werden. Welcher Kündigungsgrund liegt vor, gilt das KSchG, welche Frist gilt?',
  m: 'Grund: <b>personenbedingt</b> (Krankheit, § 1 Abs. 2 KSchG). Das KSchG ist <b>anwendbar</b> (8 Jahre, über 6 Monate). Kündigung möglich bei negativer Gesundheitsprognose und erheblicher Betriebsbelastung nach Interessenabwägung (BEM prüfen). Frist bei Kündigung durch den Arbeitgeber: <b>3 Monate zum Monatsende</b> (ab 8 Jahren). Schriftform und Betriebsrat nötig. <i>Je 1 P.: Grund, KSchG, Frist.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Mehmet A. (59 Jahre, 28 Jahre im Betrieb, zufriedenstellende Leistungen, Probleme mit der Digitalisierung) soll gekündigt werden. Beurteile die Kündigung.',
  m: 'KSchG <b>anwendbar</b>. Mögliche Einordnung <b>personenbedingt</b> (Fähigkeiten), keine Pflichtverletzung, also nicht verhaltensbedingt. <b>Eher nicht gerechtfertigt</b>: Leistungen zufriedenstellend, mildere Mittel (<b>Schulung/Weiterbildung</b>) nicht ausgeschöpft, sehr lange Betriebszugehörigkeit und hohes Alter. Wäre sie doch möglich, gilt die Frist von <b>7 Monaten</b> zum Monatsende. <i>1 P. Grund/KSchG, 1 P. Beurteilung, 1 P. Begründung.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Büsra P. (22 Jahre, alleinerziehend, 5 Monate im Betrieb als Sekretärin, sehr gute Leistungen) wird gekündigt. Ist die Kündigung möglich? Begründe mit dem KSchG.',
  m: 'Das <b>KSchG gilt nicht</b>, weil das Arbeitsverhältnis noch nicht länger als <b>6 Monate</b> besteht (§ 1 KSchG). Die Kündigung braucht <b>keinen Kündigungsgrund</b> und ist rechtlich <b>möglich</b>, wenn <b>Schriftform</b>, <b>Frist</b> (in der Probezeit 2 Wochen) und ggf. <b>Betriebsrat</b> eingehalten sind. Grenzen: Sonderkündigungsschutz (hier nicht, sie ist nicht schwanger) und Diskriminierungsverbot (AGG). <i>1 P. KSchG nicht anwendbar, 1 P. kein Grund nötig, 1 P. Form/Frist/Betriebsrat.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Marcel S. (30 Jahre, 7 Jahre Chemielaborant, bereits eine Abmahnung wegen Nichteinhaltung von Arbeitsschutzmaßnahmen). Unter welcher Bedingung ist eine Kündigung gerechtfertigt, und welche Frist gilt?',
  m: 'Grund <b>verhaltensbedingt</b>. Gerechtfertigt, wenn er <b>erneut</b> in gleicher Weise gegen den Arbeitsschutz verstößt (die einschlägige <b>Abmahnung</b> liegt vor; Arbeitsschutz ist besonders gewichtig). Wegen der alten Sache allein nicht. Frist bei Kündigung durch den Arbeitgeber: <b>2 Monate zum Monatsende</b> (ab 5 Jahren). <i>1 P. Grund, 1 P. Bedingung, 1 P. Frist.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Chiara ist im dritten Monat ihrer Probezeit zwei Wochen krank. Ihr Chef meint, dass sich die Probezeit nun um zwei Wochen verlängert. Stimmt das? Begründe.',
  m: '<b>Nein.</b> Die Probezeit endet mit der vereinbarten Dauer (höchstens 6 Monate, <b>§ 622 Abs. 3 BGB</b>); Krankheit verlängert sie nicht automatisch. Eine Verlängerung geht nur <b>im Einvernehmen</b> und insgesamt bis höchstens 6 Monate. Zusatz: Bei <b>Auszubildenden</b> verlängert sich die Probezeit nur, wenn die Unterbrechung mehr als <b>ein Drittel</b> der Probezeit beträgt (<b>§ 20 BBiG</b>). <i>1 P. Nein, 1 P. Begründung, 1 P. Rechtsgrundlage.</i>' },
{ t: 'Kündigung', pts: 3, q: 'Ein neuer Mitarbeiter erhält für die einmonatige Probezeit nur dann eine Vergütung, wenn ein endgültiger Arbeitsvertrag geschlossen wird. Ist das rechtens? Begründe.',
  m: '<b>Nein.</b> Die Probezeit ist <b>Teil des Arbeitsverhältnisses</b>, für geleistete Arbeit besteht ein <b>Anspruch auf Vergütung</b> (§ 611a BGB), mindestens in Höhe des <b>Mindestlohns</b> (MiLoG). Die Vereinbarung ist unwirksam. <i>1 P. Nein, 1 P. Teil des Arbeitsverhältnisses, 1 P. Vergütungsanspruch/Rechtsgrundlage.</i>' },
{ t: 'Arbeitsgericht', pts: 3, q: 'Beschreibe den Instanzenzug der Arbeitsgerichtsbarkeit mit der Besetzung der Gerichte.',
  m: '<b>1. Instanz Arbeitsgericht</b> (Kammer: 1 Berufsrichter + je 1 ehrenamtlicher Richter Arbeitgeber-/Arbeitnehmerseite) → <b>Berufung/Beschwerde</b> → <b>2. Instanz Landesarbeitsgericht</b> (Kammer, wie oben) → <b>Revision/Rechtsbeschwerde</b> → <b>3. Instanz Bundesarbeitsgericht</b> (Senat: 3 Berufsrichter + 2 ehrenamtliche Richter). <i>1 P. Reihenfolge, 1 P. Rechtsmittel, 1 P. Besetzung.</i>' },
{ t: 'Arbeitsgericht', pts: 4, q: 'Beschreibe den Ablauf eines Verfahrens in der ersten Instanz (Urteilsverfahren) und nenne die Bedingungen für die Berufung.',
  m: 'Wenige Wochen nach der Klage <b>Güteverhandlung</b> (nur Berufsrichter, Ziel gütliche Einigung und Beschleunigung). Scheitert sie: <b>Kammerverhandlung</b> mit den ehrenamtlichen Richtern (gleiches Stimmrecht), Urteil. <b>Berufung</b> zum LAG: wenn zugelassen, bei Beschwer über <b>600 €</b> oder bei Streit über Bestehen/Nichtbestehen/<b>Kündigung</b> eines Arbeitsverhältnisses. <i>2 P. Ablauf, 2 P. Berufung.</i>' },
{ t: 'Arbeitsgericht', pts: 3, q: 'Unterscheide Urteils- und Beschlussverfahren und nenne ein Beispiel für das Beschlussverfahren.',
  m: '<b>Urteilsverfahren:</b> Parteien tragen die Tatsachen selbst vor und beweisen sie (Ansprüche aus Arbeitsverhältnis, z. B. Kündigungsschutzklage). <b>Beschlussverfahren:</b> Gericht <b>ermittelt von Amts wegen</b> (Amtsermittlung), z. B. Streit um Mitbestimmung nach dem <b>Betriebsverfassungsgesetz</b>. <i>Je 1 P.</i>' },
{ t: 'Entgelt', pts: 5, q: 'Nenne die fünf Entgeltformen und je ein Beispiel.',
  m: '<b>Zeitentgelt</b> (Stundenlohn, Monatsgehalt) · <b>Leistungsentgelt</b> (Akkordlohn, Provision, Prämie) · <b>Zulagen</b> (Nacht-, Sonntagszulage, Funktionszulage) · <b>Beteiligungen</b> (Gewinnbeteiligung, Aktienoptionen) · <b>Zusatzleistungen</b> (vermögenswirksame Leistungen, Firmenwagen, betriebliche Altersvorsorge). <i>Je 1 P.</i>' },
{ t: 'Entgelt', pts: 3, q: 'Teilzeitausbildung nach § 8 BBiG: Wer kann sie beantragen, wie viele Wochenstunden sind möglich und wo wird der Antrag gestellt?',
  m: 'Mit Begründung, v. a. <b>Alleinerziehende und junge Eltern</b> sowie Azubis, die in der Familie einen Pflegefall betreuen. <b>20 bis 30 Wochenstunden</b> (Schule und Betrieb zusammen). Antrag <b>gemeinsam mit dem Ausbildenden bei der IHK</b>. Hilfen: Berufsausbildungsbeihilfe, Kindergeld. <i>Je 1 P.</i>' },
{ t: 'Abrechnung', pts: 4, q: 'Beschreibe die fünf Schritte zur Erstellung einer Gehaltsabrechnung und nenne zwei gesetzliche Vorgaben dazu.',
  m: '1. Bruttogehalt notieren · 2. Steuern und Sozialversicherungsbeiträge berechnen · 3. Nettogehalt ermitteln · 4. weitere Abzüge und Zuschüsse berechnen · 5. Auszahlungsbetrag ermitteln. Vorgaben: Abrechnung monatlich und korrekt nach <b>§ 108 GewO</b>, Aufbewahrung <b>6 Jahre</b> (<b>§ 41 EStG</b>). <i>3 P. Schritte, 1 P. Vorgaben.</i>' },
{ t: 'Abrechnung', pts: 4, q: 'Erkläre den Unterschied zwischen Brutto gesamt, gesetzlichem Netto und Auszahlungsbetrag und nenne die Rolle der vermögenswirksamen Leistungen.',
  m: '<b>Brutto gesamt</b> = Gehalt + Arbeitgeberzuschuss zur VL. <b>Gesetzliches Netto</b> = Brutto gesamt − Lohnsteuer, Soli, Kirchensteuer − Sozialversicherungsbeiträge (Arbeitnehmeranteil). <b>Auszahlungsbetrag</b> = gesetzliches Netto − Überweisung der VL (und weitere Abzüge). Die VL müssen in gesetzlich festgelegte Anlagen fließen (z. B. Bausparvertrag) und werden vom Arbeitgeber direkt überwiesen, deshalb vom Netto abgezogen. <i>Je 1 P. pro Begriff, 1 P. VL.</i>' },
{ t: 'Abrechnung', pts: 3, q: 'Ordne die Steuerklassen 1 bis 6 den Lebenssituationen zu.',
  m: '<b>1</b> ledig · <b>2</b> alleinerziehend · <b>3</b> verheiratet mit höherem Gehalt als der Partner · <b>4</b> verheiratet mit ähnlichem Gehalt · <b>5</b> verheiratet mit niedrigerem Gehalt (Partner Klasse 3) · <b>6</b> Neben- und Zweitjobs (kein Minijob). <i>Je 1 P. für 2 richtig zugeordnete Klassen.</i>' },
{ t: 'Abrechnung', pts: 3, q: 'Nenne die Abzüge von der Ausbildungsvergütung und sage, wer jeweils trägt (Arbeitnehmer, Arbeitgeber, beide).',
  m: 'Lohnsteuer, Kirchensteuer, Soli: <b>Arbeitnehmer</b> (Arbeitgeber überweist) · Kranken-, Pflege-, Renten-, Arbeitslosenversicherung: <b>beide je zur Hälfte</b> (Kinderlosenzuschlag zur Pflege: nur Arbeitnehmer) · Unfallversicherung (Berufsgenossenschaft): <b>Arbeitgeber allein</b>. <i>1 P. Steuern, 1 P. SV, 1 P. Unfallversicherung/Zuschlag.</i>' }
];


/* ======================= ZUSATZ: Steuererklärung, Soziale Sicherung (nicht in den Unterlagen) ======================= */
D.lern.wub.push({ id: 'zs1', title: 'Zusatz A · Steuererklärung (nicht in euren Unterlagen)', html: "<div class=\"warn\"><b>Zusatz A:</b> Dieses Thema steht auf eurer Moodle-Themenliste, aber <b>nicht in den hochgeladenen Unterlagen</b>. Ich habe es aus dem geltenden Recht aufgebaut (Zahlen Stand 2026, online geprüft). Wenn es in der Klausur nicht dran kommt, kannst du es auslassen. Im Probetest wird es nicht abgefragt, die Karten und Quizfragen sind mit „Zusatz“ markiert.</div><h4>Steuererklärung</h4>\n<p>Die Lohnsteuer ist nur eine <b>Vorauszahlung</b>. In der <b>Einkommensteuererklärung</b> (Anlage N für Arbeitnehmer, meist über ELSTER) wird das Jahr (Kalenderjahr) endgültig abgerechnet. Danach gibt es eine <b>Erstattung</b> oder eine <b>Nachzahlung</b>.</p>\n<div class=\"scroll\"><table class=\"tbl\"><thead><tr><th>Schritt</th><th>Inhalt</th></tr></thead><tbody>\n<tr><td>1. Einkünfte</td><td>7 Einkunftsarten: Land- und Forstwirtschaft, Gewerbebetrieb, selbständige Arbeit, <b>nichtselbständige Arbeit</b>, Kapitalvermögen, Vermietung und Verpachtung, sonstige Einkünfte. Von den Einnahmen werden die <b>Werbungskosten</b> abgezogen.</td></tr>\n<tr><td>2. Abzüge</td><td><b>Sonderausgaben</b> (z. B. Beiträge zu Kranken-, Pflege- und Rentenversicherung, Kirchensteuer, Spenden) und <b>außergewöhnliche Belastungen</b> (z. B. Krankheitskosten über der zumutbaren Eigenbelastung), Freibeträge</td></tr>\n<tr><td>3. Ergebnis</td><td>= <b>zu versteuerndes Einkommen</b> → Steuer nach dem Tarif (bis zum <b>Grundfreibetrag von 12.348 €</b> im Jahr 2026 steuerfrei; 2025: 12.096 €) − bereits gezahlte Lohnsteuer = Erstattung oder Nachzahlung</td></tr></tbody></table></div>\n<p><b>Werbungskosten</b> sind Ausgaben für den Beruf: Fahrten zur Arbeit, Arbeitsmittel, Fortbildung, Bewerbungskosten, Gewerkschaftsbeitrag. Das Finanzamt setzt automatisch den <b>Arbeitnehmer-Pauschbetrag von 1.230 €</b> an. Nur wer <b>mehr</b> nachweist, bekommt die tatsächlichen Kosten.<br>\n<b>Entfernungspauschale seit 2026: 0,38 € je Kilometer der einfachen Strecke, ab dem ersten Kilometer.</b> Beispiel: 15 km · 220 Tage · 0,38 € = 1.254 €. (2025 galten noch 0,30 € für die ersten 20 km.)</p>\n<p><b>Fristen:</b> Wer zur Abgabe verpflichtet ist und die Erklärung selbst macht, muss bis zum <b>31. Juli des Folgejahres</b> abgeben (Steuerjahr 2025: 31.7.2026). Mit Steuerberater oder Lohnsteuerhilfeverein gilt eine längere Frist (Steuerjahr 2025: 28.2.2027). Wer nicht verpflichtet ist, kann freiwillig abgeben (Antragsveranlagung, bis zu 4 Jahre rückwirkend).<br>\n<b>Pflicht</b> besteht z. B. bei Steuerklasse III/V (bzw. IV mit Faktor), bei Nebeneinkünften über 410 € oder bei Lohnersatzleistungen (z. B. Arbeitslosengeld I, Elterngeld) über 410 €. Gegen den <b>Steuerbescheid</b> kann man innerhalb von <b>1 Monat</b> nach Bekanntgabe <b>Einspruch</b> einlegen.</p>" });
D.lern.wub.push({ id: 'zs2', title: 'Zusatz B · Soziale Sicherung (nicht in euren Unterlagen)', html: "<div class=\"warn\"><b>Zusatz B:</b> Dieses Thema steht auf eurer Moodle-Themenliste, aber <b>nicht in den hochgeladenen Unterlagen</b>. Ich habe es aus dem geltenden Recht aufgebaut (Zahlen Stand 2026, online geprüft). Wenn es in der Klausur nicht dran kommt, kannst du es auslassen. Im Probetest wird es nicht abgefragt, die Karten und Quizfragen sind mit „Zusatz“ markiert.</div>\n<div class=\"box\"><b>Sozialstaatsprinzip</b> (Art. 20 GG): Der Staat sichert die Bürger gegen die großen Lebensrisiken ab. Das deutsche System beruht auf drei Prinzipien der Sicherung: <b>Versicherung</b>, <b>Versorgung</b> und <b>Fürsorge</b>.</div>\n\n<h4>Die fünf Zweige der Sozialversicherung</h4>\n<div class=\"scroll\"><table class=\"tbl\"><thead><tr><th>Zweig</th><th>Risiko</th><th>Träger</th><th>Leistungen (Auswahl)</th></tr></thead><tbody>\n<tr><td><b>Krankenversicherung</b></td><td>Krankheit</td><td>Krankenkassen</td><td>Behandlung, Medikamente, <b>Krankengeld</b> ab der 7. Woche (70 % des Brutto, höchstens 90 % des Netto); davor zahlt der AG <b>6 Wochen den Lohn fort</b></td></tr>\n<tr><td><b>Pflegeversicherung</b></td><td>Pflegebedürftigkeit</td><td>Pflegekassen (bei den Krankenkassen)</td><td>Pflegegrade 1 bis 5, Pflegegeld, Sachleistungen</td></tr>\n<tr><td><b>Rentenversicherung</b></td><td>Alter, Erwerbsminderung, Tod</td><td>Deutsche Rentenversicherung</td><td>Altersrente (Regelaltersgrenze schrittweise 67), Erwerbsminderungsrente, Hinterbliebenenrente, Reha</td></tr>\n<tr><td><b>Arbeitslosenversicherung</b></td><td>Arbeitslosigkeit</td><td>Bundesagentur für Arbeit</td><td><b>Arbeitslosengeld I</b>: 60 % des Netto (mit Kind 67 %), Vermittlung, Weiterbildung</td></tr>\n<tr><td><b>Unfallversicherung</b></td><td>Arbeitsunfall, Wegeunfall, Berufskrankheit</td><td>Berufsgenossenschaften, Unfallkassen</td><td>Heilbehandlung, Verletztengeld, Unfallrente. <b>Beitrag zahlt nur der Arbeitgeber.</b></td></tr></tbody></table></div>\n<p class=\"muted\">Reihenfolge der Entstehung: Kranken- (1883), Unfall- (1884), Renten- (1889), Arbeitslosen- (1927), Pflegeversicherung (1995). Beiträge zahlen Arbeitnehmer und Arbeitgeber je zur Hälfte (Ausnahmen: Unfallversicherung, Kinderlosenzuschlag, Zusatzbeitrag).</p>\n\n<h4>Prinzipien der Sozialversicherung</h4>\n<div class=\"scroll\"><table class=\"tbl\"><thead><tr><th>Prinzip</th><th>Bedeutung</th></tr></thead><tbody>\n<tr><td><b>Solidarprinzip</b></td><td>Die Gemeinschaft trägt das Risiko des Einzelnen. Beitrag nach Einkommen, Leistung nach Bedarf (typisch in der Krankenversicherung: Gesunde zahlen für Kranke, Gutverdiener für Geringverdiener).</td></tr>\n<tr><td><b>Äquivalenzprinzip</b></td><td>Leistung richtet sich nach der Beitragshöhe und -dauer (typisch in der Rentenversicherung: wer mehr und länger einzahlt, bekommt mehr Rente).</td></tr>\n<tr><td><b>Umlageverfahren / Generationenvertrag</b></td><td>Die Beiträge der heute Erwerbstätigen finanzieren die Renten der heutigen Rentner. Es wird kein Kapitalstock angespart. Problem: demografischer Wandel (mehr Rentner je Beitragszahler).</td></tr>\n<tr><td><b>Pflichtversicherung</b></td><td>Arbeitnehmer sind bis zur Versicherungspflichtgrenze (Krankenversicherung) kraft Gesetz versichert.</td></tr>\n<tr><td><b>Selbstverwaltung</b></td><td>Die Träger verwalten sich selbst (Vertreter der Versicherten und Arbeitgeber), unter staatlicher Rechtsaufsicht.</td></tr>\n<tr><td><b>Subsidiarität</b></td><td>Erst Eigenverantwortung und Familie, dann die Gemeinschaft, zuletzt der Staat.</td></tr></tbody></table></div>\n\n<h4>Versicherung · Versorgung · Fürsorge</h4>\n<div class=\"scroll\"><table class=\"tbl\"><thead><tr><th>Prinzip</th><th>Voraussetzung</th><th>Finanzierung</th><th>Beispiel</th></tr></thead><tbody>\n<tr><td><b>Versicherung</b></td><td>Beitragszahlung, Pflichtmitgliedschaft</td><td>Beiträge</td><td>Sozialversicherung</td></tr>\n<tr><td><b>Versorgung</b></td><td>Besonderes Opfer oder Dienst für die Allgemeinheit</td><td>Steuern</td><td>Beamtenpension, Kriegsopferversorgung</td></tr>\n<tr><td><b>Fürsorge</b></td><td>Bedürftigkeit, Antrag, Bedürftigkeitsprüfung</td><td>Steuern</td><td>Sozialhilfe, Grundsicherung (Bürgergeld bzw. Nachfolgeregelung)</td></tr></tbody></table></div>\n\n<h4>Drei Säulen der Altersvorsorge</h4>\n<p>1. <b>Gesetzliche Rente</b> (wichtigste Säule) · 2. <b>Betriebliche Altersversorgung</b> (Arbeitgeber) · 3. <b>Private Vorsorge</b> (z. B. Riester, Rürup, eigene Ersparnisse).</p>" });
D.cards.wub = D.cards.wub.concat([{"t":"Zusatz: Steuererklärung","q":"Warum gibt es eine Steuererklärung, obwohl Lohnsteuer abgeführt wird?","a":"Lohnsteuer ist nur eine Vorauszahlung. Die Einkommensteuererklärung rechnet das Jahr endgültig ab: Erstattung oder Nachzahlung."},{"t":"Zusatz: Steuererklärung","q":"Werbungskosten: Beispiele und Pauschbetrag?","a":"Fahrten zur Arbeit, Arbeitsmittel, Fortbildung, Gewerkschaftsbeitrag. Arbeitnehmer-Pauschbetrag 1.230 € wird automatisch angesetzt; höhere Kosten nur mit Nachweis."},{"t":"Zusatz: Steuererklärung","q":"Entfernungspauschale 2026?","a":"0,38 € je km der einfachen Strecke, ab dem 1. km. 15 km · 220 Tage · 0,38 € = 1.254 €."},{"t":"Zusatz: Steuererklärung","q":"Sonderausgaben und außergewöhnliche Belastungen: Beispiele?","a":"Sonderausgaben: Versicherungsbeiträge (Vorsorge), Kirchensteuer, Spenden. Außergewöhnliche Belastungen: Krankheitskosten, Unterhalt (über der zumutbaren Eigenbelastung)."},{"t":"Zusatz: Steuererklärung","q":"Wie hoch ist der Grundfreibetrag?","a":"2026: 12.348 € (2025: 12.096 €). Bis dahin ist das Einkommen steuerfrei."},{"t":"Zusatz: Steuererklärung","q":"Abgabefristen der Steuererklärung?","a":"Selbst erstellt: 31. Juli des Folgejahres (Steuerjahr 2025: 31.7.2026). Mit Steuerberater/Lohnsteuerhilfeverein später (Steuerjahr 2025: 28.2.2027)."},{"t":"Zusatz: Steuererklärung","q":"Wann muss ich eine Steuererklärung abgeben, wann kann ich?","a":"Pflicht z. B. bei Steuerklasse III/V, Nebeneinkünften über 410 €, Lohnersatzleistungen über 410 €. Sonst freiwillig (Antragsveranlagung) bis zu 4 Jahre rückwirkend."},{"t":"Zusatz: Steuererklärung","q":"Welche Frist gilt für den Einspruch gegen den Steuerbescheid?","a":"1 Monat nach Bekanntgabe des Steuerbescheids."},{"t":"Zusatz: Soziale Sicherung","q":"Die fünf Zweige der Sozialversicherung mit Träger?","a":"Kranken (Krankenkassen) · Pflege (Pflegekassen) · Renten (Deutsche Rentenversicherung) · Arbeitslosen (Bundesagentur für Arbeit) · Unfall (Berufsgenossenschaften, Unfallkassen)."},{"t":"Zusatz: Soziale Sicherung","q":"Wer zahlt die Unfallversicherung?","a":"Allein der Arbeitgeber (Beitrag nach Gefahrklasse und Lohnsumme)."},{"t":"Zusatz: Soziale Sicherung","q":"Solidarprinzip?","a":"Gemeinschaft trägt Risiko des Einzelnen: Beitrag nach Einkommen, Leistung nach Bedarf (z. B. Krankenversicherung)."},{"t":"Zusatz: Soziale Sicherung","q":"Äquivalenzprinzip?","a":"Leistung richtet sich nach Beitragshöhe und -dauer, z. B. die Rente."},{"t":"Zusatz: Soziale Sicherung","q":"Umlageverfahren und Generationenvertrag?","a":"Beiträge der heute Erwerbstätigen zahlen die heutigen Renten, kein Kapitalstock. Problem: demografischer Wandel."},{"t":"Zusatz: Soziale Sicherung","q":"Versicherung, Versorgung, Fürsorge: Unterschied?","a":"Versicherung: Beiträge (Sozialversicherung). Versorgung: Sonderopfer, Steuern (Beamtenpension). Fürsorge: Bedürftigkeit, Steuern (Sozialhilfe/Grundsicherung)."},{"t":"Zusatz: Soziale Sicherung","q":"Krankengeld und Entgeltfortzahlung?","a":"Der Arbeitgeber zahlt bis zu 6 Wochen den Lohn fort. Danach Krankengeld: 70 % des Brutto, höchstens 90 % des Netto."},{"t":"Zusatz: Soziale Sicherung","q":"Höhe Arbeitslosengeld I?","a":"60 % des pauschalierten Nettoentgelts, mit mindestens einem Kind 67 %."},{"t":"Zusatz: Soziale Sicherung","q":"Drei Säulen der Altersvorsorge?","a":"Gesetzliche Rente · betriebliche Altersversorgung · private Vorsorge (z. B. Riester, Rürup)."}]);
D.mc.wub = D.mc.wub.concat([{"t":"Zusatz: Steuererklärung","q":"Wie hoch ist der Arbeitnehmer-Pauschbetrag?","o":["1.230 €","12.348 €","603 €","2.000 €"],"a":0,"w":"Er wird automatisch als Werbungskosten angesetzt. 12.348 € ist der Grundfreibetrag 2026."},{"t":"Zusatz: Steuererklärung","q":"Welche Ausgabe zählt zu den Werbungskosten?","o":["Fahrtkosten zur Arbeit","Spenden","Krankheitskosten","Kirchensteuer"],"a":0,"w":"Spenden und Kirchensteuer sind Sonderausgaben, Krankheitskosten sind außergewöhnliche Belastungen."},{"t":"Zusatz: Steuererklärung","q":"Spenden gehören steuerlich zu …","o":["Sonderausgaben","Werbungskosten","Außergewöhnlichen Belastungen","Betriebsausgaben"],"a":0,"w":"Auch Versicherungsbeiträge und Kirchensteuer."},{"t":"Zusatz: Steuererklärung","q":"Krankheitskosten gehören steuerlich zu …","o":["Außergewöhnlichen Belastungen","Sonderausgaben","Werbungskosten","Sozialversicherungsbeiträgen"],"a":0,"w":"Nur soweit sie die zumutbare Eigenbelastung übersteigen."},{"t":"Zusatz: Steuererklärung","q":"Wie hoch ist die Entfernungspauschale 2026?","o":["0,38 € je Entfernungskilometer ab dem ersten km","0,30 € je km für alle Kilometer","0,38 € nur ab dem 21. km","0,50 € je km"],"a":0,"w":"Seit 1.1.2026 einheitlich 38 Cent ab dem ersten Kilometer."},{"t":"Zusatz: Steuererklärung","q":"Bis wann muss eine selbst erstellte Steuererklärung für 2025 abgegeben werden (Pflichtveranlagung)?","o":["31. Juli 2026","31. Mai 2026","31. Dezember 2026","28. Februar 2027"],"a":0,"w":"Der 28.2.2027 gilt nur mit Steuerberater oder Lohnsteuerhilfeverein."},{"t":"Zusatz: Steuererklärung","q":"Wie lange hat man Zeit für den Einspruch gegen einen Steuerbescheid?","o":["1 Monat nach Bekanntgabe","1 Woche","3 Wochen","3 Monate"],"a":0,"w":"Danach wird der Bescheid bestandskräftig."},{"t":"Zusatz: Steuererklärung","q":"Warum gibt es eine Erstattung nach der Steuererklärung?","o":["Die Lohnsteuer ist nur eine Vorauszahlung und war höher als die tatsächliche Steuer","Das Finanzamt zahlt Sozialversicherung zurück","Der Soli wird immer erstattet","Der Arbeitgeber hat zu viel überwiesen"],"a":0,"w":"In der Veranlagung werden Werbungskosten, Sonderausgaben usw. berücksichtigt."},{"t":"Zusatz: Soziale Sicherung","q":"Welche Versicherung gehört NICHT zur gesetzlichen Sozialversicherung?","o":["Private Haftpflichtversicherung","Pflegeversicherung","Unfallversicherung","Arbeitslosenversicherung"],"a":0,"w":"Die fünf Zweige sind Kranken-, Pflege-, Renten-, Arbeitslosen- und Unfallversicherung."},{"t":"Zusatz: Soziale Sicherung","q":"Wer ist Träger der Arbeitslosenversicherung?","o":["Bundesagentur für Arbeit","Deutsche Rentenversicherung","Berufsgenossenschaft","Krankenkasse"],"a":0,"w":"Sie zahlt das Arbeitslosengeld I."},{"t":"Zusatz: Soziale Sicherung","q":"Wer ist Träger der gesetzlichen Unfallversicherung?","o":["Berufsgenossenschaften und Unfallkassen","Krankenkassen","Bundesagentur für Arbeit","Finanzamt"],"a":0,"w":"Für Arbeits- und Wegeunfälle sowie Berufskrankheiten."},{"t":"Zusatz: Soziale Sicherung","q":"Was beschreibt das Umlageverfahren in der Rentenversicherung?","o":["Heutige Beiträge finanzieren heutige Renten (Generationenvertrag)","Jeder spart sein eigenes Rentenkapital an","Der Staat zahlt alle Renten aus Steuern","Der Arbeitgeber zahlt die Rente direkt"],"a":0,"w":"Es gibt keinen angesparten Kapitalstock."},{"t":"Zusatz: Soziale Sicherung","q":"Welches Prinzip beschreibt „Beitrag nach Einkommen, Leistung nach Bedarf“?","o":["Solidarprinzip","Äquivalenzprinzip","Fürsorgeprinzip","Versorgungsprinzip"],"a":0,"w":"Typisch für die Krankenversicherung."},{"t":"Zusatz: Soziale Sicherung","q":"Wo gilt vor allem das Äquivalenzprinzip?","o":["Rentenversicherung: höhere Beiträge, höhere Rente","Krankenversicherung: gleiche Leistung für alle","Sozialhilfe","Unfallversicherung ohne Beitrag"],"a":0,"w":"Leistung richtet sich nach der Beitragshöhe und -dauer."},{"t":"Zusatz: Soziale Sicherung","q":"Welches Prinzip gilt für Sozialhilfe und Grundsicherung?","o":["Fürsorgeprinzip","Versicherungsprinzip","Versorgungsprinzip","Umlageprinzip"],"a":0,"w":"Voraussetzung ist Bedürftigkeit, finanziert aus Steuern."},{"t":"Zusatz: Soziale Sicherung","q":"Wann beginnt das Krankengeld?","o":["Nach 6 Wochen Entgeltfortzahlung durch den Arbeitgeber","Sofort am ersten Krankheitstag","Nach 12 Wochen","Nach 3 Tagen"],"a":0,"w":"70 % des Brutto, höchstens 90 % des Netto."},{"t":"Zusatz: Soziale Sicherung","q":"Wie hoch ist das Arbeitslosengeld I für Arbeitslose mit Kind?","o":["67 % des pauschalierten Nettoentgelts","60 % des Brutto","70 % des Nettoentgelts","50 % des Brutto"],"a":0,"w":"Ohne Kind sind es 60 %."},{"t":"Zusatz: Soziale Sicherung","q":"Was bedeutet die Versicherungspflichtgrenze von 77.400 € (2026)?","o":["Wer darüber verdient, kann in die private Krankenversicherung wechseln","Darüber werden keine Steuern gezahlt","Darüber zahlt man keine Rentenversicherung","Mindestverdienst für Minijobs"],"a":0,"w":"Bis dahin besteht Pflichtversicherung in der gesetzlichen Krankenversicherung."}]);
D.self.wub = D.self.wub.concat([{"t":"Zusatz: Steuererklärung","pts":3,"q":"Warum geben viele Arbeitnehmer eine Einkommensteuererklärung ab, obwohl der Arbeitgeber Lohnsteuer abführt? Nenne zwei abzugsfähige Posten.","m":"Die Lohnsteuer ist nur eine Vorauszahlung; die Steuererklärung rechnet das Jahr endgültig ab und kann zu einer <b>Erstattung</b> führen. Abzugsfähig sind z. B. Werbungskosten über 1.230 € (Fahrten, Arbeitsmittel, Fortbildung), Sonderausgaben (Spenden, Versicherungsbeiträge), außergewöhnliche Belastungen. <i>1 P. Vorauszahlung/Erstattung, je 1 P. Posten.</i>"},{"t":"Zusatz: Soziale Sicherung","pts":4,"q":"Nenne die fünf Zweige der Sozialversicherung mit je einem Träger.","m":"Krankenversicherung: Krankenkassen · Pflegeversicherung: Pflegekassen · Rentenversicherung: Deutsche Rentenversicherung · Arbeitslosenversicherung: Bundesagentur für Arbeit · Unfallversicherung: Berufsgenossenschaften/Unfallkassen. <i>Je 1 P. für 4 richtige Zweige (mit Träger), maximal 4 P.</i>"},{"t":"Zusatz: Soziale Sicherung","pts":3,"q":"Erkläre das Solidarprinzip und das Umlageverfahren (Generationenvertrag) mit je einem Beispiel.","m":"Solidarprinzip: Die Gemeinschaft trägt das Risiko des Einzelnen, Beitrag nach Einkommen, Leistung nach Bedarf (Krankenversicherung). Umlageverfahren: Die Beiträge der heute Erwerbstätigen finanzieren direkt die heutigen Renten, es wird kein Kapital angespart (Generationenvertrag); Herausforderung: demografischer Wandel. <i>1 P. Solidarprinzip, 2 P. Umlage (Erklärung + Beispiel/Problem).</i>"}]);


D.lern.wub.forEach((s) => { s.open = false; });
D.lern.wub.unshift({ id: 'ov', title: 'Überblick: Was kommt in der WUB-Klausur dran?', open: true, html: `
<p>Grundlage sind die elf Arbeitsblätter, die du hochgeladen hast:</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Ordner</th><th>Blätter</th><th>In dieser Seite</th></tr></thead><tbody>
<tr><td><b>Grundlagen der Berufsausbildung</b></td><td>001 Ausbildungsrahmen in der IT · 002 Duales System · 003 Rechte und Pflichten · 004 Ausbildungsvertrag · 005 Jugendarbeitsschutzgesetz · 006 Arbeitsrechte der AN</td><td>Abschnitt 1</td></tr>
<tr><td><b>Kündigen</b></td><td>Kündigungen · Rechtmäßigkeit von Kündigungen · Arbeitsgerichtsbarkeit</td><td>Abschnitt 2</td></tr>
<tr><td><b>Gehalt</b></td><td>Lohn und Gehalt · Was bleibt vom Lohn?</td><td>Abschnitt 3</td></tr>
<tr><td>Zusatz (nicht in den Unterlagen)</td><td>Steuererklärung · Soziale Sicherung (stehen auf der Moodle-Liste)</td><td>Zusatz A und B</td></tr></tbody></table></div>
<div class="box"><b>Empfohlener Lernweg:</b> 1. Abschnitt lesen und die Aufgaben der Blätter mit der Lösung vergleichen · 2. Karteikarten, bis jede Karte „gewusst“ ist · 3. Quiz (enthält alle Richtig/Falsch-Checks und die zehn Gerichtsfragen deiner Blätter) · 4. Rechentrainer für Sozialauswahl, Kündigungsfristen und Auszahlungsbetrag · 5. Probetest unter Zeit, danach die Musterlösungen der Freitextaufgaben ehrlich bewerten.</div>
<div class="box"><b>Die häufigsten Prüfungsfallen:</b>
<ul><li>Probezeit bei Azubis: <b>1 bis 4 Monate</b>, Kündigung <b>jederzeit ohne Frist</b> (nicht 14 Tage, nicht 2 Wochen).</li>
<li>Kündigt der <b>Arbeitnehmer</b>, bleibt es bei <b>4 Wochen</b>, die verlängerten Fristen gelten nur für den Arbeitgeber.</li>
<li>Kündigung nur <b>schriftlich</b>, elektronische Form (E-Mail, WhatsApp) ist ausgeschlossen. Das KSchG gilt erst nach <b>6 Monaten</b>.</li>
<li>Sozialauswahl: gekündigt wird, wer die <b>niedrigste</b> Punktzahl hat. Alter höchstens 55 Punkte.</li>
<li>Kinderlosenzuschlag in der Pflege zahlt nur der <b>Arbeitnehmer</b>, die Unfallversicherung nur der <b>Arbeitgeber</b>.</li>
<li>VL: <b>zum Brutto addieren</b>, später <b>vom Netto abziehen</b>. Kirchensteuer wird <b>abgerundet</b>.</li>
<li>Jugendliche: Pause <b>60 Minuten</b> ab mehr als 6 Stunden, Urlaub <b>30 / 27 / 25</b> Tage, <b>40-Stunden-Woche</b>, Mehrarbeit in <b>drei Wochen</b> ausgleichen.</li></ul></div>
<div class="warn"><b>Zahlen im Material:</b> Euer Blatt rechnet mit den <b>Sätzen von 2024</b> (Zusatzbeitrag 1,7 %, Pflege 3,4 %). Außerdem steht in der Tabelle für die Arbeitslosenversicherung <b>2,4 %</b>, die Musterlösung rechnet aber mit <b>2,6 %</b>. In der Seite kannst du im Rechentrainer und im Rechner zwischen den Sätzen „Arbeitsblatt (2024)“ und „aktuell (2026)“ umschalten. Im Test zählen immer die Zahlen, die in der Aufgabe stehen.</div>` });


/* ---------- WUB ---------- */
const fristAG = (y) => (y >= 20 ? 7 : y >= 15 ? 6 : y >= 12 ? 5 : y >= 10 ? 4 : y >= 8 ? 3 : y >= 5 ? 2 : y >= 2 ? 1 : 0);
const fristText = (m) => (m ? `${m} Monat${m > 1 ? 'e' : ''} zum Monatsende` : '4 Wochen zum 15. oder zum Monatsende');
const wubFrist = (who) => (r) => {
  const y = r.pick([1, 2, 3, 5, 6, 8, 9, 10, 11, 12, 14, 15, 18, 20, 25]), ag = who === 'ag' || (who === 'x' && r.int(0, 1) === 1), m = ag ? fristAG(y) : 0;
  const ok = fristText(m);
  return { q: `Der <b>${ag ? 'Arbeitgeber' : 'Arbeitnehmer'}</b> kündigt nach <b>${y} Jahr${y > 1 ? 'en' : ''}</b> Betriebszugehörigkeit (keine Probezeit, keine abweichende Regelung). Welche gesetzliche Frist gilt?`, ok,
    wrong: ag ? [fristText(Math.max(0, m - 1)), fristText(Math.min(7, m + 1)), m ? fristText(0) : fristText(2), fristText(Math.min(7, m + 2)), fristText(Math.max(0, m - 2)), fristText(3)]
      : [fristText(fristAG(y)), fristText(1), fristText(3), fristText(2)],
    w: ag ? `§ 622 Abs. 2 BGB: ab 2 Jahren 1 Monat, ab 5 Jahren 2, ab 8 Jahren 3, ab 10 Jahren 4, ab 12 Jahren 5, ab 15 Jahren 6, ab 20 Jahren 7 Monate (jeweils zum Monatsende). Darunter gilt die Grundfrist von 4 Wochen.` : `Die verlängerten Fristen gelten nur für Kündigungen durch den <b>Arbeitgeber</b>. Der Arbeitnehmer kündigt immer mit der Grundfrist: 4 Wochen zum 15. oder zum Monatsende.` };
};
D.mc.wub.push(
gq('Kündigung', 'Kündigungsfrist (Arbeitgeber)', wubFrist('ag')),
gq('Kündigung', 'Kündigungsfrist (AG oder AN)', wubFrist('x')),
gq('Kündigung', 'Sozialauswahl: Punkte', (r) => {
  let p, s; do { const alter = r.int(22, 62); p = { alter, jahre: r.int(1, Math.min(alter - 18, 35)), verh: r.int(0, 1) === 1, kinder: r.int(0, 3), schwer: r.int(0, 6) === 0 }; s = sozialPunkte(p); } while (p.alter <= 55 && p.jahre <= 10 && r.int(0, 2) > 0);
  const name = r.pick(['Sophie', 'Tobias', 'Mehmet', 'Eva', 'Jonas', 'Lena', 'Murat', 'Petra']);
  const naivBz = p.jahre <= 10 ? p.jahre : 10 + 2 * (p.jahre - 10), naiv = p.alter + naivBz + s.unterhalt + s.schwer;
  const ohneVerh = s.summe - (p.verh ? 8 : 0) + (p.verh ? 0 : 8), einfach = s.alter + p.jahre + s.unterhalt + s.schwer;
  return { q: `${SCHEMA_HTML}<br>${name} ist ${p.alter} Jahre alt, ${p.jahre} Jahr${p.jahre > 1 ? 'e' : ''} im Betrieb, ${p.verh ? 'verheiratet' : 'ledig'}, ${p.kinder ? p.kinder + ' Kind' + (p.kinder > 1 ? 'er' : '') : 'kinderlos'}${p.schwer ? ', schwerbehindert (50 %)' : ''}. Wie viele Punkte hat ${name}?`,
    ok: String(s.summe), wrong: [String(naiv), String(einfach), String(ohneVerh), String(s.summe + 4), String(s.summe - 2)],
    w: `Alter ${s.alter}${p.alter > 55 ? ' (höchstens 55)' : ''} + Betriebszugehörigkeit ${s.bz}${p.jahre > 10 ? ' (bis 10 Jahre 1 P., danach 2 P. je Jahr' + (p.alter > 55 ? ', nur bis zum 55. Lebensjahr' : '') + ')' : ''} + Unterhalt ${s.unterhalt} + Schwerbehinderung ${s.schwer} = <b>${s.summe}</b>.` };
}),
gq('Berufsausbildung', 'Urlaub nach Alter', (r) => {
  const a = r.pick([14, 15, 16, 17, 18]), t = { 14: 30, 15: 30, 16: 27, 17: 25, 18: 24 }[a];
  return { q: `Wie viele <b>Werktage</b> Urlaub stehen einer Person zu, die zu Beginn des Kalenderjahres ${a} Jahre alt ist?`, ok: `${t} Werktage`, wrong: ['30 Werktage', '27 Werktage', '25 Werktage', '24 Werktage', '20 Werktage'].filter((x) => x !== `${t} Werktage`),
    w: `Jugendarbeitsschutzgesetz: noch nicht 16 → 30, noch nicht 17 → 27, noch nicht 18 → 25 Werktage. Ab 18 gilt das Bundesurlaubsgesetz mit 24 Werktagen. Maßgeblich ist das Alter zu Beginn des Kalenderjahres.` };
}),
gq('Berufsausbildung', 'Ruhepause', (r) => {
  const jung = r.int(0, 1) === 1, h = jung ? r.pick([4, 5, 5.5, 6, 7, 8]) : r.pick([5, 6, 6.5, 7, 8, 8.5, 9, 9.5, 10]);
  const p = jung ? (h > 6 ? 60 : h > 4.5 ? 30 : 0) : (h > 9 ? 45 : h > 6 ? 30 : 0), t = (m) => (m ? `${m} Minuten` : 'keine Pause vorgeschrieben');
  return { q: `Welche Ruhepause steht ${jung ? 'einem <b>Jugendlichen</b>' : 'einem <b>Erwachsenen</b>'} bei ${dez(h, 1)} Stunden Arbeitszeit mindestens zu?`, ok: t(p), wrong: [0, 15, 30, 45, 60].map(t).filter((x) => x !== t(p)),
    w: jung ? 'Jugendarbeitsschutzgesetz: mehr als 4,5 bis 6 Stunden → 30 Minuten, mehr als 6 Stunden → 60 Minuten.' : 'Arbeitszeitgesetz: mehr als 6 bis 9 Stunden → 30 Minuten, mehr als 9 Stunden → 45 Minuten.' };
}),
gq('Abrechnung', 'Kirchensteuer', (r) => {
  const lst = r.int(2000, 60000) / 100, ok = Math.floor(lst * 9 + 1e-6), e = (c) => eur(c);
  return { q: `Die Lohnsteuer beträgt ${eur(Math.round(lst * 100))}. Wie hoch ist die Kirchensteuer in NRW?`, ok: e(ok),
    wrong: [e(Math.floor(lst * 8 + 1e-6)), e(Math.ceil(lst * 9 - 1e-6) === ok ? ok + 1 : Math.ceil(lst * 9 - 1e-6)), e(Math.floor(lst * 5.5 + 1e-6)), e(Math.round(lst * 90))],
    w: `9 % der Lohnsteuer: ${fmtNum(lst, 2)} € · 9 % = ${fmtNum(lst * 0.09, 4)} €, <b>abgerundet</b> auf ${e(ok)}. (8 % gelten in Bayern und Baden-Württemberg.)` };
})
);
D.self.wub.push(
gs('Kündigung', 6, (r) => {
  const namen = r.shuffle(['A', 'B', 'C']); let pers, pts;
  do {
    pers = namen.map((n) => { const alter = r.int(24, 62); return { n, alter, jahre: r.int(1, Math.min(alter - 18, 35)), verh: alter >= 26 && r.int(0, 1) === 1, kinder: r.int(0, 3), schwer: false }; });
    pts = pers.map(sozialPunkte);
  } while (new Set(pts.map((p) => p.summe)).size < 3);
  pers.sort((x, y) => (x.n < y.n ? -1 : 1)); pts = pers.map(sozialPunkte);
  let low = 0; pts.forEach((p, i) => { if (p.summe < pts[low].summe) low = i; });
  const desc = (p) => `${p.n}) ${p.alter} Jahre, ${p.jahre} Jahr${p.jahre > 1 ? 'e' : ''} im Betrieb, ${p.verh ? 'verheiratet' : 'ledig'}, ${p.kinder ? p.kinder + ' Kind' + (p.kinder > 1 ? 'er' : '') : 'keine Kinder'}`;
  return { q: `Sozialauswahl: Führe sie mit dem Punkteschema (Alter 1 P. je Jahr, max. 55 · Betriebszugehörigkeit bis 10 Jahre 1 P., danach 2 P. je Jahr, max. 70, nur bis zum 55. Lebensjahr · Kind 4 P. · verheiratet 8 P.) für diese Personen durch: ${pers.map(desc).join(' · ')}. Wem wird gekündigt?`,
    m: `${pers.map((p, i) => `<b>${p.n}:</b> ${pts[i].alter} + ${pts[i].bz} + ${pts[i].unterhalt} = <b>${pts[i].summe}</b>`).join(' · ')}. Gekündigt wird <b>${pers[low].n}</b> mit der niedrigsten Punktzahl (am wenigsten schutzbedürftig). <i>Je Person 1,5 P., 1,5 P. Entscheidung.</i>` };
}),
gs('Berufsausbildung', 4, (r) => {
  const a = r.pick([15, 16, 17]), h = r.pick([7, 7.5, 8]), u = { 15: 30, 16: 27, 17: 25 }[a];
  return { q: `Ein ${a}-jähriger Auszubildender arbeitet ${dez(h, 1)} Stunden täglich. Welche Pause steht ihm zu, wie viele Urlaubstage hat er (Alter zu Beginn des Kalenderjahres), und wie viele Stunden Freizeit müssen zwischen zwei Arbeitstagen liegen?`,
    m: `Nach dem <b>Jugendarbeitsschutzgesetz</b>: Pause <b>60 Minuten</b> (mehr als 6 Stunden), <b>${u} Werktage</b> Urlaub (noch nicht ${a + 1} Jahre), mindestens <b>12 Stunden</b> Freizeit nach Arbeitsende. Außerdem: höchstens 8 Stunden täglich und 40 Stunden pro Woche, 5-Tage-Woche. <i>Je 1 P. Pause, Urlaub, Freizeit, 1 P. Gesetz.</i>` };
})
);


/* ===== Einstellungen ===== */
FACH.wub = { label: 'WUB-Klausur', titel: 'WuB AS4 · Rolle in der Arbeitswelt', sub: 'Berufsausbildung · Kündigung · Lohnabrechnung & Steuern · Soziale Sicherung', gens: WUB };
PLAN.wub = {
      kurz: { name: 'Kurztest', min: 30, gens: ['kuendFrist', 'sozialauswahl', 'netto'], mc: 9, self: 3 },
      voll: { name: 'Vollständiger Test', min: 90, gens: ['kuendFrist', 'sozialauswahl', 'sozialauswahl', 'netto', 'svAn', 'agKosten'], mc: 18, self: 7 }
    };
