'use strict';
/* Java LS09 · Klassen, Kapselung, static
   Quelle: Folien LS09A und LS09B im Schul-Ordner, Stand 08.12.2026. Wird nach sud.js geladen. */
const OOP = 'Klassen & Objekte';

// vor "Korrekturen" einsortieren, damit die Nummern der Reihenfolge folgen
D.lern.sud.splice(D.lern.sud.findIndex((s) => s.id === 'korr'), 0,
{ id: 'ls09', title: 'LS09: Klassen, Kapselung und static', open: false, html: RAW`
<p>Eine <b>Klasse</b> ist der Bauplan, ein <b>Objekt</b> (eine Instanz) das, was danach gebaut wird. Eine Klasse fasst <b>Eigenschaften</b> (Instanzvariablen) und <b>Methoden</b> zusammen.</p>
<p><b>Warum objektorientiert?</b> Kürzere Entwicklung, bessere Wartbarkeit und Erweiterbarkeit. Nachteil: mehr Verwaltungsaufwand zur Laufzeit.</p>
<h4>Kapselung</h4>
<div class="box">Instanzvariablen sind <b>private</b>, der Zugriff läuft über <b>public</b> Methoden (get und set). Im UML-Diagramm: <code>−</code> private, <code>+</code> public.</div>
` + J(`
public class Mitarbeiter {
    private int id;
    private String name;

    public void setId(int id) {
        if (id < 0) id = -id;          // keine negativen Werte
        if (id < 1000) id = id + 1000; // mindestens vierstellig
        this.id = id;
    }
    public int getId() { return this.id; }

    public void setName(String name) { this.name = name; }
    public String getName() { return this.name; }
}
`, 'class') + RAW`
<p><code>this.id</code> ist die Eigenschaft des Objekts, <code>id</code> der Parameter. Der Parameter verschwindet nach der Methode, die Eigenschaft lebt mit dem Objekt weiter.</p>
<h4>static oder nicht?</h4>
<div class="scroll"><table class="tbl"><thead><tr><th></th><th>static</th><th>nicht static</th></tr></thead><tbody>
<tr><td>gehört zu</td><td>Klasse (einmal für alle Objekte)</td><td>jedem einzelnen Objekt</td></tr>
<tr><td>Aufruf</td><td><code>Mitarbeiter.getAnzahl()</code></td><td><code>chef.getName()</code></td></tr>
<tr><td>Zugriff auf Instanzvariablen</td><td>nein (es gibt kein <code>this</code>)</td><td>ja, auch auf static</td></tr>
<tr><td>UML</td><td>unterstrichen</td><td>normal</td></tr></tbody></table></div>
<p>Beispiel: Ein Zähler für alle Mitarbeiter ist eine <b>Klassenvariable</b>:</p>
` + J(`
public class Mitarbeiter {
    private static int anzahl = 0;
    private int id;
    private String name;

    public Mitarbeiter(String name) {
        this.name = name;
        anzahl++;
        this.id = 10000 + anzahl;
    }
    public static int getAnzahl() { return anzahl; }
}
`, 'class') });

const ok_ = (t, q, a) => ({ t, q, a });
D.cards.sud = D.cards.sud.concat([
  ok_(OOP, 'Klasse und Objekt: Unterschied?', 'Klasse = Bauplan, Objekt = konkrete Instanz mit eigenen Werten.'),
  ok_(OOP, 'Was bedeutet Kapselung?', 'Instanzvariablen sind private, Zugriff nur über Methoden.'),
  ok_(OOP, 'UML-Zeichen für public und private?', '+ ist public, − ist private.'),
  ok_(OOP, 'Wozu dient this?', 'Verweist auf das aktuelle Objekt, z. B. this.name = name.'),
  ok_(OOP, 'Was ist eine Klassenvariable?', 'Eine static Eigenschaft: einmal vorhanden, gilt für alle Objekte.'),
  ok_(OOP, 'Darf eine static Methode auf Instanzvariablen zugreifen?', 'Nein, nicht ohne ein konkretes Objekt.'),
  ok_(OOP, 'Wie wird static in UML dargestellt?', 'Unterstrichen.')
]);
D.mc.sud = D.mc.sud.concat([
  mq(OOP, 'Was ist eine Klasse?', 'Ein Bauplan für Objekte', ['Ein einzelnes Objekt', 'Eine Schleife', 'Ein Datentyp nur für Zahlen'], 'Aus der Klasse werden Instanzen erzeugt.'),
  mq(OOP, 'Wie erzeugt man ein Objekt?', 'new Mitarbeiter()', ['Mitarbeiter.create', 'class Mitarbeiter()', 'this Mitarbeiter()'], 'new legt eine Instanz an.'),
  mq(OOP, 'Warum sind Instanzvariablen private?', 'Damit Werte nur kontrolliert geändert werden', ['Damit das Programm schneller läuft', 'Damit es keine Objekte gibt', 'Weil public verboten ist'], 'Die set-Methode kann prüfen.'),
  mq(OOP, 'setId(-5) mit der Prüfung aus der Lernhilfe ergibt welche ID?', '1005', ['-5', '5', '995'], 'Erst Vorzeichen drehen (5), dann 1000 addieren.'),
  mq(OOP, 'Drei Objekte wurden mit new Mitarbeiter(…) erzeugt. Was liefert Mitarbeiter.getAnzahl()?', '3', ['0', '1', '10003'], 'anzahl ist static und wird je Konstruktoraufruf erhöht.'),
  mq(OOP, 'Welcher Aufruf passt zu einer static Methode?', 'Klasse.methode()', ['objektlos mit this.methode()', 'new methode()', 'methode.Klasse()'], 'static gehört zur Klasse.'),
  mq(OOP, 'Was bedeutet - id : int im Klassendiagramm?', 'private Eigenschaft vom Typ int', ['public Methode', 'static Eigenschaft', 'negative Zahl'], 'Minus steht für private.')
]);
D.self.sud = D.self.sud.concat([
  { t: OOP, pts: 3, q: 'Erkläre Kapselung und begründe sie an einem Beispiel.', m: 'private Eigenschaften, Zugriff über public Methoden. Eine set-Methode verhindert z. B. negative IDs.' },
  { t: OOP, pts: 4, q: 'Erkläre den Unterschied zwischen static und nicht static bei Eigenschaften und Methoden.', m: 'static gehört zur Klasse (ein Wert für alle, Aufruf über den Klassennamen, kein Zugriff auf Instanzvariablen). Nicht static gehört zum Objekt und arbeitet mit dessen Werten.' }
]);
FACH.sud.sub += ' · Klassen';
