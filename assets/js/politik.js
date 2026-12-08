'use strict';
/* Politik · AS1 Werte, Normen und Rollen
   Quelle: Unterlagen im Schul-Ordner (Politk/AS1), Stand 08.12.2026 */
const P1 = 'Werte, Normen, Rollen', P2 = 'Rollenkonflikte', P3 = 'Wertekonflikte';

D.lern.pol = [
{ id: 'fall', title: '1 · Lernsituation: Ali in der IT-Abteilung', open: true, html: `
<p>Ali (Azubi, 1. Jahr) soll im Auftrag von Lisa PCs für das Marketing einrichten. Marco (Azubi, 3. Jahr) will die Aufgabe übernehmen, weil er schneller sei. In der Abteilung gelten Regeln: Pünktlichkeit, Verantwortung für Ausrüstung und Sicherheitsrichtlinien, diskretes Arbeiten mit sensiblen Daten.</p>
<div class="box"><b>Lösungsweg:</b><ul>
<li>Die Aufgabe wurde Ali übertragen. Er gibt die Verantwortung nicht ohne Zustimmung von Lisa ab (Datenschutz auf den Geräten).</li>
<li>Sinn der Aufgabe: Ali soll lernen und Eigeninitiative zeigen.</li>
<li>Gegenvorschlag: Marco zeigt, wie es schneller geht, Ali wendet es selbst an.</li></ul></div>` },
{ id: 'werte', title: '2 · Werte, Normen und Rollenmuster', html: `
<p><b>Werte</b> sind Überzeugungen darüber, was wichtig und richtig ist (z. B. Ehrlichkeit, Gleichberechtigung, Verantwortung). <b>Normen</b> sind daraus abgeleitete Verhaltensregeln („Du sollst andere so behandeln, wie du behandelt werden möchtest“).</p>
<p><b>Rollenmuster</b> entstehen durch gesellschaftliche Werte, Traditionen und Normen, die über Generationen weitergegeben werden. Sie schreiben vor, wie man sich in Situationen verhalten soll, und können zu Stereotypen und Stigmata führen.</p>` },
{ id: 'rollen', title: '3 · Rollenverständnis und Rollenkonflikte', html: `
<p>Eine <b>Rolle</b> ist die Summe der Verhaltenserwartungen, die an eine soziale Position geknüpft sind. Jeder hat mehrere Rollen (Azubi, Kollege, Freund, Vereinsmitglied).</p>
<ul><li><b>Intra-Rollen-Konflikt:</b> verschiedene Erwartungen an <b>eine</b> Position. Beispiel: Team und Geschäftsführung erwarten von der Abteilungsleitung Unterschiedliches.</li>
<li><b>Inter-Rollen-Konflikt:</b> widersprüchliche Erwartungen aus <b>mehreren</b> Rollen derselben Person. Beispiel: Elternteil und Vorgesetzte.</li></ul>
<div class="box"><b>Merkhilfe:</b> intra = innerhalb einer Rolle, inter = zwischen Rollen.</div>
<p>Ein klares Rollenverständnis legt Positionen und Verantwortung fest und erleichtert die Aufgabenverteilung. Fehlt es, entstehen Missverständnisse, Unsicherheit und Frust.</p>` },
{ id: 'konflikt', title: '4 · Wertekonflikte am Arbeitsplatz', html: `
<p>Ein <b>Wertekonflikt</b> entsteht, wenn grundlegende Überzeugungen voneinander abweichen. Werte sind durch Kultur, Erziehung und Erfahrung geprägt und lassen sich kaum absichtlich ändern.</p>
<div class="box"><b>Drei Anzeichen:</b> Man hält den anderen für einen „schlechten Menschen“ · man denkt „das tut man nicht“ · eine sachliche Lösung scheint unmöglich.</div>
<p>Weil eine Verletzung der Werte als Angriff auf die Person empfunden wird, sind solche Konflikte schwer zu lösen. Ziel ist ein Kompromiss im Verhalten, ohne dass jemand seine Werte aufgeben muss.</p>` }
];

