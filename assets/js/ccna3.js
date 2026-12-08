'use strict';
/* CCNA Modul 3 · Protokolle und Modelle
   Umfang: Moodle Kann-Liste 2.03. Texte aus allgemeinem CCNA-Wissen formuliert, nicht aus den Kursseiten abgeschrieben.
   Wird nach evp.js geladen. */
const C3 = 'Protokolle & Modelle';

D.lern.evp.push({ id: 'ccna3', title: '6 · CCNA Modul 3: Protokolle und Modelle', open: false, html: `
<div class="box">Gegliedert nach der Kann-Liste 2.03. Gleiche Einzelheiten mit dem Cisco-Kurs ab.</div>
<h4>3.1 Regeln der Kommunikation</h4>
<p>Jede Kommunikation braucht <b>Quelle (Sender)</b>, <b>Ziel (Empfänger)</b> und <b>Kanal</b>. Ein <b>Protokoll</b> ist die vereinbarte Regel, wie kommuniziert wird.</p>
<ul><li><b>Codierung:</b> Nachricht in eine für das Medium passende Form bringen</li>
<li><b>Formatierung und Kapselung:</b> Nachricht erhält Felder wie Absender- und Zieladresse</li>
<li><b>Größe:</b> große Nachrichten werden in Teile zerlegt</li>
<li><b>Zeitsteuerung:</b> Flusskontrolle, Antwort-Zeitlimit, Zugriffsmethode</li>
<li><b>Zustellung:</b> <b>Unicast</b> (einer), <b>Multicast</b> (eine Gruppe), <b>Broadcast</b> (alle im Netz)</li></ul>
<h4>3.2 und 3.3 Protokollfamilien und TCP/IP</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>TCP/IP-Schicht</th><th>Protokolle (Beispiele)</th></tr></thead><tbody>
<tr><td>Anwendung</td><td>HTTP, DNS, DHCP, SMTP, FTP</td></tr>
<tr><td>Transport</td><td>TCP, UDP</td></tr>
<tr><td>Internet</td><td>IPv4, IPv6, ICMP, OSPF</td></tr>
<tr><td>Netzwerkzugang</td><td>Ethernet, WLAN, ARP</td></tr></tbody></table></div>
<p>Beispiel Webseite: <b>HTTP</b> regelt Anfrage und Antwort, <b>TCP</b> die zuverlässige Übertragung, <b>IP</b> die Adressierung zwischen Netzen, <b>Ethernet</b> die Übertragung im lokalen Netz.</p>
<h4>3.5 OSI-Referenzmodell</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Nr.</th><th>OSI</th><th>Aufgabe</th><th>TCP/IP</th></tr></thead><tbody>
<tr><td>7</td><td>Anwendung</td><td>Dienste für Programme</td><td rowspan="3">Anwendung</td></tr>
<tr><td>6</td><td>Darstellung</td><td>Format, Kompression, Verschlüsselung</td></tr>
<tr><td>5</td><td>Sitzung</td><td>Dialoge auf- und abbauen</td></tr>
<tr><td>4</td><td>Transport</td><td>Segmentieren, Ende-zu-Ende</td><td>Transport</td></tr>
<tr><td>3</td><td>Vermittlung</td><td>logische Adressen, Wegwahl</td><td>Internet</td></tr>
<tr><td>2</td><td>Sicherung</td><td>Rahmen, MAC-Adressen im lokalen Netz</td><td rowspan="2">Netzwerkzugang</td></tr>
<tr><td>1</td><td>Bitübertragung</td><td>Bits als Signale</td></tr></tbody></table></div>
<h4>3.6 Datenkapselung</h4>
<p><b>Segmentierung</b> zerlegt Daten, damit sich viele Verbindungen das Medium teilen (<b>Multiplexing</b>) und nur verlorene Teile neu gesendet werden. <b>Sequenznummern</b> stellen die Reihenfolge wieder her.</p>
<p>Die <b>PDU</b> heißt je Schicht anders: <b>Daten → Segment (TCP) bzw. Datagramm (UDP) → Paket → Rahmen → Bits</b>. Beim Senden kommt je Schicht ein Header dazu (Kapselung), beim Empfangen wird er entfernt (Entkapselung).</p>
<h4>3.7 Datenzugriff</h4>
<ul><li><b>IP-Adresse</b> (Schicht 3): vom ursprünglichen Absender bis zum Ziel. Zwei Teile: <b>Netzanteil</b> und <b>Hostanteil</b>.</li>
<li><b>MAC-Adresse</b> (Schicht 2): nur von Station zu Station im selben Netz, z. B. <code>00-1A-2B-3C-4D-5E</code>.</li>
<li><b>Gleiches Netz:</b> Ziel-MAC ist die MAC des Zielgeräts.</li>
<li><b>Anderes Netz:</b> Ziel-MAC ist die MAC des <b>Standardgateways</b>. Jeder Router baut einen neuen Rahmen. Die IP-Adressen bleiben gleich (ohne NAT).</li></ul>` });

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
FACH.evp.sub = FACH.evp.sub.replace('CCNA 1', 'CCNA 1 und 3');
