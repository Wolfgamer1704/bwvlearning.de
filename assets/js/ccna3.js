'use strict';
/* CCNA Modul 3 · Protokolle und Modelle
   Umfang: Moodle Kann-Liste 2.03. Mit den Cisco-Kapiteln 3.1–3.3 und 3.5–3.7 abgeglichen, eigene Formulierungen.
   Wird nach evp.js und ccna1.js geladen (nutzt cPool). */
const C3 = 'Protokolle & Modelle';

D.lern.evp.push({ id: 'ccna3', title: '6 · CCNA Modul 3: Protokolle und Modelle', open: false, html: `
<div class="box">Gegliedert nach der Kann-Liste 2.03 und mit dem Cisco-Kurs abgeglichen. Englische Begriffe stehen in Klammern, weil der Kurs sie so verwendet.</div>
<h4>3.1 Regeln der Kommunikation</h4>
<p>Jede Kommunikation braucht <b>Quelle/Sender</b> (source), <b>Ziel/Empfänger</b> (destination) und <b>Kanal</b> (channel). Ein <b>Protokoll</b> ist die vereinbarte Regel, wie kommuniziert wird: bekannte Teilnehmer, gemeinsame Sprache, Tempo, Bestätigung.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Anforderung</th><th>Bedeutung</th></tr></thead><tbody>
<tr><td>Codierung (encoding)</td><td>Information in eine übertragbare Form bringen; Decodierung ist der Rückweg</td></tr>
<tr><td>Formatierung und Kapselung</td><td>fester Aufbau mit Quell- und Zieladresse; eine Nachricht steckt in einer anderen (wie Brief im Umschlag)</td></tr>
<tr><td>Größe (size)</td><td>lange Nachrichten werden in Teile zerlegt</td></tr>
<tr><td>Zeitsteuerung (timing)</td><td><b>Flusskontrolle</b> (Menge und Tempo), <b>Antwort-Zeitlimit</b> (wie lange warten, was dann), <b>Zugriffsmethode</b> (wann darf ich senden)</td></tr>
<tr><td>Zustellung (delivery)</td><td><b>Unicast</b> an einen, <b>Multicast</b> an eine Gruppe, <b>Broadcast</b> an alle im Netz</td></tr></tbody></table></div>
<h4>3.2 Protokolle arbeiten zusammen</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Protokollart</th><th>Zweck</th><th>Beispiele</th></tr></thead><tbody>
<tr><td>Netzwerkkommunikation</td><td>Geräte tauschen Daten aus</td><td>IP, TCP, HTTP</td></tr>
<tr><td>Netzwerksicherheit</td><td>Authentifizierung, Integrität, Verschlüsselung</td><td>SSH, SSL, TLS</td></tr>
<tr><td>Routing</td><td>Router tauschen Wege aus und wählen den besten</td><td>OSPF, BGP</td></tr>
<tr><td>Diensterkennung</td><td>Dienste automatisch finden</td><td>DHCP, DNS</td></tr></tbody></table></div>
<p><b>Funktionen:</b> Adressierung · Zuverlässigkeit · Flusskontrolle · Sequenzierung (Teile nummerieren) · Fehlererkennung · Anwendungsschnittstelle.</p>
<p><b>Webseite aufrufen:</b> <b>HTTP</b> regelt Anfrage und Antwort zwischen Browser und Webserver, <b>TCP</b> sorgt für zuverlässige Zustellung und Flusskontrolle, <b>IP</b> bringt die Pakete über mehrere Netze, <b>Ethernet</b> überträgt von Netzwerkkarte zu Netzwerkkarte im LAN.</p>
<h4>3.3 TCP/IP-Protokollfamilie</h4>
<p>Eine <b>Protokollfamilie</b> ist eine Gruppe zusammengehöriger Protokolle, dargestellt als Stapel. TCP/IP ist ein <b>offener</b> und <b>standardbasierter</b> Standard, deshalb arbeiten Geräte verschiedener Hersteller zusammen.</p>
<div class="scroll"><table class="tbl"><thead><tr><th>TCP/IP-Schicht</th><th>Protokolle</th></tr></thead><tbody>
<tr><td>Anwendung (Application)</td><td>DNS · DHCPv4, DHCPv6, SLAAC · SMTP, POP3, IMAP · FTP, SFTP, TFTP · HTTP, HTTPS, REST</td></tr>
<tr><td>Transport</td><td>TCP (verbindungsorientiert), UDP (verbindungslos)</td></tr>
<tr><td>Internet</td><td>IPv4, IPv6, NAT · ICMPv4, ICMPv6 · OSPF, EIGRP, BGP</td></tr>
<tr><td>Netzwerkzugang (Network Access)</td><td>Ethernet, WLAN, ARP</td></tr></tbody></table></div>
<p><b>SMTP</b> sendet Mails, <b>POP3</b> holt sie auf das Gerät, <b>IMAP</b> lässt sie auf dem Server.</p>
<h4>3.5 OSI-Referenzmodell</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Nr.</th><th>OSI</th><th>Aufgabe</th><th>TCP/IP</th></tr></thead><tbody>
<tr><td>7</td><td>Anwendung (Application)</td><td>Dienste für Programme</td><td rowspan="3">Anwendung</td></tr>
<tr><td>6</td><td>Darstellung (Presentation)</td><td>gemeinsame Darstellung der Daten</td></tr>
<tr><td>5</td><td>Sitzung (Session)</td><td>Dialoge organisieren, Datenaustausch steuern</td></tr>
<tr><td>4</td><td>Transport</td><td>segmentieren, übertragen, wieder zusammensetzen</td><td>Transport</td></tr>
<tr><td>3</td><td>Vermittlung (Network)</td><td>logische Adressen, Wegwahl zwischen Netzen</td><td>Internet</td></tr>
<tr><td>2</td><td>Sicherung (Data Link)</td><td>Rahmen, MAC-Adressen im lokalen Netz</td><td rowspan="2">Netzwerkzugang</td></tr>
<tr><td>1</td><td>Bitübertragung (Physical)</td><td>physische Verbindung, Bits als Signale</td></tr></tbody></table></div>
<p>Das OSI-Modell beschreibt, <b>was</b> eine Schicht tun muss, nicht wie. Das TCP/IP-Modell ist ein Protokollmodell, eng an seiner Protokollfamilie. Schicht 3 und 4 entsprechen sich direkt.</p>
<h4>3.6 Datenkapselung</h4>
<p><b>Segmentierung</b> zerlegt Daten, damit sich viele Verbindungen das Medium teilen (<b>Multiplexing</b>) und nur verlorene Teile neu gesendet werden. <b>Sequenznummern</b> stellen die Reihenfolge wieder her.</p>
<p>Die <b>PDU</b> heißt je Schicht anders: <b>Daten → Segment (TCP) bzw. Datagramm (UDP) → Paket → Rahmen → Bits</b>. Beim Senden kommt je Schicht ein Header dazu (Kapselung), beim Empfangen wird er entfernt (Entkapselung).</p>
<h4>3.7 Datenzugriff</h4>
<p>Jedes Paket braucht <b>Quell- und Zieladresse</b>, damit es ankommt und eine Antwort zurückfindet.</p>
<ul><li><b>IP-Adresse</b> (Schicht 3, logisch): vom ursprünglichen Absender bis zum endgültigen Ziel. Zwei Teile: <b>Netzanteil</b> (bei IPv6: Präfix) und <b>Hostanteil</b> (Interface-ID). Subnetzmaske bzw. Präfixlänge trennt sie.</li>
<li><b>MAC-Adresse</b> (Schicht 2, physisch, in der Netzwerkkarte): nur von Netzwerkkarte zu Netzwerkkarte im selben Netz, z. B. <code>00-1A-2B-3C-4D-5E</code> (6 Byte, hexadezimal).</li></ul>
<div class="scroll"><table class="tbl"><thead><tr><th>PC1 sendet an …</th><th>Ziel-IP</th><th>Ziel-MAC</th></tr></thead><tbody>
<tr><td>FTP-Server im selben Netz</td><td>IP des Servers</td><td>MAC des Servers</td></tr>
<tr><td>Webserver in einem anderen Netz</td><td>IP des Webservers</td><td>MAC des Routers (<b>Standardgateway</b>)</td></tr></tbody></table></div>
<p>Jeder Router entfernt den Rahmen und baut für den nächsten Abschnitt einen neuen mit neuen MAC-Adressen. Die IP-Adressen bleiben gleich (ohne NAT).</p>` });

