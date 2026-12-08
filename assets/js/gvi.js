'use strict';
/* GVI LF1 · Unternehmen und die eigene Rolle
   Quelle: Moodle, Arbeitsblätter 1 bis 3 (Stand 08.12.2026) */

/* ===== Aufgaben (Wertschöpfung) ===== */
const GVI = {};
function gviZahlen(r) {
  const pw = r.int(60, 120) * 10000, vl = r.int(10, 35) * 10000, ab = r.int(2, 8) * 10000,
    st = r.int(1, 5) * 5000, su = r.int(1, 4) * 5000;
  return { pw, vl, ab, st, su, bws: pw - vl, nws: pw - vl - ab - st + su };
}
const gviEuro = (x) => fmtNum(x, 0) + ' €';
const gviDaten = (z) => `Produktionswert <b>${gviEuro(z.pw)}</b>, Vorleistungen <b>${gviEuro(z.vl)}</b>, Abschreibungen <b>${gviEuro(z.ab)}</b>, indirekte Steuern <b>${gviEuro(z.st)}</b>, Subventionen <b>${gviEuro(z.su)}</b>.`;
GVI.bws = { label: 'Bruttowertschöpfung', topic: 'Ziele & Wertschöpfung', fn(r) {
  const z = gviZahlen(r);
  return { pts: 2, ph: 'Betrag in €', prompt: `${gviDaten(z)} Wie hoch ist die <b>Bruttowertschöpfung</b>?`,
    check: (s) => near(s, z.bws, 0.5),
    solution: `<b>${gviEuro(z.bws)}</b><br>Produktionswert − Vorleistungen = ${gviEuro(z.pw)} − ${gviEuro(z.vl)}` };
} };
GVI.nws = { label: 'Nettowertschöpfung', topic: 'Ziele & Wertschöpfung', fn(r) {
  const z = gviZahlen(r);
  return { pts: 3, ph: 'Betrag in €', prompt: `${gviDaten(z)} Wie hoch ist die <b>Nettowertschöpfung</b>?`,
    check: (s) => near(s, z.nws, 0.5),
    solution: `<b>${gviEuro(z.nws)}</b><br>BWS ${gviEuro(z.bws)} − Abschreibungen ${gviEuro(z.ab)} − indirekte Steuern ${gviEuro(z.st)} + Subventionen ${gviEuro(z.su)}` };
} };
GVI.gewinn = { label: 'Gewinn aus der Verteilungsrechnung', topic: 'Ziele & Wertschöpfung', fn(r) {
  const nws = r.int(30, 60) * 10000, lohn = r.int(18, 25) * 10000, zins = r.int(1, 4) * 5000, miete = r.int(2, 6) * 5000;
  const g = nws - lohn - zins - miete;
  return { pts: 2, ph: 'Betrag in €', prompt: `Nettowertschöpfung <b>${gviEuro(nws)}</b>, Löhne und Gehälter <b>${gviEuro(lohn)}</b>, Zinsen <b>${gviEuro(zins)}</b>, Miete <b>${gviEuro(miete)}</b>. Wie viel <b>Gewinn</b> bleibt den Gesellschaftern?`,
    check: (s) => near(s, g, 0.5),
    solution: `<b>${gviEuro(g)}</b><br>Nettowertschöpfung − Löhne − Zinsen − Miete` };
} };