const pk = (t, q, a) => ({ t, q, a });
D.cards.pol = [
  pk(P1, 'Was sind Werte?', 'Überzeugungen darüber, was wichtig, richtig und erstrebenswert ist.'),
  pk(P1, 'Was sind Normen?', 'Aus Werten abgeleitete Verhaltensregeln.'),
  pk(P1, 'Wie entstehen Rollenmuster?', 'Durch gesellschaftliche Werte, Traditionen und Normen, weitergegeben über Generationen.'),
  pk(P1, 'Welche Gefahr haben Rollenmuster?', 'Sie können zu Stereotypen und Stigmata führen.'),
  pk(P2, 'Was ist eine Rolle?', 'Die Verhaltenserwartungen an eine soziale Position.'),
  pk(P2, 'Intra-Rollen-Konflikt?', 'Verschiedene Erwartungen an eine einzige Position.'),
  pk(P2, 'Inter-Rollen-Konflikt?', 'Widersprüchliche Erwartungen aus mehreren Rollen einer Person.'),
  pk(P3, 'Wann entsteht ein Wertekonflikt?', 'Wenn grundlegende Überzeugungen und Prinzipien voneinander abweichen.'),
  pk(P3, 'Drei Anzeichen eines Wertekonflikts?', 'Der andere wirkt wie ein „schlechter Mensch“, „das tut man nicht“, sachlich scheint er unlösbar.')
];

const pm = (t, q, ok, wrong, w) => ({ t, q, o: [ok].concat(wrong), a: 0, w });
D.mc.pol = [
  pm(P1, 'Was ist eine Norm?', 'Eine Verhaltensregel', ['Eine persönliche Laune', 'Ein Arbeitsvertrag', 'Eine Hierarchiestufe'], 'Normen setzen Werte in Regeln um.'),
  pm(P1, 'Wozu können Rollenmuster führen?', 'Zu Stereotypen', ['Zu höherem Gehalt', 'Zur Probezeit', 'Zu Subventionen'], 'Erwartungen werden verallgemeinert.'),
  pm(P2, 'Team und Chefin erwarten von derselben Teamleitung Gegensätzliches. Das ist ein …', 'Intra-Rollen-Konflikt', ['Inter-Rollen-Konflikt', 'Zielharmonie', 'Wertewandel'], 'Es geht um eine Position.'),
  pm(P2, 'Als Azubi Überstunden machen, als Trainer pünktlich beim Verein sein. Das ist ein …', 'Inter-Rollen-Konflikt', ['Intra-Rollen-Konflikt', 'Wertekonflikt zwischen Kollegen', 'Tarifkonflikt'], 'Zwei Rollen derselben Person stoßen zusammen.'),
  pm(P2, 'Was sollte Ali tun, wenn Marco die Aufgabe übernehmen will?', 'Die Verantwortung behalten und sich den Weg zeigen lassen', ['Die Aufgabe stillschweigend abgeben', 'Marco ignorieren und abbrechen', 'Die Sicherheitsregeln lockern'], 'Der Auftrag kam von Lisa an Ali.'),
  pm(P3, 'Welches Anzeichen spricht für einen Wertekonflikt?', 'Der Gedanke „das tut man nicht“', ['Eine fehlende Zahl in der Planung', 'Ein defektes Gerät', 'Eine doppelt gebuchte Besprechung'], 'Es geht um Überzeugungen.'),
  pm(P3, 'Warum sind Wertekonflikte schwer zu lösen?', 'Werte sind persönlich und kaum änderbar', ['Sie kosten immer Geld', 'Nur Gerichte dürfen sie lösen', 'Sie treten nur privat auf'], 'Kritik an Werten wirkt wie ein Angriff.')
];

const pf = (t, pts, q, m) => ({ t, pts, q, m });
D.self.pol = [
  pf(P1, 4, 'Erkläre den Zusammenhang zwischen Werten, Normen und Rollenmustern.', 'Werte sagen, was wichtig ist. Normen machen daraus Regeln. Rollenmuster bündeln Erwartungen an bestimmte Gruppen oder Positionen und werden weitergegeben.'),
  pf(P2, 4, 'Unterscheide Inter- und Intra-Rollen-Konflikt mit je einem Beispiel.', 'Intra: unterschiedliche Erwartungen an eine Position (Teamleitung zwischen Team und Chefin). Inter: mehrere Rollen kollidieren (Elternteil und Angestellte).'),
  pf(P2, 3, 'Wie sollte Ali auf Marco reagieren? Begründe.', 'Freundlich ablehnen, die Aufgabe nicht ohne Zustimmung von Lisa abgeben (Verantwortung, Datenschutz, Lernziel) und um eine Einweisung bitten.'),
  pf(P3, 3, 'Woran erkennt man einen Wertekonflikt und warum ist er schwierig?', 'Der andere wirkt „schlecht“, man denkt „das tut man nicht“, sachlich geht es scheinbar nicht. Werte sind persönlich und tief verankert.')
];

FACH.pol = { label: 'Politik', titel: 'Politik · AS1 Werte, Normen und Rollen', sub: 'Werte · Rollen · Konflikte', gens: {} };
PLAN.pol = {
  kurz: { name: 'Kurztest', min: 30, gens: [], mc: 5, self: 2 },
  voll: { name: 'Vollständiger Test', min: 90, gens: [], mc: 7, self: 4 }
};