const c3k = (q, a) => ({ t: C3, q, a });
D.cards.evp = D.cards.evp.concat([
  c3k('Was ist ein Kommunikationsprotokoll?', 'Vereinbarte Regeln, wie Geräte kommunizieren.'),
  c3k('Unicast, Multicast, Broadcast?', 'An einen, an eine Gruppe, an alle im Netz.'),
  c3k('Die 4 TCP/IP-Schichten?', 'Anwendung, Transport, Internet, Netzwerkzugang.'),
  c3k('Die 7 OSI-Schichten von 1 bis 7?', 'Bitübertragung, Sicherung, Vermittlung, Transport, Sitzung, Darstellung, Anwendung.'),
  c3k('Die PDUs von oben nach unten?', 'Daten, Segment/Datagramm, Paket, Rahmen, Bits.'),
  c3k('Was ist Multiplexing?', 'Teile mehrerer Verbindungen werden abwechselnd über dasselbe Medium gesendet.'),
  c3k('Zwei Teile einer IP-Adresse?', 'Netzanteil und Hostanteil.'),
  c3k('Welche Ziel-MAC bei einem Ziel in einem anderen Netz?', 'Die MAC-Adresse des Standardgateways.')
]);
const c3m = (q, ok, wrong, w) => ({ t: C3, q, o: [ok].concat(wrong), a: 0, w });
D.mc.evp = D.mc.evp.concat([
  c3m('Auf welcher OSI-Schicht arbeiten IP-Adressen?', 'Vermittlung (3)', ['Sicherung (2)', 'Transport (4)', 'Anwendung (7)'], 'IP gehört zur Vermittlungsschicht.'),
  c3m('Wie heißt die PDU der Sicherungsschicht?', 'Rahmen', ['Paket', 'Segment', 'Bit'], 'Frame = Rahmen.'),
  c3m('Welches Protokoll gehört zur Transportschicht?', 'UDP', ['HTTP', 'IP', 'Ethernet'], 'TCP und UDP.'),
  c3m('Was passiert beim Router mit den Adressen (ohne NAT)?', 'MAC-Adressen wechseln, IP-Adressen bleiben', ['IP-Adressen wechseln, MAC bleiben', 'Beide bleiben', 'Beide werden gelöscht'], 'Jeder Abschnitt bekommt einen neuen Rahmen.'),
  c3m('Wozu dienen Sequenznummern?', 'Reihenfolge der Segmente wiederherstellen', ['Verschlüsselung', 'Wegwahl', 'MAC-Adressen vergeben'], 'Teile können vertauscht ankommen.'),
  c3m('Eine Nachricht an alle Geräte im Netz heißt …', 'Broadcast', ['Unicast', 'Multicast', 'Anycast'], 'Alle sind Empfänger.'),
  c3m('Welche TCP/IP-Schicht fasst OSI 5 bis 7 zusammen?', 'Anwendung', ['Transport', 'Internet', 'Netzwerkzugang'], 'Sitzung, Darstellung, Anwendung.')
]);
D.self.evp = D.self.evp.concat([
  { t: C3, pts: 4, q: 'Beschreibe die Datenkapselung beim Aufruf einer Webseite mit den PDU-Namen.', m: 'HTTP-Daten → TCP-Segment → IP-Paket → Ethernet-Rahmen → Bits. Beim Empfänger wird in umgekehrter Reihenfolge entkapselt.' },
  { t: C3, pts: 3, q: 'Warum braucht man IP- und MAC-Adressen?', m: 'IP adressiert Quelle und Ziel über Netze hinweg, MAC die nächste Station im lokalen Netz.' }
]);
D.cards.evp = D.cards.evp.concat([
  c3k('Drei Elemente jeder Kommunikation?', 'Quelle (Sender), Ziel (Empfänger), Kanal.'),
  c3k('Was gehört zur Zeitsteuerung?', 'Flusskontrolle, Antwort-Zeitlimit, Zugriffsmethode.'),
  c3k('Warum werden Nachrichten codiert?', 'Damit sie in eine für das Medium übertragbare Form kommen; der Empfänger decodiert.'),
  c3k('Vier Protokollarten?', 'Netzwerkkommunikation, Netzwerksicherheit, Routing, Diensterkennung.'),
  c3k('Aufgaben von HTTP, TCP, IP, Ethernet beim Webaufruf?', 'HTTP: Anfrage/Antwort. TCP: zuverlässig, Flusskontrolle. IP: Zustellung über Netze. Ethernet: Netzwerkkarte zu Netzwerkkarte.'),
  c3k('SMTP, POP3, IMAP?', 'SMTP sendet, POP3 lädt herunter, IMAP lässt die Mails auf dem Server.'),
  c3k('Zwei Vorteile der Segmentierung?', 'Schneller (Multiplexing) und effizienter (nur verlorene Teile neu senden).'),
  c3k('Was ist Entkapselung?', 'Der Empfänger entfernt die Header Schicht für Schicht, von unten nach oben.'),
  c3k('Was ist eine PDU?', 'Protocol Data Unit: die Form, die Daten auf einer Schicht haben.'),
  c3k('Wozu haben Pakete eine Quelladresse?', 'Damit der Empfänger weiß, von wem sie kommen, und antworten kann.')
].map((x) => Object.assign(x, { neu: 1 })));