/* ===== Lernhilfe ===== */
D.lern.gvi = [
{ id: 'ab1', title: '1 · Hauptfunktionen, Wertschöpfungskette, Leitbild', open: true, html: `
<p>Ein <b>Unternehmen</b> ist eine planvoll organisierte Wirtschaftseinheit, in der Sachgüter und Dienstleistungen beschafft, erstellt und abgesetzt werden.</p>
<h4>Die vier Hauptfunktionen</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Funktion</th><th>Aufgabe</th><th>Beispiel Jiku Solutions</th></tr></thead><tbody>
<tr><td><b>Beschaffung</b></td><td>Güter und Dienstleistungen bereitstellen (auch Lagern)</td><td>Notebooks, Server, Lizenzen einkaufen</td></tr>
<tr><td><b>Leistungserstellung</b></td><td>Leistung planen und erbringen</td><td>Netzwerke einrichten, Wartung, Support</td></tr>
<tr><td><b>Absatz</b></td><td>Verkauf, bringt Geld zurück</td><td>Angebote, Verträge</td></tr>
<tr><td><b>Finanzierung</b></td><td>Mittel als Eigen- oder Fremdkapital beschaffen</td><td>Bankkredit, Einlagen der Gesellschafter</td></tr></tbody></table></div>
<h4>Wertschöpfungskette (nach Porter)</h4>
<p><b>Primäre Aktivitäten</b> tragen direkt zur Leistung für den Kunden bei: Beratung &amp; Vertrieb → Beschaffung der Hardware → Installation → Übergabe &amp; Schulung → Support &amp; Wartung.</p>
<p><b>Unterstützende Aktivitäten</b> ermöglichen diese: Unternehmensführung &amp; Infrastruktur, Personal, Technologieentwicklung, Einkauf. Zahlt der Kunde mehr, als die Aktivitäten kosten, entsteht die <b>Gewinnspanne (Marge)</b>.</p>
<h4>Leitbild</h4>
<ul><li><b>Slogan:</b> kurzer, prägnanter Spruch</li><li><b>Vision:</b> langfristiges Zukunftsbild (wohin?)</li><li><b>Mission:</b> Zweck und Auftrag (warum gibt es uns?)</li><li><b>Unternehmenskultur:</b> Umgang miteinander, Werte und Regeln</li></ul>
<div class="box"><b>Funktionen:</b> Kunden ansprechen · Mitarbeiterzufriedenheit und Image · Rahmen für Entscheidungen · Identifikation. Ein Leitbild wirkt nur, wenn es gelebt wird.</div>` },
{ id: 'ab2', title: '2 · Unternehmensziele und Wertschöpfung', html: `
<h4>Drei Zieldimensionen</h4>
<ul><li><b>Ökonomisch:</b> Gewinn, Umsatz, Marktanteil, Liquidität, Qualität, Kundenzufriedenheit</li>
<li><b>Ökologisch:</b> CO₂ senken, Elektroschrott recyceln. Rangfolge: <b>Vermeiden</b> vor Wiederverwenden/Recyceln vor Entsorgen</li>
<li><b>Sozial:</b> Arbeitsplätze sichern, Zufriedenheit, Jobticket, Weiterbildung, Arbeitsschutz</li></ul>
<p><b>SMART:</b> spezifisch · messbar · attraktiv/akzeptiert · realistisch · terminiert. Beispiel: „Bis zum 31.12. beantwortet der Support 90 % aller Tickets innerhalb von 24 Stunden.“</p>
<p><b>Zielharmonie:</b> Ein Ziel fördert ein anderes. <b>Zielkonflikt:</b> Ein Ziel beeinträchtigt ein anderes.</p>
<h4>Wertschöpfung</h4>
<div class="box"><b>Bruttowertschöpfung</b> = Produktionswert − Vorleistungen<br><b>Nettowertschöpfung</b> = BWS − Abschreibungen − indirekte Steuern + Subventionen</div>
<p>Rechenbeispiel: 600.000 − 200.000 = <b>400.000 € BWS</b>; 400.000 − 50.000 − 20.000 + 10.000 = <b>340.000 € NWS</b>.</p>
<p><b>Verteilung der NWS:</b> Löhne und Gehälter (Arbeitnehmer), Zinsen (Fremdkapitalgeber), Mieten und Pachten (Vermieter), <b>Gewinn als Rest</b> (Eigentümer).</p>` },
{ id: 'ab3', title: '3 · Anspruchsgruppen und Aufbauorganisation', html: `
<p><b>Shareholder-Konzept:</b> Wert des Eigenkapitals steigern. Kritik: einseitig. <b>Stakeholder-Konzept:</b> Alle Betroffenen haben Ansprüche, weil sie einen Beitrag leisten; die Interessen werden ausgeglichen.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Gruppe</th><th>Anspruch</th><th>Beitrag</th></tr></thead><tbody>
<tr><td>Eigenkapitalgeber</td><td>Gewinn, Wertsteigerung</td><td>Eigenkapital, Risiko</td></tr>
<tr><td>Fremdkapitalgeber</td><td>Tilgung und Zinsen</td><td>Fremdkapital</td></tr>
<tr><td>Arbeitnehmer</td><td>Lohn, sichere Stelle, Mitbestimmung</td><td>ausführende Arbeit</td></tr>
<tr><td>Management</td><td>Gehalt, Einfluss, Prestige</td><td>leitende (dispositive) Arbeit</td></tr>
<tr><td>Kunden</td><td>günstige, gute Leistungen</td><td>Abnahme</td></tr>
<tr><td>Lieferanten</td><td>Bezahlung, lange Beziehung</td><td>gute Güter</td></tr>
<tr><td>Öffentlichkeit/Staat</td><td>Steuern, Gesetze, Umweltschutz</td><td>Infrastruktur, Rechtsordnung</td></tr></tbody></table></div>
<h4>Organigramm</h4>
<ul><li><b>Stelle:</b> kleinste Einheit mit einer Teilaufgabe</li><li><b>Instanz:</b> Stelle mit Leitungsbefugnis</li><li><b>Abteilung:</b> fasst gleichartige Stellen zusammen</li><li><b>Hauptabteilung (Bereich):</b> fasst Abteilungen zusammen</li></ul>
<p><b>Aufbauorganisation</b> (statisch): Stellen, Abteilungen, Hierarchie. <b>Ablauforganisation</b> (dynamisch): wer macht was, wann und wo.</p>
<h4>Gliederungsformen</h4>
<ul><li><b>Funktional:</b> nach Tätigkeiten (Einkauf, Technik, Vertrieb)</li><li><b>Divisional (Sparten):</b> nach Produkten, Kundengruppen oder Regionen</li><li><b>Matrix:</b> zwei Kriterien gleichzeitig, zwei Vorgesetzte</li></ul>
<h4>Leitungssysteme</h4>
<ul><li><b>Einliniensystem:</b> genau ein Vorgesetzter; klar, aber lange Dienstwege</li><li><b>Mehrliniensystem:</b> mehrere Vorgesetzte; kurze Wege, aber Kompetenzkonflikte</li><li><b>Stabliniensystem:</b> Einliniensystem plus Stabsstellen, die nur beraten (keine Weisungsbefugnis)</li></ul>` }
];

