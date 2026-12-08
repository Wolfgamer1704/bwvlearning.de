'use strict';
/* CCNA Modul 1 · Ergänzungen zu Kann-Liste 2.01, mit dem Cisco-Kurs abgeglichen. Eigene Formulierungen.
   Wird nach evp.js und vor ccna3.js geladen. */

// Aus [Frage, richtige Kategorie, Begründung] werden Quizfragen mit zufällig gezogenen falschen Antworten.
const cPool = (t, lbl, cats, rows) => rows.map(([q, ok, w]) =>
  Object.assign(gq(t, lbl, (r) => ({ q, ok, wrong: r.shuffle(cats.filter((c) => c !== ok)), w })), { neu: 1 }));

const C1 = 'Netzwerke';

D.lern.evp.filter((x) => x.id === 'ccna1')[0].html += `<!--ccna1-neu-->
<h4>Ergänzung: Symbole in Netzwerkdiagrammen</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Gruppe</th><th>Was du erkennen solltest</th></tr></thead><tbody>
<tr><td>Endgeräte</td><td>Desktop-PC, Laptop, Drucker, IP-Telefon, Tablet, Videokonferenz-Endpunkt</td></tr>
<tr><td>Zwischengeräte</td><td>WLAN-Router, LAN-Switch, Router, Multilayer-Switch, Firewall</td></tr>
<tr><td>Medien</td><td>Funkwellen = drahtlos · gerade Linie = LAN-Kabel · Blitz-Linie = WAN-Verbindung</td></tr>
</tbody></table></div>
<p class="muted">Wie die Symbole genau aussehen, siehst du im Cisco-Kurs unter 1.3.1.</p>
<h4>Ergänzung: Cloud-Arten</h4>
<div class="scroll"><table class="tbl"><thead><tr><th>Art</th><th>Für wen?</th></tr></thead><tbody>
<tr><td>Public Cloud</td><td>für die Allgemeinheit, kostenlos oder nach Nutzung bezahlt</td></tr>
<tr><td>Private Cloud</td><td>für genau eine Organisation, selbst oder von einem Dienstleister betrieben</td></tr>
<tr><td>Hybrid Cloud</td><td>Kombination aus zwei oder mehr Clouds, z. B. privat und öffentlich</td></tr>
<tr><td>Community Cloud</td><td>für mehrere Organisationen mit gleichen Anforderungen, z. B. im Gesundheitswesen</td></tr>
</tbody></table></div>
<p>Möglich wird Cloud Computing durch <b>Rechenzentren</b>. Anbieter speichern Daten oft an mehreren Standorten.</p>`;

D.cards.evp = D.cards.evp.concat([
  ['Woran erkennst du im Diagramm LAN-, WAN- und Funkverbindungen?', 'LAN: gerade Linie, WAN: Blitz-Linie, drahtlos: Funkwellen.'],
  ['Was macht eine Community Cloud aus?', 'Mehrere Organisationen mit gleichen Anforderungen nutzen sie gemeinsam und exklusiv.'],
  ['Wofür steht QoS und was zählt dabei: Art oder Inhalt der Daten?', 'Quality of Service. Es zählt die Art des Verkehrs (z. B. Sprache), nicht der Inhalt.'],
  ['Was ist Netzwerküberlastung?', 'Es wird mehr Bandbreite verlangt, als verfügbar ist. Geräte halten Pakete dann kurz zwischen.'],
  ['Was ist ein WISP?', 'Internetanbieter, der Kunden per Funk anbindet, typisch auf dem Land.']
].map(([q, a]) => ({ t: C1, q, a, neu: 1 })));

const GER = ['Endgerät', 'Zwischengerät', 'Netzwerkmedium'];
const NETZ = ['LAN', 'WAN', 'Intranet', 'Extranet', 'Internet'];
const MERK = ['Fehlertoleranz', 'Skalierbarkeit', 'Quality of Service (QoS)', 'Sicherheit'];
const CIA = ['Vertraulichkeit', 'Integrität', 'Verfügbarkeit'];
const TREND = ['BYOD', 'Online-Zusammenarbeit', 'Videokommunikation', 'Cloud Computing', 'Smart Home', 'Powerline', 'Drahtloses Breitband'];
const CLOUD = ['Public Cloud', 'Private Cloud', 'Hybrid Cloud', 'Community Cloud'];
const GEFAHR = ['Virus, Wurm oder Trojaner', 'Spyware oder Adware', 'Zero-Day-Angriff', 'Denial of Service (DoS)', 'Datendiebstahl durch Abfangen', 'Identitätsdiebstahl'];
const SCHUTZ = ['Antivirus-Software', 'Firewall', 'Zugriffssteuerungsliste (ACL)', 'Intrusion Prevention System (IPS)', 'Virtual Private Network (VPN)'];
const TOPO = ['Physisches Topologiediagramm', 'Logisches Topologiediagramm'];