const ROLLE = ['Quelle (Sender)', 'Ziel (Empfänger)', 'Kanal'];
const ANF = ['Codierung', 'Formatierung und Kapselung', 'Nachrichtengröße', 'Zeitsteuerung', 'Zustelloption'];
const ZEIT = ['Flusskontrolle', 'Antwort-Zeitlimit', 'Zugriffsmethode'];
const CAST = ['Unicast', 'Multicast', 'Broadcast'];
const PART = ['Netzwerkkommunikation', 'Netzwerksicherheit', 'Routing', 'Diensterkennung'];
const FUNK = ['Adressierung', 'Zuverlässigkeit', 'Flusskontrolle', 'Sequenzierung', 'Fehlererkennung', 'Anwendungsschnittstelle'];
const VIER = ['HTTP', 'TCP', 'IP', 'Ethernet'];
const TIP = ['Anwendung', 'Transport', 'Internet', 'Netzwerkzugang'];
const OSI = ['Bitübertragung', 'Sicherung', 'Vermittlung', 'Transport', 'Sitzung', 'Darstellung', 'Anwendung'];
const OSIN = OSI.map((n, i) => n + ' (' + (i + 1) + ')');
const PDU = ['Daten', 'Segment', 'Datagramm', 'Paket', 'Rahmen', 'Bits'];
const BEGR = ['Segmentierung', 'Sequenzierung', 'Multiplexing', 'Kapselung', 'Entkapselung'];
// Protokoll -> TCP/IP-Schicht
const PROTO = [['HTTP', 0], ['HTTPS', 0], ['DNS', 0], ['DHCP', 0], ['SMTP', 0], ['POP3', 0], ['IMAP', 0], ['FTP', 0], ['TFTP', 0], ['TCP', 1], ['UDP', 1], ['IPv4', 2], ['IPv6', 2], ['ICMPv4', 2], ['OSPF', 2], ['BGP', 2], ['Ethernet', 3], ['WLAN', 3], ['ARP', 3]];