/* ===== Karteikarten ===== */
const gk = (t, q, a) => ({ t, q, a });
const G1 = 'Unternehmen & Leitbild', G2 = 'Ziele & Wertschöpfung', G3 = 'Anspruchsgruppen & Organisation';
D.cards.gvi = [
  gk(G1, 'Was ist ein Unternehmen?', 'Eine planvoll organisierte Wirtschaftseinheit, in der Sachgüter und Dienstleistungen beschafft, erstellt und abgesetzt werden.'),
  gk(G1, 'Die vier Hauptfunktionen?', 'Beschaffung, Leistungserstellung, Absatz, Finanzierung.'),
  gk(G1, 'Primäre und unterstützende Aktivitäten?', 'Primär: tragen direkt zur Leistung für den Kunden bei. Unterstützend: ermöglichen die primären (Führung, Personal, Technologie, Einkauf).'),
  gk(G1, 'Was ist die Marge?', 'Die Gewinnspanne: Der Kunde zahlt mehr, als die Aktivitäten gekostet haben.'),
  gk(G1, 'Die vier Bausteine eines Leitbilds?', 'Slogan, Vision, Mission, Unternehmenskultur.'),
  gk(G1, 'Unterschied Vision und Mission?', 'Vision: Zukunftsbild, wohin. Mission: Zweck und Auftrag, warum.'),
  gk(G2, 'Die drei Zieldimensionen?', 'Ökonomisch, ökologisch, sozial.'),
  gk(G2, 'Wofür steht SMART?', 'Spezifisch, messbar, attraktiv/akzeptiert, realistisch, terminiert.'),
  gk(G2, 'Zielharmonie und Zielkonflikt?', 'Harmonie: ein Ziel begünstigt das andere. Konflikt: ein Ziel beeinträchtigt das andere.'),
  gk(G2, 'Formel Bruttowertschöpfung?', 'Produktionswert − Vorleistungen.'),
  gk(G2, 'Formel Nettowertschöpfung?', 'BWS − Abschreibungen − indirekte Steuern + Subventionen.'),
  gk(G2, 'Wer erhält die Nettowertschöpfung?', 'Arbeitnehmer (Lohn), Fremdkapitalgeber (Zinsen), Vermieter (Miete), Eigentümer (Gewinn als Rest).'),
  gk(G3, 'Shareholder- und Stakeholder-Konzept?', 'Shareholder: nur Wert für Eigenkapitalgeber. Stakeholder: alle Betroffenen haben Ansprüche, Interessen ausgleichen.'),
  gk(G3, 'Stelle und Instanz?', 'Stelle: kleinste Einheit. Instanz: Stelle mit Weisungsbefugnis.'),
  gk(G3, 'Aufbau- und Ablauforganisation?', 'Aufbau: statisches Gerüst der Stellen. Ablauf: dynamische Arbeitsprozesse.'),
  gk(G3, 'Drei Gliederungsformen?', 'Funktional, divisional (Sparten), Matrix.'),
  gk(G3, 'Drei Leitungssysteme?', 'Einlinien-, Mehrlinien-, Stabliniensystem.'),
  gk(G3, 'Was darf eine Stabsstelle?', 'Beraten und entlasten, aber keine Weisungen erteilen.')
];

