'use strict';
/* Git · Kapitel 1 bis 3
   Umfang nach den Kapiteln im Moodle-GIT-Kurs. Texte aus allgemeinem Git-Wissen. */
const T1 = 'Erstes Repository', T2 = 'Branches & Merging', T3 = 'Log & Diff';

D.lern.git = [
{ id: 'k1', title: 'Kapitel 1 · Dein erstes Repository', open: true, html: `
<div class="box">Gegliedert nach den Moodle-Kapiteln. Die Lektionen dort bleiben die Vorlage.</div>
<p>Git speichert Stände eines Projekts als <b>Commits</b>. Drei Bereiche: <b>Arbeitsverzeichnis</b> → <b>Staging Area</b> (<code>git add</code>) → <b>Repository</b> (<code>git commit</code>).</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Befehl</th><th>Wirkung</th></tr></thead><tbody>
<tr><td><code>git init</code></td><td>neues Repository anlegen</td></tr>
<tr><td><code>git status</code></td><td>zeigt geänderte und vorgemerkte Dateien</td></tr>
<tr><td><code>git add datei</code></td><td>Änderung vormerken</td></tr>
<tr><td><code>git commit -m "Text"</code></td><td>vorgemerkten Stand speichern</td></tr></tbody></table></div>` },
{ id: 'k2', title: 'Kapitel 2 · Branches und Merging', html: `
<p>Ein <b>Branch</b> ist ein beweglicher Zeiger auf einen Commit. <code>HEAD</code> zeigt, wo du gerade stehst.</p>
<ul><li><code>git branch name</code> anlegen · <code>git switch name</code> wechseln · <code>git switch -c name</code> beides</li>
<li><code>git merge name</code> holt den Branch in den aktuellen</li>
<li><b>Fast-Forward:</b> Der aktuelle Branch hat sich nicht bewegt, der Zeiger rückt nur vor.</li>
<li><b>Merge-Commit:</b> Beide haben neue Commits.</li>
<li><b>Konflikt:</b> Dieselben Zeilen wurden verschieden geändert. Datei bearbeiten, <code>git add</code>, <code>git commit</code>.</li></ul>` },
{ id: 'k3', title: 'Kapitel 3 · Historie ansehen: log und diff', html: `
<ul><li><code>git log</code> Historie · <code>git log --oneline --graph --all</code> kompakt mit Verzweigungen</li>
<li><code>git diff</code> Arbeitsverzeichnis gegen Staging</li>
<li><code>git diff --staged</code> Staging gegen letzten Commit</li>
<li><code>git diff main..feature</code> Unterschied zwischen zwei Branches</li>
<li><code>git show commit</code> ein einzelner Commit mit Änderungen</li></ul>
<p>Im Diff steht <code>-</code> für entfernte, <code>+</code> für neue Zeilen.</p>` }
];

const tk = (t, q, a) => ({ t, q, a });
D.cards.git = [
  tk(T1, 'Die drei Bereiche in Git?', 'Arbeitsverzeichnis, Staging Area, Repository.'),
  tk(T1, 'Unterschied git add und git commit?', 'add merkt vor, commit speichert den vorgemerkten Stand.'),
  tk(T1, 'Was zeigt git status?', 'Geänderte, vorgemerkte und unbekannte Dateien.'),
  tk(T2, 'Was ist ein Branch?', 'Ein beweglicher Zeiger auf einen Commit.'),
  tk(T2, 'Was ist HEAD?', 'Der Zeiger auf den aktuellen Stand bzw. Branch.'),
  tk(T2, 'Wann gibt es einen Fast-Forward?', 'Wenn der Zielbranch seit dem Abzweigen keine neuen Commits hat.'),
  tk(T2, 'Wie löst man einen Merge-Konflikt?', 'Datei bearbeiten, git add, git commit.'),
  tk(T3, 'Was zeigt git diff ohne Zusatz?', 'Noch nicht vorgemerkte Änderungen.'),
  tk(T3, 'Was zeigt git diff --staged?', 'Vorgemerkte Änderungen gegenüber dem letzten Commit.'),
  tk(T3, 'Kompakte Historie mit Verzweigungen?', 'git log --oneline --graph --all')
];
const tm = (t, q, ok, wrong, w) => ({ t, q, o: [ok].concat(wrong), a: 0, w });
D.mc.git = [
  tm(T1, 'Welcher Befehl legt ein neues Repository an?', 'git init', ['git new', 'git start', 'git clone ohne Quelle'], 'init erzeugt den Ordner .git.'),
  tm(T1, 'Du hast eine Datei geändert und willst sie vormerken.', 'git add', ['git commit', 'git push', 'git log'], 'Vormerken = Staging.'),
  tm(T1, 'Was speichert git commit?', 'Den vorgemerkten Stand', ['Alle Dateien auf der Festplatte', 'Nur den Dateinamen', 'Den Stand auf GitHub'], 'Commit ist lokal.'),
  tm(T2, 'Befehl zum Anlegen und Wechseln in einem Schritt?', 'git switch -c name', ['git branch -d name', 'git merge name', 'git switch name'], '-c steht für create.'),
  tm(T2, 'Du stehst auf main und führst git merge feature aus. Was ändert sich?', 'main bekommt die Änderungen von feature', ['feature bekommt die Änderungen von main', 'beide werden gelöscht', 'nichts, bis zum push'], 'Gemergt wird in den aktuellen Branch.'),
  tm(T2, 'Wann entsteht ein Merge-Konflikt?', 'Dieselben Zeilen wurden verschieden geändert', ['Zwei verschiedene Dateien wurden geändert', 'Ein Branch ist neu', 'Es wurde noch nicht gepusht'], 'Git kann dann nicht selbst entscheiden.'),
  tm(T3, 'Wofür steht + im Diff?', 'Neue Zeile', ['Gelöschte Zeile', 'Konflikt', 'Unverändert'], '- ist entfernt.'),
  tm(T3, 'Welcher Befehl zeigt die Historie?', 'git log', ['git status', 'git diff --staged', 'git init'], 'log listet Commits.')
];
const tg = (t, pts, q, m) => ({ t, pts, q, m });
D.self.git = [
  tg(T1, 3, 'Beschreibe den Weg einer Änderung bis in die Historie.', 'Ändern im Arbeitsverzeichnis, git add (Staging), git commit (Repository).'),
  tg(T2, 4, 'Erkläre Fast-Forward und Merge-Commit.', 'Fast-Forward: Zielbranch unverändert, Zeiger rückt vor. Merge-Commit: beide Seiten haben neue Commits, ein Commit mit zwei Eltern verbindet sie.'),
  tg(T3, 3, 'Unterschied zwischen git diff und git diff --staged?', 'Ohne Zusatz: Arbeitsverzeichnis gegen Staging. Mit --staged: Staging gegen letzten Commit.')
];

FACH.git = { label: 'Git', titel: 'GIT · Versionskontrolle', sub: 'Repository · Branches · Log und Diff', gens: {} };
PLAN.git = {
  kurz: { name: 'Kurztest', min: 30, gens: [], mc: 6, self: 2 },
  voll: { name: 'Vollständiger Test', min: 90, gens: [], mc: 8, self: 3 }
};