D.mc.evp = D.mc.evp.concat(
  cPool(C3, 'Kommunikationsmodell', ROLLE, [
    ['Du rufst einen Freund an. Was ist die Telefonverbindung?', 'Kanal', 'Der Weg, über den die Nachricht läuft.'],
    ['Ein Webserver liefert eine Seite an deinen Browser. Was ist der Server in diesem Moment?', 'Quelle (Sender)', 'Er verschickt die Nachricht.'],
    ['Ein Drucker erhält einen Druckauftrag. Was ist der Drucker?', 'Ziel (Empfänger)', 'Er empfängt und verarbeitet.']]),
  cPool(C3, 'Protokollanforderung', ANF, [
    ['Bits werden für die Übertragung in Lichtimpulse umgewandelt.', 'Codierung', 'Umwandlung in eine übertragbare Form.'],
    ['Ein IP-Paket wird mit Header und Trailer in einen Ethernet-Rahmen gesteckt.', 'Formatierung und Kapselung', 'Eine Nachricht steckt in einer anderen.'],
    ['Eine große Datei geht in vielen kleinen Teilen auf die Reise.', 'Nachrichtengröße', 'Zu große Nachrichten werden zerlegt.'],
    ['Ein Gerät wartet, bis das Funkmedium frei ist.', 'Zeitsteuerung', 'Zugriffsmethode gehört zum Timing.'],
    ['Ein Update soll an alle Geräte im Netz gleichzeitig gehen.', 'Zustelloption', 'Hier: Broadcast.']]),
  cPool(C3, 'Zeitsteuerung', ZEIT, [
    ['Der Empfänger bittet den Sender, langsamer zu schicken.', 'Flusskontrolle', 'Menge und Tempo werden geregelt.'],
    ['Nach einigen Sekunden ohne Antwort wird die Anfrage wiederholt.', 'Antwort-Zeitlimit', 'Response timeout.'],
    ['Zwei Geräte wollen gleichzeitig funken, eine Regel bestimmt, wer wann darf.', 'Zugriffsmethode', 'Regelt, wann gesendet wird.']]),
  cPool(C3, 'Zustelloption', CAST, [
    ['Du schickst eine Datei an genau einen Kollegen.', 'Unicast', 'Ein Empfänger.'],
    ['Ein Videostream geht nur an die Geräte, die ihn abonniert haben.', 'Multicast', 'Eine Gruppe, nicht alle.'],
    ['Ein PC fragt jedes Gerät im lokalen Netz gleichzeitig.', 'Broadcast', 'Alle im Netz.']]),
  cPool(C3, 'Protokollart', PART, [['OSPF', 'Routing'], ['BGP', 'Routing'], ['SSH', 'Netzwerksicherheit'], ['TLS', 'Netzwerksicherheit'], ['DHCP', 'Diensterkennung'], ['DNS', 'Diensterkennung'], ['HTTP', 'Netzwerkkommunikation'], ['TCP', 'Netzwerkkommunikation']]
    .map(([p, a]) => ['Zu welcher Protokollart zählt Cisco <b>' + p + '</b>?', a, p + ': ' + a + '.'])),
  cPool(C3, 'Protokollfunktion', FUNK, [
    ['Sender und Empfänger werden eindeutig benannt.', 'Adressierung', 'Z. B. Ethernet, IPv4, IPv6.'],
    ['Verlorene oder beschädigte Daten werden erneut gesendet, damit alles ankommt.', 'Zuverlässigkeit', 'Garantierte Zustellung durch TCP.'],
    ['Das Sendetempo wird an den Empfänger angepasst.', 'Flusskontrolle', 'Effiziente Datenrate.'],
    ['Jedes Segment bekommt eine Nummer.', 'Sequenzierung', 'Für das richtige Zusammensetzen.'],
    ['Eine Prüfsumme zeigt, ob Daten unterwegs beschädigt wurden.', 'Fehlererkennung', 'Z. B. Ethernet, IP, TCP.'],
    ['Browser-Prozess und Webserver-Prozess verständigen sich über HTTP.', 'Anwendungsschnittstelle', 'Kommunikation zwischen Programmen.']]),
  cPool(C3, 'Zusammenspiel beim Webaufruf', VIER, [
    ['Wer legt fest, wie Anfrage und Antwort zwischen Browser und Webserver aussehen?', 'HTTP', 'Anwendungsprotokoll.'],
    ['Wer verwaltet die einzelne Verbindung und sorgt dafür, dass alles ankommt?', 'TCP', 'Zuverlässigkeit und Flusskontrolle.'],
    ['Wer wird von Routern genutzt, um Nachrichten über mehrere Netze weiterzuleiten?', 'IP', 'Zustellung Ende zu Ende.'],
    ['Wer überträgt von einer Netzwerkkarte zur nächsten im selben LAN?', 'Ethernet', 'Netzwerkzugang.']]),
  cPool(C3, 'Protokoll in TCP/IP-Schicht', TIP, PROTO.map(([p, i]) => ['In welche TCP/IP-Schicht gehört <b>' + p + '</b>?', TIP[i], p + ' liegt in der Schicht ' + TIP[i] + '.'])),
  cPool(C3, 'OSI-Schicht nach Aufgabe', OSIN, [
    ['Stellt Protokolle für die Kommunikation zwischen Programmen bereit.', 6],
    ['Sorgt für eine gemeinsame Darstellung der Daten.', 5],
    ['Organisiert Dialoge und steuert den Datenaustausch.', 4],
    ['Segmentiert Daten und setzt sie zwischen den Endgeräten wieder zusammen.', 3],
    ['Tauscht die Datenstücke zwischen adressierten Endgeräten über Netze hinweg aus.', 2],
    ['Tauscht Rahmen zwischen Geräten am selben Medium aus.', 1],
    ['Beschreibt elektrische und mechanische Mittel für die Bitübertragung.', 0]].map(([q, i]) => [q, OSIN[i], OSI[i] + ' ist Schicht ' + (i + 1) + '.'])),
  cPool(C3, 'OSI und TCP/IP', TIP, [['Anwendung (7)', 0], ['Darstellung (6)', 0], ['Sitzung (5)', 0], ['Transport (4)', 1], ['Vermittlung (3)', 2], ['Sicherung (2)', 3], ['Bitübertragung (1)', 3]]
    .map(([n, i]) => ['Zu welcher TCP/IP-Schicht gehört die OSI-Schicht <b>' + n + '</b>?', TIP[i], n + ' entspricht ' + TIP[i] + '.'])),
  cPool(C3, 'PDU', PDU, [
    ['Wie heißt die PDU der Transportschicht bei TCP?', 'Segment', 'TCP: Segment.'],
    ['Wie heißt die PDU der Transportschicht bei UDP?', 'Datagramm', 'UDP: Datagramm.'],
    ['Wie heißt die PDU der Vermittlungsschicht?', 'Paket', 'Schicht 3: Paket.'],
    ['Welche PDU hat einen Header und einen Trailer?', 'Rahmen', 'Der Rahmen wird vorne und hinten ergänzt.'],
    ['Was geht auf Schicht 1 über das Medium?', 'Bits', 'Physische Übertragung.'],
    ['Wie heißt die PDU auf der Anwendungsschicht?', 'Daten', 'Allgemein „Data“.']]),
  cPool(C3, 'Segmentierung und Kapselung', BEGR, [
    ['Ein großer Datenstrom wird vor dem Senden in kleinere Stücke geteilt.', 'Segmentierung', 'Segmentation.'],
    ['Die Stücke werden nummeriert, damit die Reihenfolge stimmt.', 'Sequenzierung', 'Aufgabe von TCP.'],
    ['Stücke verschiedener Gespräche laufen verschachtelt über dieselbe Leitung.', 'Multiplexing', 'Viele teilen sich das Medium.'],
    ['Auf dem Weg nach unten bekommt jede PDU zusätzliche Protokollinformationen.', 'Kapselung', 'Encapsulation.'],
    ['Der Empfänger entfernt die Header auf dem Weg nach oben.', 'Entkapselung', 'De-encapsulation.']])
);