/* ===== Quiz ===== */
const gm = (t, q, ok, wrong, w) => ({ t, q, o: [ok].concat(wrong), a: 0, w });
D.mc.gvi = [
  gm(G1, 'Techniker richten beim Kunden ein Netzwerk ein. Welche Hauptfunktion?', 'Leistungserstellung', ['Beschaffung', 'Absatz', 'Finanzierung'], 'Hier wird die eigentliche Leistung erbracht.'),
  gm(G1, 'Gelieferte Bauteile liegen im Lager. Welche Hauptfunktion?', 'Beschaffung', ['Leistungserstellung', 'Absatz', 'Finanzierung'], 'Das Lagern gehört zur Beschaffung.'),
  gm(G1, 'Welche Aktivität ist unterstützend?', 'Personalabteilung organisiert eine Schulung', ['Installation beim Kunden', 'Beratung und Angebot', 'Support bei Störungen'], 'Personal ermöglicht die primären Aktivitäten.'),
  gm(G1, '„2035 sind wir der vertrauenswürdigste IT-Partner der Region.“ Das ist …', 'eine Vision', ['eine Mission', 'ein Slogan', 'Unternehmenskultur'], 'Langfristiges Zukunftsbild.'),
  gm(G1, '„Fehler werden bei uns offen besprochen.“ Das beschreibt …', 'die Unternehmenskultur', ['die Vision', 'die Mission', 'den Slogan'], 'Es geht um den Umgang miteinander.'),
  gm(G2, '„Jobticket und Weiterbildung anbieten“ ist ein … Ziel.', 'soziales', ['ökonomisches', 'ökologisches', 'rechtliches'], 'Verantwortung gegenüber Mitarbeitenden.'),
  gm(G2, 'Lange Zahlungsziele für Kunden und Sicherung der Liquidität stehen in …', 'Zielkonflikt', ['Zielharmonie', 'keiner Beziehung', 'SMART-Beziehung'], 'Das Geld kommt später herein.'),
  gm(G2, 'Was ist in der Rangfolge beim Umweltschutz zuerst dran?', 'Vermeidung', ['Recycling', 'Entsorgung', 'Wiederverwendung'], 'Vermeiden vor Verwerten vor Entsorgen.'),
  gm(G2, '„Wir wollen nachhaltiger werden.“ Was fehlt vor allem?', 'Messbarkeit und Termin', ['Nur die Attraktivität', 'Nichts, das ist SMART', 'Eine Stabsstelle'], 'Niemand kann prüfen, ob es erreicht ist.'),
  gm(G2, 'Was wird bei der Nettowertschöpfung addiert?', 'Subventionen', ['Abschreibungen', 'Indirekte Steuern', 'Vorleistungen'], 'Subventionen fließen dem Unternehmen zusätzlich zu.'),
  gm(G3, 'Wer stellt Fremdkapital bereit und will Zinsen?', 'Fremdkapitalgeber', ['Eigenkapitalgeber', 'Management', 'Lieferanten'], 'Zum Beispiel die Bank.'),
  gm(G3, 'Eine Stelle mit Leitungsbefugnis heißt …', 'Instanz', ['Stab', 'Abteilung', 'Sparte'], 'Sie darf Weisungen erteilen.'),
  gm(G3, 'Eigene Bereiche für Gesundheitswesen und Industrie, je mit Technik und Vertrieb:', 'divisionale Organisation', ['funktionale Organisation', 'Matrixorganisation', 'Ablauforganisation'], 'Gliederung nach Kundengruppen.'),
  gm(G3, 'Eine Entwicklerin hat gleichzeitig zwei Vorgesetzte (Funktion und Kundenbereich):', 'Matrixorganisation', ['Einliniensystem', 'Stabliniensystem', 'funktionale Organisation'], 'Zwei Gliederungskriterien kreuzen sich.'),
  gm(G3, 'Nachteil des Einliniensystems?', 'Lange Dienstwege', ['Kompetenzkonflikte durch Mehrfachunterstellung', 'Keine klare Zuständigkeit', 'Stäbe geben Weisungen'], 'Alles läuft über die Linie.')
];