D.mc.evp = D.mc.evp.concat(
  cPool(C1, 'Gerät einordnen', GER, [
    ['Was ist ein <b>IP-Telefon</b>?', 'Endgerät', 'Es ist Quelle oder Ziel von Nachrichten.'],
    ['Was ist ein <b>Multilayer-Switch</b>?', 'Zwischengerät', 'Er verbindet Geräte und leitet Daten weiter.'],
    ['Was ist ein <b>Netzwerkdrucker</b>?', 'Endgerät', 'Er empfängt Druckaufträge als Ziel.'],
    ['Was ist eine <b>Firewall-Appliance</b>?', 'Zwischengerät', 'Sie erlaubt oder blockiert durchlaufenden Verkehr.'],
    ['Was ist ein <b>Glasfaserkabel</b>?', 'Netzwerkmedium', 'Es ist der Übertragungsweg.'],
    ['Was ist ein <b>WLAN-Router</b>?', 'Zwischengerät', 'Er verbindet Endgeräte mit dem Netz.']]),
  cPool(C1, 'Topologiediagramm', TOPO, [
    ['Du suchst, in welchem Rack und Raum ein Switch steht. Welches Diagramm hilft?', TOPO[0], 'Standorte und Verkabelung sind physisch.'],
    ['Du suchst, an welchem Port ein Server hängt und welches Netz er nutzt. Welches Diagramm hilft?', TOPO[1], 'Ports und Adressen sind logisch.'],
    ['Ein Plan zeigt Kabelwege durch drei Büroräume. Was ist das?', TOPO[0], 'Verlegung der Kabel = physisch.'],
    ['Ein Plan zeigt die Netze 192.168.10.0 und 192.168.11.0 mit ihren Geräten. Was ist das?', TOPO[1], 'Adressierungsschema = logisch.']]),
  cPool(C1, 'Netzart', NETZ, [
    ['Alle Rechner eines Schulgebäudes sind schnell vernetzt und werden von der Schule verwaltet.', 'LAN', 'Kleiner Bereich, eine Verwaltung.'],
    ['Zwei Firmenstandorte in verschiedenen Ländern werden über Leitungen eines Anbieters verbunden.', 'WAN', 'Große Entfernung, Dienstanbieter.'],
    ['Ein Urlaubsantrags-Portal, das nur die eigenen Beschäftigten erreichen.', 'Intranet', 'Nur für Mitglieder der Organisation.'],
    ['Ein Händler lässt seine Zulieferer geschützt in den Lagerbestand schauen.', 'Extranet', 'Zugang für externe Partner.'],
    ['Weltweiter Verbund privater und öffentlicher Netze, der niemandem gehört.', 'Internet', '„Netz der Netze“.']]),
  cPool(C1, 'Merkmal zuverlässiger Netze', MERK, [
    ['Ein Router fällt aus, die Pakete nehmen sofort einen anderen Weg.', 'Fehlertoleranz', 'Redundante Wege.'],
    ['Eine neue Filiale wird angeschlossen, die bisherigen Nutzer merken keine Verschlechterung.', 'Skalierbarkeit', 'Wachsen ohne Leistungsverlust.'],
    ['Bei voller Leitung wird das Telefonat bevorzugt, die Webseite wartet.', 'Quality of Service (QoS)', 'Zeitkritischer Verkehr hat Vorrang.'],
    ['Der Serverraum ist abgeschlossen und die Verwaltungsoberfläche der Router passwortgeschützt.', 'Sicherheit', 'Schutz der Infrastruktur.']]),
  cPool(C1, 'Sicherheitsziel', CIA, [
    ['Ein Praktikant kann Gehaltsdaten lesen, obwohl er nicht berechtigt ist.', 'Vertraulichkeit', 'Nur Berechtigte dürfen lesen.'],
    ['Der Betrag einer Überweisung wird unterwegs verändert.', 'Integrität', 'Daten müssen unverändert ankommen.'],
    ['Der Mailserver ist einen Vormittag lang nicht erreichbar.', 'Verfügbarkeit', 'Berechtigte brauchen zuverlässigen Zugriff.']]),
  cPool(C1, 'Netzwerktrend', TREND, [
    ['Eine Auszubildende arbeitet mit ihrem eigenen Tablet im Firmen-WLAN.', 'BYOD', 'Eigenes Gerät im Netz der Organisation.'],
    ['Ein Team bearbeitet gleichzeitig dieselbe Projektseite und tauscht dort Nachrichten aus.', 'Online-Zusammenarbeit', 'Gemeinsam an einer Aufgabe arbeiten.'],
    ['Ein Betrieb mietet Speicher und Server in einem Rechenzentrum, statt selbst eines zu bauen.', 'Cloud Computing', 'Dienste bei Bedarf aus dem Rechenzentrum.'],
    ['Die Heizung richtet sich selbst nach dem Terminkalender der Bewohner.', 'Smart Home', 'Vernetzte Haustechnik.'],
    ['Ein Adapter in der Steckdose bringt das Netz ohne neues Datenkabel ins Dachgeschoss.', 'Powerline', 'Daten über die Stromleitung.'],
    ['Ein Hof ohne DSL und Kabel bekommt Internet über eine Antenne auf dem Dach.', 'Drahtloses Breitband', 'WISP oder Mobilfunktechnik.']]),
  cPool(C1, 'Cloud-Art', CLOUD, [
    ['Ein Fotospeicher, den jeder buchen kann.', 'Public Cloud', 'Für die Allgemeinheit.'],
    ['Eine Behörde betreibt eine Cloud ausschließlich für sich.', 'Private Cloud', 'Genau eine Organisation.'],
    ['Kundendaten bleiben in der eigenen Cloud, der Webshop läuft bei einem öffentlichen Anbieter, beides ist verbunden.', 'Hybrid Cloud', 'Kombination mehrerer Clouds.'],
    ['Mehrere Kliniken nutzen gemeinsam eine Cloud, die ihre Datenschutzvorgaben erfüllt.', 'Community Cloud', 'Organisationen mit gleichen Anforderungen.']]),
  cPool(C1, 'Bedrohung', GEFAHR, [
    ['Ein scheinbar nützliches Programm installiert heimlich Schadcode.', 'Virus, Wurm oder Trojaner', 'Schadsoftware auf dem Gerät.'],
    ['Eine Software protokolliert unbemerkt das Surfverhalten.', 'Spyware oder Adware', 'Sammelt heimlich Informationen.'],
    ['Eine Lücke wird angegriffen, sobald sie bekannt ist und bevor es ein Update gibt.', 'Zero-Day-Angriff', 'Noch kein Schutz vorhanden.'],
    ['Ein Webserver wird mit Anfragen überflutet, bis er nicht mehr antwortet.', 'Denial of Service (DoS)', 'Dienst wird lahmgelegt.'],
    ['Jemand schneidet im Netz vertrauliche Übertragungen mit.', 'Datendiebstahl durch Abfangen', 'Private Informationen werden abgegriffen.'],
    ['Mit erbeuteten Zugangsdaten meldet sich jemand als eine andere Person an.', 'Identitätsdiebstahl', 'Fremde Anmeldedaten werden missbraucht.']]),
  cPool(C1, 'Schutzmaßnahme', SCHUTZ, [
    ['Schadprogramme auf dem Laptop sollen erkannt werden.', 'Antivirus-Software', 'Schutz des Endgeräts.'],
    ['Unerlaubte Zugriffe von außen ins Netz sollen geblockt werden.', 'Firewall', 'Filtert Verkehr an der Netzgrenze.'],
    ['Ein Router soll Verkehr nach IP-Adresse und Anwendung filtern.', 'Zugriffssteuerungsliste (ACL)', 'Regelliste für Weiterleitung.'],
    ['Sich schnell ausbreitende Angriffe wie Zero-Day sollen erkannt und gestoppt werden.', 'Intrusion Prevention System (IPS)', 'Erkennt und verhindert Angriffe.'],
    ['Eine Kollegin soll aus dem Homeoffice sicher ins Firmennetz.', 'Virtual Private Network (VPN)', 'Gesicherter Fernzugang.']])
);