// ---------- Fragen mit zufälligen Adressen (3.7) ----------
const macRnd = (r) => Array.from({ length: 6 }, () => hexs(r.int(0, 255), 2)).join('-');
function szene(r) {
  const a = r.int(1, 99), b = (a + r.int(1, 90)) % 200 + 1;
  const net = '192.168.' + a + '.', fern = r.pick(['172.16.' + b + '.', '10.' + b + '.' + a + '.']);
  const s = { gleich: r.int(0, 1) === 0, pc: net + r.int(10, 99), srv: '', gw: net + '1', mPc: macRnd(r), mSrv: macRnd(r), mGw: macRnd(r), mFern: macRnd(r), mAus: macRnd(r) };
  s.srv = (s.gleich ? net : fern) + r.int(100, 250);
  s.text = '<b>PC1</b> (' + s.pc + ' /24, MAC ' + s.mPc + ') sendet an einen <b>Server</b> (' + s.srv + ' /24, MAC ' + s.mSrv + '). Das <b>Standardgateway</b> hat ' + s.gw + ' und MAC ' + s.mGw + '.';
  return s;
}
const adr = (lbl, gen) => Object.assign(gq(C3, lbl, gen), { neu: 1 });
D.mc.evp = D.mc.evp.concat([
  adr('Ziel-MAC bestimmen', (r) => { const s = szene(r), ok = s.gleich ? s.mSrv : s.mGw; return { q: s.text + '<br>Welche <b>Ziel-MAC</b> trägt der Rahmen, den PC1 abschickt?', ok, wrong: r.shuffle([s.gleich ? s.mGw : s.mSrv, s.mPc, 'FF-FF-FF-FF-FF-FF']), w: s.gleich ? 'Gleiches Netz: direkt an den Server.' : 'Anderes Netz: zuerst an das Gateway.' }; }),
  adr('Ziel-IP bestimmen', (r) => { const s = szene(r); return { q: s.text + '<br>Welche <b>Ziel-IP</b> steht im Paket?', ok: s.srv, wrong: [s.gw, s.pc, '255.255.255.255'], w: 'Die Ziel-IP ist immer das endgültige Ziel.' }; }),
  adr('Gleiches oder anderes Netz', (r) => { const s = szene(r); return { q: 'Sind ' + s.pc + ' /24 und ' + s.srv + ' /24 im selben Netz?', ok: s.gleich ? 'Ja' : 'Nein', wrong: [s.gleich ? 'Nein' : 'Ja'], w: 'Bei /24 müssen die ersten drei Zahlen gleich sein.', fix: false }; })
]);