/* ===== Freitext ===== */
const gf = (t, pts, q, m) => ({ t, pts, q, m });
D.self.gvi = [
  gf(G1, 4, 'Erkläre am Beispiel einer verspäteten Serverlieferung, warum die vier Hauptfunktionen voneinander abhängen.', 'Beschaffung stockt → Leistungserstellung kann nicht liefern → Absatz gefährdet (Stornierung) → Zahlung bleibt aus, die Finanzierung fehlt für den nächsten Einkauf.'),
  gf(G1, 3, 'Kann ein Leitbild allein eine Krise lösen? Beurteile.', 'Nein. Es gibt Orientierung, wirkt aber nur, wenn es gelebt wird. Es braucht konkrete Maßnahmen und messbare Ziele; sonst bemerken Kunden den Widerspruch.'),
  gf(G2, 3, 'Formuliere ein SMART-Ziel für den Support.', 'Zum Beispiel: „Bis zum 31.12. beantwortet der Support 90 % aller Tickets innerhalb von 24 Stunden.“ Spezifisch, messbar, erreichbar, mit Termin.'),
  gf(G2, 3, 'Warum ist die Nettowertschöpfung nicht der Gewinn?', 'Aus ihr werden zuerst Löhne und Gehälter, Zinsen und Mieten bezahlt. Gewinn ist nur der Rest für die Eigentümer.'),
  gf(G3, 3, 'Warum gilt das Stakeholder-Konzept als Erweiterung des Shareholder-Konzepts?', 'Es berücksichtigt weiter die Eigenkapitalgeber, zusätzlich aber alle anderen Gruppen, die betroffen sind und Beiträge leisten.'),
  gf(G3, 4, 'Vergleiche Einlinien- und Mehrliniensystem mit je einem Vor- und Nachteil.', 'Einlinien: klare Zuständigkeit, aber lange Dienstwege. Mehrlinien: kurze Wege und Fachwissen, aber Kompetenzkonflikte.')
];

FACH.gvi = { label: 'GVI-LF1', titel: 'GVI LF1 · Unternehmen und die eigene Rolle', sub: 'Hauptfunktionen · Ziele · Wertschöpfung · Organisation', gens: GVI };
PLAN.gvi = {
  kurz: { name: 'Kurztest', min: 30, gens: ['bws', 'nws'], mc: 8, self: 2 },
  voll: { name: 'Vollständiger Test', min: 90, gens: ['bws', 'nws', 'gewinn', 'nws'], mc: 15, self: 6 }
};