// ---------- Trainer: Zuordnen, Reihenfolge, Adressen ----------
const normW = (s) => String(s).toLowerCase().replace(/[^a-zäöü0-9]/g, '').replace(/ae/g, 'ä').replace(/ue/g, 'ü').replace(/oe/g, 'ö');
function reihe(r, items, frage) {          // items in richtiger Reihenfolge, gemischt mit Buchstaben
  const mix = r.shuffle(items.map((_, i) => i)), L = 'ABCDEFG';
  const loes = items.map((_, i) => L[mix.indexOf(i)]).join('');
  return { pts: 2, ph: 'z. B. ' + L.slice(0, items.length).split('').reverse().join(''), ans: loes,
    prompt: frage + '<br>' + mix.map((i, k) => '<b>' + L[k] + '</b> ' + items[i]).join(' · ') + '<br>Gib die Buchstaben in der richtigen Reihenfolge ein.',
    check: (s) => String(s).toUpperCase().replace(/[^A-G]/g, '') === loes, solution: '<b>' + loes + '</b>: ' + items.join(' → ') };
}
Object.assign(EVP, {
  c3osi: { label: 'OSI-Schicht als Nummer', topic: C3, fn: (r) => { const [was, n] = r.pick([['IP-Adressen', 3], ['MAC-Adressen', 2], ['die PDU „Paket“', 3], ['die PDU „Rahmen“', 2], ['die PDU „Segment“', 4], ['die PDU „Bits“', 1], ['TCP', 4], ['UDP', 4], ['das Protokoll IPv6', 3], ['die Sitzungsschicht', 5], ['die Darstellungsschicht', 6], ['die Anwendungsschicht', 7]]);
    return { pts: 1, ph: '1 bis 7', ans: String(n), prompt: 'Auf welcher <b>OSI-Schicht</b> (Nummer) liegt bzw. arbeitet: <b>' + was + '</b>?', check: (s) => String(s).trim() === String(n), solution: '<b>' + n + '</b> (' + OSI[n - 1] + ')' }; } },
  c3tcpip: { label: 'TCP/IP-Schicht zum Protokoll', topic: C3, fn: (r) => { const [p, i] = r.pick(PROTO), ok = [['anwendung', 'application'], ['transport'], ['internet'], ['netzwerkzugang', 'networkaccess', 'netzzugang']][i];
    return { pts: 1, ph: 'Schichtname', ans: TIP[i], prompt: 'In welcher <b>TCP/IP-Schicht</b> arbeitet <b>' + p + '</b>?', check: (s) => ok.indexOf(normW(s).replace(/schicht$/, '')) >= 0, solution: '<b>' + TIP[i] + '</b>' }; } },
  c3reihe: { label: 'Reihenfolge bringen', topic: C3, fn: (r) => { const art = r.int(0, 3);
    if (art === 0) return reihe(r, ['Daten', 'Segment', 'Paket', 'Rahmen', 'Bits'], 'Ordne die PDUs in der Reihenfolge der <b>Kapselung</b> (Sender).');
    if (art === 1) return reihe(r, ['Ethernet', 'IP', 'TCP', 'HTTP'], 'Der Client <b>empfängt</b> eine Webseite. In welcher Reihenfolge werden die Informationen verarbeitet und entfernt?');
    if (art === 2) return reihe(r, ['HTTP', 'TCP', 'IP', 'Ethernet'], 'Ein Webserver <b>sendet</b> eine Seite. In welcher Reihenfolge kommen die Protokolle zum Einsatz?');
    const von = r.int(0, 2); return reihe(r, OSI.slice(von, von + 5), 'Ordne die OSI-Schichten von <b>unten nach oben</b>.'); } },
  c3mac: { label: 'Ziel-MAC und Ziel-IP', topic: C3, fn: (r) => { const s = szene(r), mac = r.int(0, 2) > 0, ok = mac ? (s.gleich ? s.mSrv : s.mGw) : s.srv;
    const n = (x) => String(x).toUpperCase().replace(mac ? /[^0-9A-F]/g : /[^0-9.]/g, '');
    return { pts: 2, ph: mac ? 'MAC-Adresse' : 'IP-Adresse', ans: ok, prompt: s.text + '<br>Gib die <b>' + (mac ? 'Ziel-MAC' : 'Ziel-IP') + '</b> an, mit der PC1 sendet.', check: (x) => n(x) === n(ok), solution: '<b>' + ok + '</b> (' + (s.gleich ? 'gleiches Netz' : 'anderes Netz: Rahmen geht ans Gateway, IP bleibt das Ziel') + ')' }; } },
  c3hop: { label: 'Adressen hinter dem Router', topic: C3, fn: (r) => { let s; do { s = szene(r); } while (s.gleich); const q = r.int(0, 1), ok = q ? s.mAus : s.pc;
    const n = (x) => String(x).toUpperCase().replace(q ? /[^0-9A-F]/g : /[^0-9.]/g, '');
    return { pts: 2, ph: q ? 'MAC-Adresse' : 'IP-Adresse', ans: ok, prompt: s.text + '<br>Der Router sendet das Paket über seine Ausgangsschnittstelle (MAC ' + s.mAus + ') direkt in das Netz des Servers. Welche <b>' + (q ? 'Quell-MAC' : 'Quell-IP') + '</b> kommt beim Server an (ohne NAT)?', check: (x) => n(x) === n(ok), solution: '<b>' + ok + '</b> (' + (q ? 'neuer Rahmen mit der MAC der Ausgangsschnittstelle' : 'die IP-Adressen ändern sich unterwegs nicht') + ')' }; } }
});

D.self.evp = D.self.evp.concat([
  [3, 'Erkläre an einem Beispiel die drei Elemente eines einfachen Kommunikationsmodells.', 'Quelle (z. B. Laptop), Ziel (z. B. Drucker), Kanal (z. B. WLAN).'],
  [3, 'Nenne drei Anforderungen an Netzwerkprotokolle und erkläre sie.', 'Z. B. Codierung (übertragbare Form), Kapselung (Adressen und Aufbau), Zeitsteuerung (Flusskontrolle, Zeitlimit, Zugriff).'],
  [4, 'Wie arbeiten HTTP, TCP, IP und Ethernet beim Aufruf einer Webseite zusammen?', 'HTTP: Anfrage/Antwort. TCP: Segmente, zuverlässig, Flusskontrolle. IP: Zustellung über Netze. Ethernet: Rahmen von Karte zu Karte.'],
  [3, 'Erkläre Segmentierung und Multiplexing und nenne je einen Vorteil.', 'Segmentierung: in Teile zerlegen, nur Verlorenes neu senden. Multiplexing: Teile mehrerer Gespräche verschachteln, keiner blockiert die Leitung.'],
  [4, 'Was passiert mit IP- und MAC-Adressen, wenn ein Paket über zwei Router läuft?', 'IP-Quelle und -Ziel bleiben gleich (ohne NAT). Auf jedem Abschnitt gibt es einen neuen Rahmen mit neuer Quell- und Ziel-MAC.']
].map(([pts, q, m]) => ({ t: C3, pts, q, m, neu: 1 })));

PLAN.evp.kurz.gens = PLAN.evp.kurz.gens.concat(['c3reihe', 'c3mac']);
PLAN.evp.voll.gens = PLAN.evp.voll.gens.concat(['c3osi', 'c3tcpip', 'c3reihe', 'c3mac', 'c3hop']);
FACH.evp.sub = FACH.evp.sub.replace('CCNA 1', 'CCNA 1 und 3');
