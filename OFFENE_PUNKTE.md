# Offene Punkte

Alles, was noch entschieden, entworfen oder gebaut werden muss. Entschiedenes steht in
`KONZEPT.md`, was gebaut wurde, in `ENTWICKLUNG.md`.

**Es gibt keine Phasen und keinen Stichtag mehr** (seit dem 11.10.2026). Was als Nächstes
drankommt, sagt die **Bauordnung** unter der Tabelle: welcher Punkt auf welchem aufbaut.
Die Spalte **„Baut auf"** nennt genau das — die Punkte, die stehen müssen, bevor dieser
sinnvoll gebaut werden kann. Ein Strich heißt: Er steht für sich und kann jederzeit dran.

**Erledigtes steht in `ERLEDIGTE_PUNKTE.md`** — mit seinem vollen Abschnitt, denn Code und
Text verweisen weiter auf „Punkt 63" und Co., und die Messungen darin sind der Grund für
vieles, was heute im Code steht. Die Nummern bleiben, wo sie sind. Hier stehen nur die
offenen: **in der Tabelle nach Nummer, darunter nach den Strängen der Bauordnung** (seit dem
10.12.2026; vorher in der Reihenfolge, in der sie dazukamen).

| #   | Punkt                                                                                                      | Baut auf                        | Art         |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------------------------- | ----------- |
| 5   | Krankheiten: Ursachen, Verlauf, Heilung                                                                    | —                               | Entwurf     |
| 6   | Kämpfe und Verletzungen                                                                                    | —                               | Entwurf     |
| 7   | NPC-Gewichte für Mut, Ehrgeiz und Verträglichkeit                                                          | 6, 32                           | Entwurf     |
| 12  | Weitere öffentliche Gebäude, ihr Ausbau und ihre Wirkung                                                   | laufend                         | Entwurf     |
| 15  | Weltinhalte: Berufe, Waren und Rezepte                                                                     | laufend                         | Entwurf     |
| 16  | Balancing im engeren Sinn                                                                                  | laufend                         | laufend     |
| 20  | Verschleiß von Gegenständen — **entschieden: am Gebrauch, Ausrüstung einzeln**                             | 77                              | entschieden |
| 23  | Räuber als Beruf: Bande, Überfälle, Einbrüche — **Überfälle brauchen einen Täter**                         | 6, 44, 47                       | Entwurf     |
| 24  | NPC-Eltern und die Schule: wer sein Kind hinschickt                                                        | 45                              | Entwurf     |
| 30  | Was NPCs noch nicht tun — **bis auf die Schule (24) alles gebaut**                                         | laufend                         | Entwurf     |
| 31  | Die Karte als Sechseckraster — **Karte 0.12.0, Tragfähigkeit 0.13.0, neues Umland 0.14.0**; offen: Gründen | —                               | teilweise   |
| 32  | Die Ämter — **Zuschnitt entschieden**: eine Wahl, vier Ernennungen, Schöffen                               | —                               | entschieden |
| 33  | Lohn: Aushang und Verhandlung — Entlassen gebaut mit 5.31, Frist und Abfindung offen                       | 90                              | Entwurf     |
| 34  | Wer einen Handwerksbetrieb führen darf — **entschieden: Stufe 5, Stillstand beim Tod**                     | —                               | entschieden |
| 35  | Der Bauherr als Beruf: bauen lassen statt selbst bauen                                                     | 118                             | Entwurf     |
| 38  | Adoption: was sie kostet, wer zustimmt, wer abgegeben werden darf                                          | —                               | Entwurf     |
| 39  | Religion, Kirche und Feste: Christen und Juden, Kirche als Stiftung, Zuschlag, Wechsel                     | — (Stadtreligion: 49, 119)      | Entwurf     |
| 41  | Reisen: was Anwesenheit verlangt, was eine Reise kostet, wer noch reist                                    | 31, 119                         | Entwurf     |
| 43  | Geldverleih: Zins, Zahlungsunfähigkeit, Schulden im Erbfall                                                | 44, 118                         | Entwurf     |
| 44  | Der Schuldturm: Haft als Zustand, Dauer, Auslösung, wer richtet                                            | 32                              | Entwurf     |
| 45  | Die Lehre im eigenen Betrieb — **entschieden: ab zwölf, halbes Lerntempo**                                 | —                               | entschieden |
| 46  | Zünfte: Mitgliedschaft, Meisterwürde, Preise, Zutritt, Kasse                                               | 34, 45                          | Entwurf     |
| 47  | Ansehen und Ruf: woraus er entsteht, was er bewirkt, wie er abklingt                                       | —                               | Entwurf     |
| 49  | Bürgerrecht und Stand: Bürgergeld und Eid, Wohnsitzwechsel, Verlust                                        | 41, 119                         | Entwurf     |
| 50  | Zoll, Bannrechte, Bauordnung und das Bürgerrecht für Auswärtige als Gesetzesarten                          | 49, 120                         | Entwurf     |
| 51  | Mitgift, Testament und Stiftung                                                                            | 38, 77                          | Entwurf     |
| 61  | Wer ledig ist, baut nie etwas — Werben blockiert die Entfaltungsstufe                                      | —                               | Entwurf     |
| 64  | Jedes Gebäude und jede Pachtfläche braucht eine eigene Seite                                               | —                               | Entwurf     |
| 67  | Die NPC-Schleife ist zu teuer geworden — **halbiert mit 5.105, zurückgestellt**                            | —                               | Befund      |
| 70  | Niemand lernt ein Handwerk, das es nicht gibt — **Mahlen eigenständig seit 5.96**                          | 115                             | teilweise   |
| 73  | NPCs kaufen nur nach dem Preis, nicht nach dem Menschen                                                    | 90                              | Entwurf     |
| 75  | Die Testläufe dauern zu lange — **Alltag 17 s, volle Suite gut zwei Minuten**                              | 67                              | teilweise   |
| 77  | Was das Inventar noch nicht kann: Gewicht, Einzelstücke, Vererben                                          | —                               | Entwurf     |
| 85  | Der Kornspeicher backt aus dem Nichts — **live noch da (0.5.105), Abriss in Etappe B**                     | live: Mühle, Bäckerei           | teilweise   |
| 89  | Ein Betrieb je Handwerk, für immer — **für Nahrung behoben mit 5.95**                                      | 34                              | teilweise   |
| 90  | Die NPC-Entscheidung hat kein Gedächtnis — **zuerst das Verkaufsgedächtnis**                               | —                               | entschieden |
| 91  | Der Takt ist nicht atomar — **NPC-Ausnahmen behoben (5.73)**; Tick-Vermerk offen                           | —                               | teilweise   |
| 92  | Der Verwalter arbeitet ohne Ende — **Lohngrenze gebaut mit 0.6.2**, Monokultur offen                       | —                               | teilweise   |
| 98  | Renoviert wird fast nie — **Sparziel gebaut mit 0.11.4**; Ersetzbarkeit nach Brand offen                   | —                               | teilweise   |
| 114 | Der Zuzug fragt nach Gebäuden, nicht nach Bedarf                                                           | 115                             | Befund      |
| 115 | Wer nichts absetzt, sattelt nicht um — **5.98 und 5.99 gebaut, Schritt 4 offen**                           | 117                             | teilweise   |
| 117 | Wer Grund hat, soll ihn nutzen — oder dafür zahlen                                                         | —                               | Entwurf     |
| 118 | Verträge zwischen Charakteren — eine Form für Auftrag, Kredit und Lehrvertrag                              | —                               | Entwurf     |
| 119 | Die zweite Stadt — alles Regionsblinde wird regionsfähig                                                   | 31                              | Entwurf     |
| 120 | Fernhandel — Lieferungen mit Ankunft, Preisunterschiede zwischen Städten                                   | 41, 119                         | Entwurf     |
| 121 | Weniger Geburten bei Saat 86 seit 0.5.111 — Zufall oder Mechanismus?                                       | —                               | Befund      |
| 122 | Die Hungersnot von Grünau — **behoben mit 0.11.0**: 0 statt 18 Hungertote; offen: das Zehnt-Pendel         | —                               | Befund      |
| 124 | Bauland entsteht zu langsam — **Mitarbeit gebaut mit 0.9.1**; die Kasse trägt es knapp                     | —                               | teilweise   |
| 125 | Familien ziehen zu — **gebaut mit 0.9.0**; jetzt fehlen ledige Männer                                      | —                               | teilweise   |
| 126 | Zufriedenheit am Charakter — Grundlage für Amt, Wahl, Kündigen und Wegzug                                  | 122                             | Entwurf     |
| 127 | Wegziehen: wer lange unzufrieden ist, verlässt die Stadt — Haus, Grund und Familie                         | 126                             | Entwurf     |
| 129 | Wo lebt es sich besser? NPCs vergleichen Städte (Steuern, Schulen, Arbeit, Sicherheit); Händler            | 41, 126, 127                    | Entwurf     |
| 130 | Kindersterblichkeit und der Tod im Kindbett — heute stirbt vor 40 niemand                                  | —                               | Entwurf     |
| 131 | Missernten und Teuerung — der Acker trägt jedes Jahr gleich                                                | —                               | Entwurf     |
| 132 | Das Land ist nur ein Rohstofflager — Dörfer, Bauern, Grundherrschaft, Stadtluft                            | 31, 119                         | Entwurf     |
| 133 | Der Stadtherr: Privilegien, Abgaben nach oben, der Rat und die Zünfte                                      | 32, 46, 50                      | Entwurf     |
| 134 | Gesinde: Lehrlinge, Knechte und Mägde wohnen beim Meister                                                  | 45, 33                          | Entwurf     |
| 135 | Die Meisterwitwe führt den Betrieb weiter                                                                  | 34, 45                          | Entwurf     |
| 136 | Fehde, Krieg und die Stadtmauer                                                                            | 6 (Krieg zwischen Städten: 119) | Entwurf     |
| 137 | Märkte und Messen: Wochenmarkt, Jahrmarkt, Stapelrecht                                                     | 39, 120                         | Entwurf     |

## Die Bauordnung

Stand 11.10.2026, aufgeräumt am 10.12.2026. Keine Phasen, sondern **Stränge**: Innerhalb eines Strangs baut jeder Schritt auf
dem davor auf, zwischen den Strängen gibt es kaum Abhängigkeiten. Welcher Strang drankommt,
ist eine Frage der Lust und nicht der Reihenfolge.

**Jederzeit, für sich** — klein, keine Voraussetzung, gut für einen Abend:
121 (Geburten bei Saat 86), 92 (Rest: immer dasselbe Handwerk), 91 (Tick-Vermerk), 61 (Ledige
bauen nie), 64 (Seiten je Gebäude). Erledigt am 07.11.2026: 87, 88, 94, 105; am 08.11.2026:
101; am 10.12.2026: 128. Die Armenspeisung (122, mit 0.11.0) und das Sparziel für Reparaturen
(98, mit 0.11.4) sind gebaut; was von beiden bleibt, steht unter den Befunden.

**Handwerk:** **34 + 45** (Meisterpflicht und Lehre, ein Schritt) → 46 (Zünfte) — und
89 (ein Betrieb je Handwerk) hängt an 34. Daneben 24 (Schule), weil Lehre und Schule sich
die Aktionspunkte eines Kindes teilen.

**Das Gedächtnis der NPCs:** **90** (zuerst der Absatz) → 73 (kaufen nach dem Menschen) und
33 (Lohn verhandeln). Der Strang, der die Wirtschaft am meisten verändert.

**Umsatteln und Zuzug:** **117** (Grund nutzen oder zahlen) → 115 Schritt 4 → 114 (Zuzug nach
Bedarf) und 70 (Handwerke lernen, die es noch nicht gibt).

**Zufriedenheit:** **126** (Zufriedenheit am Charakter) → 127 (Wegziehen). 126 ist zugleich die
Grundlage für Amt, Wahl und Kündigen — und die Gegenbewegung zum Zuzug, die bisher fehlt.

**Recht und Schuld:** **32** (Ämter, Gericht zuerst) → 44 (Schuldturm) — und unabhängig davon
**118** (Verträge). Beide zusammen tragen 43 (Geldverleih); 118 allein trägt 35 (Bauherr).
**47** (Ruf) und 6 (Kampf) stehen für sich; mit 44 zusammen ergeben sie 23 (Räuber). 7
(Mut und Ehrgeiz für NPCs) kommt nach 6 und 32.

**Besitz und Familie:** **77** (Einzelstücke im Inventar) → 20 (Verschleiß). 38 (Ehe für alle,
Adoption) → 51 (Mitgift, Testament), das auch 77 fürs Vererben braucht.

**Die größere Welt:** **31** (Sechseckkarte) → 119 (zweite Stadt) → 41 (Reisen) → 120
(Fernhandel) und 49 (Bürgerrecht) → 50 (Zoll, Bannrechte, Bauordnung). Der teuerste
Strang: 119 berührt jede Abfrage, die heute eine Region annimmt — vorher zählen, wie viele
das sind.

**Was für sich steht, aber groß ist:** 5 (Krankheiten, mit Brunnen und Bader), 39 (Religion,
Kirche, Feste; nur die Stadtreligion braucht 49 und 119).

**Näher am Mittelalter** (seit dem 18.12.2026): **130** (Kindersterblichkeit) und **131**
(Missernten) sind Zahlen an Systemen, die stehen, und bringen am meisten Realismus pro
Aufwand. Beide schärfen genau das, was das Spiel trägt: die Erbfolge und den Hunger. 135
(Meisterwitwe) hängt am Handwerksstrang, 134 (Gesinde) an Lehre und Lohn. Der große Umbau
ist **132** (Dörfer und Grundherrschaft) mit 133 (Stadtherr) und 137 (Märkte) im Gefolge.
Er gehört hinter 119, weil Dörfer Siedlungen sind. 136 (Fehde und Krieg) kommt nach dem Kampf
(6).

**Laufend und nie fertig:** 15 (Weltinhalte), 16 (Balancing), 30 (was NPCs noch nicht tun —
Bedingung jedes Schritts, kein eigener), 12 (öffentliche Gebäude wachsen mit), 67 und 75
(Tempo), 85 (wartet auf die Live-Welt).

**Was am meisten freischaltet:** 118 (Verträge) trägt drei Punkte, 32 und 47 je zwei, 90 zwei,
31 die ganze größere Welt. Wer einen Strang öffnen will, fängt dort an.

## Klein und für sich

Keine Voraussetzung, kein Strang — gut für einen Abend, wenn auch selten so klein, wie
es klingt (Stand 10.12.2026: 91 und 61 brauchen erst eine Entscheidung).

### 91. Der Takt ist nicht atomar — erste Hälfte behoben (5.73)

**Befund vom 23.08.2026.** `schlagen()` stellt zuerst die Weltuhr (`advanceWorld` schreibt
`currentTick` und `lastTickAt`), und **danach** handelt die Stadt. Alles Weitere ergibt sich
aus `lastTickAt` — also kommt eine angefangene Stunde nie wieder.

**Zwei Wege, auf denen eine Stunde halb stattfindet:**

- **Der Prozess endet mitten in `actForNpcs`** (Absturz, Deploy zur vollen Stunde). Die
  vordere Hälfte der Einwohner hat gehandelt, die hintere nicht. Wegen Punkt 88 trifft es
  reproduzierbar dieselben Leute.
- **Ein einzelner NPC wirft.** `ausfuehren` hatte keinen eigenen Schutz; die Ausnahme lief
  bis in das `try` von `schlagen()`. Der Rest der Schleife fiel aus — und mit ihm
  **alles, was danach steht**: Zuzug, Wahl, Amtshandlungen, Versteigerungen, Grundsteuer,
  Sold, Unglück und das Sterben. Ein kaputter Datensatz legte also nicht einen Einwohner
  still, sondern die ganze Stunde, und im Log stand eine Zeile.

**Der zweite ist behoben (5.73).** `actForNpcs` fängt je Einwohner: Der Fehlschlag wird
unter `UNKNOWN/EXCEPTION` gebucht — dort, wo der Ticker ohnehin warnt — und mit der Kennung
des Betroffenen protokolliert. Ein stillschweigend gefangener Fehler wäre schlimmer als der
Absturz, weil ihn niemand fände.

**Nicht als `IDLE` gebucht**, und das ist die Überlegung dahinter: Das läge nahe, verletzte
aber die Zusicherung, dass zu jedem Müßiggang ein Grund gehört — und die Gründe in
`IDLE_REASONS` sind Entscheidungen über ein Leben, kein Unfall im Code. Wer abstürzt, hat
nichts gewählt und steht deshalb in keiner Handlungszählung.

**Wie das geprüft wird, ist der interessante Teil.** Ein kaputter Charakter lässt sich
nicht herstellen: `RegionId` darf nicht `null` sein, und ein Verweis ins Leere bricht am
Fremdschlüssel — die Datenbank ist strenger als der Code. Gemockt wird in diesem Projekt
nirgends. Also nimmt `actForNpcs` den Schritt als Parameter, wie `reapTheDead` den Würfel,
und der Test lässt genau einen Einwohner werfen. Belegt ist beides: Mit der Naht, aber ohne
den `catch` fliegt die Ausnahme aus `actForNpcs` heraus und reißt den Lauf mit; mit ihm
handeln alle übrigen weiter.

**Offen bleibt die erste Hälfte:** ein Vermerk, bis wohin ein Tick abgearbeitet ist. Das
ist die Voraussetzung dafür, den Takt später aus einem Cron gegen einen geschützten
Endpunkt zu rufen — was in `ticker.ts` ohnehin als der robustere Weg vermerkt ist.

### 92. Der Verwalter arbeitet ohne Ende

**Befund vom 23.08.2026.** `decideCaretakerAction` lässt für abwesende Spieler nur die
erhaltenden Handlungen zu und schickt alles andere zur Arbeit:

```ts
if (state.workAvailable && state.actionPoints > 0) return 'WORK';
```

Die Begründung ist gut (Zeit, die am Deckel verfällt, ist ohnehin verloren). Zwei Folgen
sind es nicht:

- **Wer wegbleibt, kommt reicher zurück.** Ein Anwesender gibt Punkte für Werben, Bauen,
  Herstellen und Ausbauen aus; der Verwalter darf nichts davon und verdingt sich stattdessen
  jede Stunde. Abwesenheit ist damit die ertragreichste Spielweise — das Gegenteil dessen,
  was 5.5 wollte.
- **Er übt immer dasselbe.** Die Lohnarbeit ist seit 5.26 `REPAIR_FOR_HIRE`, und die übt
  `CONSTRUCTION` — jede Schicht, ein Leben lang. Punkt 70 beschreibt dieselbe Monokultur
  noch mit `SMITHING`; das stammt aus der Zeit der städtischen Schmiede und ist dort seit
  dem 10.12.2026 richtiggestellt: Der Befund gilt weiter, nur heißt das Handwerk inzwischen anders.

**Zu entscheiden ist, wie viel ein Verwalter verdienen darf.** Denkbar: gar keine
Lohnarbeit über das hinaus, was Essen und Instandhaltung kosten; oder ein Anteil der
Punkte, der ungenutzt verfällt. „Erhalten ja, entscheiden nein" ist der richtige Satz — er
sollte nur auch für den Geldbeutel gelten.

**Entschieden am 11.10.2026:** Ein Verwalter arbeitet für Lohn nur so weit, wie Essen und
Instandhaltung es verlangen — dann ruht er. „Erhalten ja, entscheiden nein" gilt auch für den
Geldbeutel: Wer zurückkommt, findet sein Haus und seinen Hunger versorgt, aber keinen Schatz.
**Umgesetzt mit 0.6.2** in `decideCaretakerAction`: Lohnarbeit nur, solange das Geld unter
`caretakerNeed` liegt — Rücklage plus, wenn das Haus verfällt und Material fehlt, dessen
Preis (das Herrichten selbst kostet seit 5.78 keine Münze). Auch die Arbeit, die die
Hierarchie selbst vorschlägt, fällt darunter: Sparen auf ein Grundstück oder ein Haus ist
ein Vorhaben, und das fasst der Spieler. Fällt der Tagelohn weg, fragt der Verwalter die
Hierarchie ein zweites Mal ohne ihn — so kommt er zum Renovieren, das sonst hinter dem
Sparen stand. Ungemessen: wie oft Verwalter in der laufenden Welt überhaupt greifen.

**Erweitert mit 0.7.1:** Der Verwalter verkauft, was im Betrieb liegt, zum Katalogpreis. Er
stellt nichts her und bedient keinen Marktstand. Anlass war Grünau am 07.11.2026: Die einzige
Zimmerei gehörte `testt`, der seit Tick 5650 fort war, und ihre 56 Bretter kamen nie an den
Markt. Damit stand auch die Instandsetzung still (Punkt 98). Erledigt ist die Frage damit
nicht: Was der Verwalter verkauft, wird nicht nachproduziert. Ist das Lager leer, fehlt die
Zimmerei wieder, solange der Spieler fort bleibt.

**Offen bleibt die zweite Hälfte** (immer dasselbe Handwerk).

### 61. Wer ledig ist, baut nie etwas

Bei der Arbeit an 55 aufgefallen und bewusst stehen gelassen: In der Bedürfnishierarchie
steht **Zugehörigkeit vor Entfaltung**. Ein Lediger, für den es jemanden zu umwerben gibt,
wirbt deshalb in jeder Runde, in der er Aktionspunkte hat — und kommt nie zu der Stufe, auf
der Grundstücke gekauft und Werkstätten gebaut werden.

Solange jeder irgendwann heiratet, ist das folgenlos. Sobald Partner knapp sind — mehr
Männer als Frauen, eine Stadt mit wenigen Erwachsenen —, wirbt ein Teil der Bevölkerung
lebenslang und tut sonst nichts.

Die Rangfolge selbst ist richtig und soll bleiben. Was fehlt, ist eine Grenze: **Werben,
solange es Aussicht hat.** Denkbar ist, nach einigen erfolglosen Versuchen bei derselben
Person weiterzuziehen oder das Werben zu beenden, wenn die Zuneigung schon hoch genug wäre
und es nur an der Gegenseite hängt. Zu klären, wenn die Zuneigung mehr Zustände kennt als
heute.

### 64. Jedes Gebäude und jede Pachtfläche braucht eine eigene Seite

Zurzeit ist ein Gebäude eine Zeile in einer Liste, und eine gepachtete Fläche steht als
„deine Pacht" im Umland. Was daran hängt — Zustand, Angestellte, Lohn, Bestand, Erträge,
wer es errichtet hat und wann — ist entweder gar nicht zu sehen oder über mehrere Seiten
verteilt.

**Ein Gebäude ist ein Ding mit Geschichte, keine Zeile.** Es soll eine eigene Übersicht
bekommen, erreichbar aus jeder Liste, in der es vorkommt — private Bauten, öffentliche
Bauten und die genutzten Abbauflächen gleichermaßen. Für öffentliche Bauten schließt das
an Punkt 12 an, für die Flächen an den Pachtvertrag.

Offen ist der Zuschnitt: Was steht auf so einer Seite, was davon sieht nur der Besitzer,
und was ist für jeden Einwohner sichtbar. Die Chronik ist der Maßstab — sie zeigt, dass
öffentlich Sichtbares dem Spiel guttut.

### 121. Weniger Geburten bei Saat 86 — Zufall oder Mechanismus?

**Befund vom 11.10.2026**, beim Messlauf zu 0.5.111 (Punkt 116, siehe `ERLEDIGTE_PUNKTE.md`).
Dieselbe Stadt, je 2000 Ticks:

| Saat 86         | vorher | nur Vorrat 3 | Vorrat 3 + Signal |
| --------------- | -----: | -----------: | ----------------: |
| Lebende am Ende |     58 |           49 |                45 |
| Geburten        |     36 |           26 |                25 |
| Häuser          |     74 |           78 |                61 |

Bei Saat 7 leben nachher sieben **mehr** (46 → 53, Geburten 29 → 28), bei Saat 42 gleich
viele (43, Geburten 21 → 21). Eine von drei Städten also, und eine kleine Änderung verschiebt
jeden späteren Verlauf — **Zufall ist möglich.** Was dagegen spricht: Der Rückgang tritt bei
86 in **beiden** Varianten auf, mit fast derselben Zahl, obwohl die eine 78 Häuser hat und
die andere 61. Am Wohnraum allein liegt es demnach eher nicht.

**Der Verdacht, ausdrücklich ungeprüft:** Mit dem kleineren Vorrat liegt weniger Mehl auf
Lager und mehr Brot am Markt; wer Kinder will, braucht nach `npc.logic` Rücklage und Dach.
Ob sich an der Rücklage junger Paare etwas verschoben hat — weil weniger Lohn in der Kette
fließt, seit weniger Mühlen gebaut werden —, ist eine Vermutung und keine Messung.

**Nachtrag vom 08.11.2026 — erst neu messen, dann deuten.** Zwei Läufe mit derselben Saat
waren bis 0.8.4 nicht zwingend gleich: Die Ids kamen aus `randomUUID()` statt aus dem
Saat-Würfel, und jede Abfrage, die in Id-Folge liefert, brachte so echten Zufall in den
Lauf (nachgewiesen: 2 × 400 Ticks Saat 86 gingen ab Tick 250 auseinander). Seit 0.8.4
zählen die Ids im Messlauf hoch, und die Läufe sind bitgleich. Wie viel von der Tabelle
oben Zufall dieser Art war, ist offen — sie gehört mit 0.8.4 wiederholt, ehe jemand nach
einem Mechanismus sucht.

**Zu klären, bevor jemand eingreift:** Wann im Lauf gehen die Geburten auseinander? Woran
scheitern die Paare, die keine Kinder bekommen — Ehe, Dach, Platz, Geld? `MEASURE_TRACE`
auf ein Paar aus 86 und die Zahlen je 250 Ticks im Bericht reichen dafür. Und: eine vierte
und fünfte Saat, um zu sehen, ob 86 die Ausnahme ist.

## Handwerk

### 34. Wer einen Handwerksbetrieb führen darf

**Die Richtung steht** (`KONZEPT.md`, Abschnitte 3 und 4): Eine Schmiede zu betreiben
setzt voraus, dass jemand schmieden kann — der Eigentümer selbst oder ein Angestellter mit
der Qualifikation. Damit bekommen Fertigkeiten wirtschaftliches Gewicht und die Lehre
einen handfesten Wert: Wer keinen Nachfolger ausbildet, hinterlässt eine Werkstatt, die
stillsteht.

Zu entscheiden ist die **Schwelle und was bei ihrem Verlust geschieht**:

- **Welche Stufe?** Zu hoch, und ein Neuling kann nie einen eigenen Betrieb aufmachen —
  das trifft genau die Gruppe, die Punkt 14 ohnehin Sorgen macht. Zu niedrig, und die Regel
  ändert nichts.
- **Was passiert beim Tod des Meisters?** Der Betrieb steht still, bis der Erbe jemanden
  findet — das ist die gewollte Dramatik. Aber steht er still oder verfällt er? Und
  bekommt der Erbe eine Frist, oder trifft es ihn am Tag der Beerdigung?
- **Der Weg daran vorbei muss zuerst stehen.** Die Regel ohne die **Lehre im eigenen
  Betrieb** (`KONZEPT.md`, Abschnitt 10) wäre eine Falle: Ein Erbe könnte die Werkstatt
  seines Vaters nie übernehmen, wenn niemand ihn ausgebildet hat, und die Härte träfe
  genau die Häuser, die etwas aufgebaut haben. Beides gehört deshalb in denselben Schritt
  — die Voraussetzung und der Weg, sie zu erfüllen.
- **Gilt das auch für NPCs?** Sie bauen seit 4.13 selbst Werkstätten. Die Regel muss auf
  ihrer Seite dieselbe sein, sonst entsteht eine Schattenwirtschaft aus NPC-Betrieben ohne
  Meister.
- **Wie sieht man es?** Ein Betrieb, der nichts produziert, weil eine Bedingung fehlt,
  muss das sagen — sonst sucht ein Spieler den Fehler bei sich.

**Entschieden am 11.10.2026:**

- **Die Schwelle ist Stufe 5.** Ein Meister soll einer sein (75 Übungen von null). Das ist
  bewusst streng; ob ein Erbe sie mit der Lehre ab zwölf und halbem Lerntempo bis zur
  Volljährigkeit erreicht, zeigt der Messlauf zum Bau — reicht es nicht, steht der Betrieb
  eben still, bis er so weit ist oder einen Meister einstellt.
- **Beim Tod des Meisters steht der Betrieb still**, ohne Frist: keine Herstellung, bis der
  Erbe die Stufe hat oder einen Meister anstellt. Das Gebäude verfällt nur im üblichen Tempo.
- **NPCs nach derselben Regel**, und **die Betriebsseite sagt, woran es hängt.**
- **Gebaut zusammen mit der Lehre** (Punkt 45).

_Fertig, wenn:_ Eine Schmiede ohne Schmied steht still, und man sieht, warum. (aus dem alten Phasenplan)

### 45. Die Lehre im eigenen Betrieb

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 10): Das Kind arbeitet in der Werkstatt der
Eltern mit, bringt dabei weniger ein als ein Geselle und lernt im Gegenzug das Handwerk.
Es ist der Weg, der die Meisterpflicht aus Punkt 34 erträglich macht, und gehört deshalb in
denselben Schritt wie sie.

Zu entscheiden ist das Verhältnis von Ertrag und Lernen:

- **Wie viel bringt ein Lehrling ein?** Nichts wäre einfach und falsch — dann ist er reine
  Kosten, und niemand nähme ihn. Voller Ertrag wäre auch falsch, denn dann kostete die
  Ausbildung nichts und die Entscheidung wäre keine. Naheliegend: Der Ertrag hängt am
  Können wie bei jedem anderen auch, nur ist das Können eben klein — dann braucht es gar
  keine eigene Regel, sondern nur die Erlaubnis, dass Kinder mitarbeiten dürfen.
- **Wie schnell lernt er dabei?** Langsamer als in einer Lehrstunde, für die beide ihre
  Zeit hergeben, aber stetig. Sonst schlägt der bequeme Weg den guten, und die Lehrstunde
  aus 4.5a wird sinnlos.
- **Ab welchem Alter?** Zu früh, und Kinder sind Arbeitskräfte ab dem Laufenlernen; zu
  spät, und bis zur Volljährigkeit bleibt keine Zeit. Es muss ein Alter geben, ab dem es
  geht, und es sollte deutlich unter der Volljährigkeit liegen — sonst ist der Erbe am Tag
  seiner Mündigkeit immer noch nicht Meister.
- **Steht es gegen die Schule?** Ja, und das ist gewollt: Beide kosten dieselben
  Aktionspunkte des Kindes. Die Schule ist breit und kostet Geld, die Werkstatt ist eng und
  kostet Ertrag. Zu klären ist nur, ob ein Kind beides an verschiedenen Tagen tun darf
  (vermutlich ja — die Aktionspunkte sind die Schranke, mehr braucht es nicht).
- **Tun NPCs das auch?** Sie müssen, sonst stirbt das Handwerk in NPC-Häusern mit jeder
  Generation aus und die Stadt verliert ihre Betriebe. Die Regel dafür ist dieselbe wie bei
  der Schule (Punkt 24): Ein NPC-Elternteil entscheidet nach seinen Achsen — Fleiß und
  Ehrgeiz dafür, Gier dagegen, weil der Lehrling im Betrieb weniger einbringt.
- **Nur die eigenen Kinder?** Ein fremdes Kind als Lehrling wäre eine Anstellung mit
  niedrigem Lohn und hohem Lerngewinn — und damit ein Geschäft zwischen zwei Häusern, das
  dem Spiel guttäte. Es setzt allerdings voraus, dass die Eltern zustimmen, und berührt
  damit dieselbe Frage wie die Adoption (Punkt 38).

**Entschieden am 11.10.2026: der Vorschlag oben.**

- **Ertrag nach Können** wie bei jedem anderen — keine eigene Regel, nur die Erlaubnis.
- **Lernen halb so schnell** wie in einer Lehrstunde, dafür ohne Lehrgeld.
- **Ab zwölf**, dieselbe Grenze wie für jede Arbeit (Punkt 84).
- **Schule und Werkstatt teilen sich die Aktionspunkte**, auch an verschiedenen Tagen.
- **NPC-Eltern** entscheiden nach ihren Achsen: Fleiß und Ehrgeiz dafür, Gier dagegen.
- **Vorerst nur eigene Kinder.**

Gebaut wird es zusammen mit Punkt 34 — die Pflicht nicht ohne den Weg dorthin.

_Fertig, wenn:_ Ein Kind, das mit zwölf in die Werkstatt geht, kann sie als Erwachsener führen. (aus dem alten Phasenplan)

### 46. Zünfte

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 17): Eine Körperschaft je Handwerk, mit
Mitgliedern, Kasse und gewähltem Zunftmeister. Sie verleiht die Meisterwürde, ordnet die
Lehre in Lehrling/Geselle/Meister, setzt Mindestpreise für ihr Gewerbe, begrenzt den
Zutritt und versorgt Mitglieder in Not. Die Preisregeln wandern dafür vom Bürgermeister zu
ihr.

Das ist der größte der neuen Punkte und hängt an Punkt 34 — ohne Meisterpflicht hat eine
Zunft nichts zu verleihen. Zu entscheiden:

- **Wer gründet die erste?** Eine Zunft mit einem Mitglied ist keine. Entweder existieren
  sie von Anfang an je Handwerk (dann sind sie Weltinventar wie die städtische Schmiede),
  oder sie entstehen ab einer Mindestzahl von Meistern — was schöner ist und die junge
  Stadt zunftfrei lässt.
- **Wie kommt man hinein?** Prüfung durch die Zunft heißt: Ein Meister muss zustimmen. Bei
  einem NPC-Zunftmeister braucht das eine Regel (Können plus Zuneigung plus Ruf), bei einem
  Spieler die Möglichkeit, willkürlich abzulehnen — und genau die macht die Zunft
  interessant und gefährlich.
- **Was, wenn sie niemanden mehr aufnimmt?** Eine Zunft, die den Zutritt zumacht, ist
  historisch der Normalfall und spielerisch eine Sperre für Neulinge (Punkt 14). Es braucht
  ein Gegengewicht: ein Höchstmaß im Code, ein Recht des Rats einzugreifen, oder die
  Möglichkeit, in einer anderen Stadt anzufangen.
- **Wie verhält sich der Mindestpreis zum Festpreisprinzip?** Jeder Betrieb setzt seinen
  Preis selbst; die Zunft zieht eine Untergrenze ein. Das ist verträglich, solange die
  Grenze nur nach unten wirkt.
- **Was kostet die Mitgliedschaft?** Ein Beitrag füllt die Zunftkasse, aus der die Fürsorge
  bezahlt wird. Damit ist die Zunft ein kleines Gemeinwesen mit denselben Fragen wie die
  Stadt — und vermutlich mit derselben Mechanik zu bauen.
- **Sitzen Zünfte im Rat?** Historisch ja, und es wäre der stärkste Zug: Zunftmeister als
  geborene Ratsherren. Das berührt Punkt 32 unmittelbar und sollte zusammen entschieden
  werden.

_Fertig, wenn:_ Zwei Häuser streiten sich um eine Zunftmeisterwahl, und der Rat kann nichts dagegen tun. (aus dem alten Phasenplan)

### 89. Ein Betrieb je Handwerk, für immer

**Befund vom 23.08.2026.** `fehlendeWerkstatt` baut, was noch nicht steht — und nur das.
Die Begründung im Kommentar ist richtig (wer die vierte Bäckerei danebenstellt, ruiniert
sich und den Markt), aber die Regel kennt kein Maß:

- **Keine zweite, wenn die Stadt wächst.** Eine Bäckerei für zweihundert Einwohner kann nur
  über `UPGRADE_WORKSHOP` wachsen — und das kann sich niemand leisten (Punkt 76).
- **Kein Nachrücken, wenn einer wegfällt.** Stirbt die einzige Zimmerin ohne Erben, fällt
  der Bau an die Stadt und kommt unter den Hammer (Punkt 79). Findet sich kein Bieter,
  steht er weiter da, in städtischer Hand, ohne dass jemand darin arbeitet — und **belegt
  die Lücke dauerhaft**. Der Beruf ist tot, die Stelle gilt als besetzt. (Dasselbe Muster
  wie Punkt 86, nur nicht vom Weltaufbau, sondern von einem Erbfall ausgelöst.)
- **Kein Ausstieg.** Ein Betrieb, der nichts absetzt, wird nicht aufgegeben, nicht verkauft
  und geht nicht ein. Er bleibt stehen und hält den Platz.

**Damit ist die Zahl der Betriebe keine Größe der Wirtschaft, sondern eine Konstante der
Vorlagenliste** — heute sieben CRAFT-Vorlagen, davon eine durch die Stadt gesperrt. Das ist
die Obergrenze, unabhängig davon, wie groß Grünau wird.

**Zu entwerfen ist, woran sich „die Stadt braucht noch eine" bemisst.** Einwohnerzahl je
Betrieb wäre die einfachste Zahl, unbediente Nachfrage die ehrlichere (wer wollte kaufen
und fand nichts?) — letztere setzt aber voraus, dass irgendwo mitgeschrieben wird, was
nicht zustande kam, und das ist Punkt 90. Gehört zusammen mit Punkt 34 (wer einen Betrieb
führen darf) und Punkt 15 entschieden.

**Gebaut mit 5.95 — für Nahrung.** `fehlendeWerkstatt` gibt ein Handwerk wieder frei, wenn
seine Ware knapp ist: Liegt am Markt und in den Betriebslagern weniger, als die Stadt in
einem Spieljahr isst (`supplyNeeded` in `need.logic.ts`, ein Laib alle vierzig Ticks und
Kopf), steht der Betrieb wieder zur Wahl. Ein Rohbau desselben Handwerks zählt als
Antwort, damit nicht alle zugleich dieselbe Bäckerei beginnen (Punkt 88). Der Kornspeicher
zählt bewusst **nicht** als Versorgung — sonst wäre Brot nie knapp.

**Gemessen hat es nichts bewegt**, und der Grund ist lehrreich: Gefragt wird nur, wer noch
keine Werkstatt hat, und der einzige Bäcker der Stadt hatte 180 Münzen gegen ein Backhaus
für 220. Die Knappheit wurde erkannt; bezahlen konnte sie niemand. Für Bretter und Quader
bleibt es bei einem Betrieb je Handwerk — für sie gibt es keine Verzehrzahl.

**Ein Fehler im ersten Anlauf, festgehalten:** Die Knappheit wurde nur geprüft, wenn
**jedes** Handwerk schon vergeben war. Fehlte irgendeines, kam die zweite Bäckerei nie zur
Wahl. Der Test dazu war rot, die beiden Gegenproben grün — und keiner prüfte die Knappheit,
weil die Bäckerin kein Baumaterial hatte und die Wahl auf die Zimmerei auswich (5.87).

### 70. Niemand lernt ein Handwerk, das es nicht gibt

**Der Befund aus dem Messlauf nach 5.19** (2000 Ticks, frische Seed-Welt). Nach vierzig
Spieljahren können alle acht Einwohner dasselbe:

```
Alheid   kann=[CONSTRUCTION:6 FORESTRY:8 SMITHING:6]
Bertram  kann=[SMITHING:5]
Cunne    kann=[CONSTRUCTION:5 SMITHING:7]
...      kann=[SMITHING:5]
```

**`SMITHING` bei jedem, `BAKING` bei niemandem.** _(Richtiggestellt am 10.12.2026, siehe
Punkt 92: Die Lohnarbeit ist seit 5.26 `REPAIR_FOR_HIRE` und übt `CONSTRUCTION`. Die
Monokultur gilt weiter, nur heißt das Handwerk heute anders.)_ Der Grund ist einfach: Fertigkeiten
wachsen durch Tun (`addPractice`), und getan wird, wo ein Gebäude steht. Die städtische
Schmiede ist der einzige Arbeitsplatz für Tagelöhner, also schmieden alle. `CONSTRUCTION`
haben die, die gebaut oder in der Zimmerei gearbeitet haben; `FORESTRY` hat, wer erntet.

Damit läuft die Werkstattwahl aus 5.19 in eine Falle, die sie nicht selbst öffnen kann:
Sie bevorzugt das eigene Handwerk — aber **wer nie gebacken hat, wird nie ein Backhaus
bauen**, und backen kann nur, wo ein Backhaus steht. Ein Henne-Ei-Problem auf der Ebene
der Fertigkeiten, und diesmal ein echtes: Anders als beim Baumaterial (Punkt 63) gibt es
keine Ausnahme, die es von selbst auflöst.

Drei Wege, und keiner ist offensichtlich richtig:

- **Die Schule** (Punkt 24 und 4.7e). Sie bildet aus, und zwar unabhängig davon, was in
  der Stadt schon steht — genau das wäre der Sinn: Wissen kommt von außen, nicht aus der
  Nachahmung. Dann müssten NPCs ihre Kinder allerdings hinschicken **und** ein Fach
  wählen, und beides ist offen.
- **Ein Grundstock bei der Geburt.** Jeder bringt ein zufälliges Handwerk mit, in dem er
  ein wenig kann. Billig zu bauen, aber es erklärt nicht, woher es kommt.
- **Wer keinen Betrieb seines Fachs findet, baut den, den die Stadt braucht.** Also die
  Regel aus 5.19 umkehren, sobald das eigene Können nirgends greift. Das löst die
  Brotkette, macht die Wahl aber wieder zur Sache einer Preisliste.

Der erste Weg ist der stimmigste und der teuerste. Solange keiner davon gebaut ist, bleibt
Grünau eine Stadt aus Schmieden, die kein Brot backen kann.

**Nachtrag: Es gibt einen vierten, und er ist vermutlich der beste** — der **Zuzug**
(Punkt 71). Ein Bäcker, der von außerhalb ankommt, bringt sein Handwerk mit; damit kommt
Wissen in die Stadt, ohne dass jemand es dort erst erlernen müsste. Das ist zugleich die
historisch richtige Antwort: Handwerk wanderte mit den Handwerkern.

**Mit 5.96 hat das Mahlen eine eigene Fertigkeit** (`MILLING`). Mühle und Backhaus trugen
bis dahin beide `BAKING`, und das hatte zwei Folgen, die der Messlauf vom 02.10.2026 zeigt:
Die Bäckerin baute eine **Mühle**, weil unter gleich gut Beherrschtem das billigere Haus
gewann — und solange die Mühle stand, galt Backen beim Zuzug als versorgt, obwohl in der
Stadt niemand einen Laib backte. Migration 0027 gibt jedem, der eine Mühle besitzt oder in
einer arbeitet, sein Können als `MILLING` mit.

**Was der Zuzug trotzdem nicht leistet, steht in Punkt 114:** In 2000 Ticks kamen zwei
Bäcker, auch in den tausend Ticks, in denen keine Mühle und kein Backhaus in Bürgerhand
war.

### 24. NPC-Eltern und die Schule

Der Schulbesuch ist bisher eine **Spielerhandlung**: Ein Spieler schickt seine Kinder
hin, NPC-Eltern schicken niemanden. Damit bleibt die Bildung ein Vorrecht der Häuser, die
jemand spielt — und eine Schule, die der Bürgermeister für die Stadt gebaut hat, steht die
meiste Zeit leer.

Nachzutragen ist die Regel, nach der ein NPC entscheidet. Die Persönlichkeitsachsen aus
4.4a liegen bereit und sagen unterschiedliche Dinge: **Ehrgeiz** spricht dafür (wer nach
oben will, will es auch für seine Kinder), **Geiz** dagegen (Schulgeld ist Geld, das jetzt
weg ist und erst in Jahren wiederkommt), **Fleiß** ist zweischneidig — ein fleißiger Vater
könnte sein Kind ebenso gut arbeiten lassen, denn der Schultag kostet dieselben
Aktionspunkte.

Zu klären ist außerdem, **wovon es sonst abhängt**: vom Vermögen (wer nichts hat, kann
nicht), vom Schulgeld (ein Bürgermeister, der es auf null setzt, sollte einen sichtbaren
Zulauf sehen — das ist der Reiz an der Stellschraube) und davon, ob überhaupt ein Lehrer
da ist, der etwas beibringen kann.

## Das Gedächtnis der NPCs

### 90. Die NPC-Entscheidung hat kein Gedächtnis

**Befund vom 23.08.2026** — eine Einordnung, kein neuer Einzelfehler: Er benennt, was die
Punkte 73, 76 und 89 gemeinsam voraussetzen.

`decideNpcAction` ist eine reine Funktion über einen Zustand, der **ausschließlich aus dem
Jetzt** besteht. Kein NPC weiß, was er letzte Woche versucht hat, was sich verkauft hat,
wem er etwas schuldet oder was er vorhat. Vier Folgen:

- **Keine Rückkopplung von Absatz auf Produktion.** `if (state.canCraft) return 'CRAFT'`
  fragt, ob Zutaten da sind — nie, ob das Erzeugnis je einen Käufer fand. Das ist Punkt 76,
  und dort steht der Weg schon: „Wer viel unverkauft aushängen hat, stellt nichts mehr
  her." Hier ist nachzutragen, **warum das keine Bedingung ist, die man ergänzt**:
  `NpcState` hat kein Feld dafür. Verkäufe je Zeitraum sind eine neue Art von Wissen und
  müssen irgendwo stehen — am ehesten am Betrieb.
- **Keine Preisbildung.** `SELL` hängt immer `basePrice` aus, jeder Kauf nimmt
  `cheapestOffer`. Damit gibt es in dieser Welt keinen Preis, sondern eine Konstante:
  Knappheit erzeugt kein Signal, Überfluss auch nicht. Ein Lager mit 725 Brettern und ein
  leeres kosten dasselbe. Niemand zieht je ein Angebot zurück — `withdrawOffer` hat genau
  einen Aufrufer, die Marktseite eines Spielers. Solange das so ist, dreht jedes Balancing
  an Zahlen, auf die niemand reagiert.
- **Zwei der sechs Achsen sind tot.** `courage` und `agreeableness` werden gewürfelt,
  vererbt und weitergereicht, aber in keiner Entscheidung ausgewertet (Punkt 7 nennt das
  bereits). Der Unterschied zwischen zwei NPCs ist heute: wann sie essen, wie viel sie
  horten, ob sie werben und Kleidung kaufen, ob sie unternehmen — vier Schwellen.
- **Determinismus ohne Streuung.** Gleicher Zustand ergibt gleiche Handlung. In einer Stadt
  mit acht ähnlichen Lagen ist das Herdenverhalten, und es verstärkt Punkt 88.

**Zu entscheiden ist die Reihenfolge.** Das Gedächtnis für Verkäufe trägt zugleich Punkt 76
und Punkt 89 (unbediente Nachfrage) und ist deshalb der erste Kandidat. Die Preisbildung
ist die größere Arbeit und gehört hinter Punkt 15, weil sie ohne Verwendungen nichts zu
bewerten hat.

**Entschieden am 11.10.2026: zuerst das Verkaufsgedächtnis.** Es trägt Punkt 76 und die
unbediente Nachfrage aus Punkt 89 gleich mit. Die Preisbildung folgt danach und bleibt
hinter Punkt 15.

### 73. NPCs kaufen nur nach dem Preis, nicht nach dem Menschen

**Wo einer kauft, ist im Spiel eine Beziehung und keine Rechenaufgabe.** Heute nimmt jeder
NPC das billigste Angebot (`cheapestOffer`) — bei gleichem Preis entscheidet die
Reihenfolge der Datenbank, und wer jahrelang beim selben Bäcker gekauft hat, wechselt für
eine Münze.

Das lässt eine Mechanik ungenutzt, die es längst gibt: **Zuneigung** (`relationshipService`)
steht zwischen je zwei Personen und wird bereits bei Wahlen ausgewertet. Beim Einkauf wäre
sie an der richtigen Stelle — und sie gäbe dem Zeitverbringen einen wirtschaftlichen Wert,
der bisher fehlt.

Zu entwerfen ist, **wie stark sie wiegt**: Bei ungefähr gleichem Preis soll die sympathische
Alternative gewinnen, nicht bei jedem. Naheliegend ist ein Aufschlag, den ein Käufer
gedanklich hinzurechnet — wer mir zuwider ist, verlangt für mich gefühlt mehr. Dann bleibt
der Preis das Hauptargument, und die Zuneigung entscheidet das Kopf-an-Kopf-Rennen.

Zwei Dinge hängen daran: Ein Betrieb, der Kundschaft an sich bindet, hat einen Grund, sie
gut zu behandeln — und ein Neuankömmling (Punkt 71) muss sich seine erst erarbeiten.

### 33. Lohn: Aushang, Verhandlung, wer wen einstellt

**Gebaut ist die halbe Sache:** Ein Betrieb hängt einen Lohn aus (4.14), wer will, tritt
ein, und `employment` hält das Verhältnis. Damit ist der Lohn ein Preis, den eine Seite
setzt und die andere nimmt oder lässt.

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 3): Über den Lohn soll verhandelt werden.
Zu entwerfen ist, wie — und das ist schwieriger, als es klingt, weil auf der anderen Seite
meist ein NPC steht:

- **Wonach entscheidet ein NPC?** Er kennt die anderen Aushänge in der Stadt, sein eigenes
  Können und seine Zuneigung zum Arbeitgeber. Naheliegend ist eine Schwelle: Unter dem
  ortsüblichen Satz tritt er nicht ein, über der Zuneigungsschwelle bleibt er auch für
  weniger. Damit zahlt sich aus, was ein Haus über Generationen aufgebaut hat.
- **Kündigt er auch?** Ein Angestellter, der geht, sobald nebenan mehr geboten wird, macht
  aus dem Lohn eine echte Größe — und aus dem Betrieb eine Sorge. Ohne das ist der einmal
  gesetzte Satz für immer richtig.
- **Kann man jemanden aktiv einstellen?** Heute bewirbt sich, wer will. Wer einen
  bestimmten Schmied haben will (siehe Punkt 34), braucht einen Weg, ihn anzusprechen — und
  der NPC einen Grund, zuzusagen.
- **Das Stellenangebot als eigenes Ding — wie ein Preisschild.** Der Vorschlag vom
  16.08.2026: Ein Arbeitgeber hängt ein Angebot aus wie eine Ware, Interessierte sagen
  direkt zu wie bei einem Kauf. Der **Ablauf** existiert bereits (`offeredWage` ist der
  Aushang, `takeJob` die Zusage, `/jobs` die Liste für die ganze Stadt) — was fehlt, ist
  die Bauart: Heute ist ein Angebot **ein Feld am Gebäude**, kein Gegenstand mit eigenem
  Leben. Daraus folgt dreierlei, das man heute nicht kann: **mehrere Angebote je Betrieb**
  (ein Meister für acht, zwei Gehilfen für drei), ein Angebot **zurückziehen** statt ein
  Feld auf `null` zu setzen, und eine **Laufzeit**. Ein `JobOffer` in derselben Bauart wie
  `ShopOffer` brächte das mit — samt allem, was dort schon gilt. Der Haken ist, dass daran
  sofort die Verhandlung hängt: Wer ein Angebot annehmen kann, will auch eines machen
  können.
- **Was kostet Kündigen?** Eine Anstellung mit Laufzeit, die jederzeit folgenlos endet,
  ist keine. Eine Frist oder eine Abfindung macht daraus eine Bindung — und beides muss
  auch für den Arbeitgeber gelten, sonst ist es Willkür.

**Zwei Dinge fehlten schon vor dem Entwurf** — beim Durchsehen der Gebäudeseite am
16.08.2026 aufgefallen. Das erste ist mit 5.31 gebaut, das zweite steht noch:

- **~~Der Arbeitgeber kann niemanden entlassen.~~** Gebaut mit 5.31:
  `employmentService.dismiss`, ein Knopf bei der Belegschaft, und die Befugnis dieselbe wie
  beim Aushang (`darfBestimmen`). **Bewusst die kleine Lösung** — sofort und folgenlos, für
  beide Seiten gleich. Die Frage nach **Frist und Abfindung** ist damit nicht beantwortet,
  sondern freigelegt: Solange Gehen nichts kostet, ist eine Anstellung eine Verabredung von
  Tag zu Tag. Sie gehört zur Verhandlung und wird mit ihr entschieden.
- **Der Lohn eines Bestehenden ist nicht änderbar.** Das ist bisher Absicht
  (`employment.attributes.ts`: vereinbart wird zwischen zwei Seiten, ein neuer Aushang gilt
  für den Nächsten). Sobald verhandelt wird, muss diese Entscheidung mit — sonst ist die
  Verhandlung eine Ansage.

Beides gehört in einen Zug: Wer über Lohn verhandeln kann, muss auch gehen können, und wer
entlassen kann, braucht dafür einen Preis.

**Was 5.31 nebenbei entschieden hat:** Wenn im Betrieb das Material fehlt, arbeitet der
Angestellte trotzdem und wird bezahlt — Leerlauf statt Fehlschlag. Das ist eine Aussage
über das Verhältnis und gehört deshalb hierher: **Ein Angestellter schuldet seine Zeit,
nicht den Erfolg.** Für Arbeit zu sorgen ist Sache des Arbeitgebers, und er zahlt, wenn er
es versäumt. Was daran noch fehlt, ist die andere Richtung: Ein NPC, der Tag für Tag in
einer leeren Werkstatt steht, sollte irgendwann kündigen — das hängt an der Frage weiter
oben, ob ein NPC überhaupt kündigt.

_Fertig, wenn:_ Eine Stadt mit drei Schmieden und zwei Gesellen hat steigende Löhne. (aus dem alten Phasenplan)

## Umsatteln und Zuzug

### 117. Wer Grund hat, soll ihn nutzen — oder dafür zahlen

**Aus der Entscheidung zu Punkt 113 (03.10.2026).** „Manchmal ist haben besser als
brauchen — man kann ja bauen und dann Leute einstellen, dann trägt sich das vielleicht
selbst." Mit 5.100 bietet für Bauland nur, wer darauf bauen will; das schneidet den Horter
ab, aber auch den Unternehmer, den der Satz meint. Zwei Dinge fehlen dafür:

- **Ein zweiter Betrieb.** In der Entscheidungslogik gibt es niemanden, der eine weitere
  Werkstatt gründet und Leute darin arbeiten lässt — `BUILD` wählt nur, wer noch keine hat.
  Ein Unternehmer, der das tut, wäre der Grund, warum Haben besser ist als Brauchen. Sobald
  es ihn gibt, gehört seine Absicht in `bauabsicht` (auctionService).
- **Eine Last auf unbebautem Grund** (Variante A aus Punkt 113). Wer Bauland hält und nicht
  bebaut, zahlt — etwa eine höhere Grundsteuer auf leere Parzellen. Wer hortet, verliert
  Geld; wer baut, nichts. Historisch nicht fern: Bauzwang und Heimfall bei Brachliegen
  kannten viele Stadtrechte. Das wäre eine Gesetzesart für den Bürgermeister und gehört zu
  Punkt 50 (Bauordnung).

**Die Lücke, die beides berührte, ist mit 0.8.0 geschlossen:** Grund ließ sich nicht wieder
abgeben. In Grünau waren am 07.11.2026 20 von 52 privaten Grundstücken unbebaut, und auf jedes
lief Grundsteuer. Jetzt gibt ein NPC leeren Grund bis fünf Ticks vor dem Steuertermin auf, wenn
er die Schuld nicht zahlen kann, Spieler können es jederzeit. Der Boden fällt ohne Entschädigung
an die Stadt und kommt unter den Hammer. Das spät gelegte Fenster verhindert, dass jemand
Land ersteigert, abgibt und wieder ersteigert. Ungemessen, ob es die Hungerlage spürbar lindert.
Verwalter geben nichts auf, das bleibt dem Spieler vorbehalten. Wer zu
viel hat, kann ihn weder verkaufen noch der Stadt zurückgeben.

**Der Brettermangel und die zweite Werkstatt (0.14.1, 15.12.2026).** In Grünau lagen tausende
Stämme Holz und kein Brett, während 25 Bauplätze leer standen. Wer mehrere Werkstätten besaß,
sah nur die erste; ein Pächter kam vor lauter Ernten nie dazu, eine Zutat zu kaufen; und Zutaten
gab es nur für einen Durchgang je Marktgang. Geändert (`workshop.logic.ts`):

- **Alle eigenen Betriebe zählen.** Gearbeitet wird dort, wo die Ware in der Stadt am knappsten
  ist; fehlt sie (unter 12 Stück), geht der Zutatenkauf der Ernte vor.
- **Zutaten auf Vorrat**, bis zu vier Durchgänge — höchstens ein Viertel des Angebots und nur mit
  Geld über der Rücklage.

| 500 Ticks aus der Sicherung vom 14.12., Saat 1 / Saat 2 | 0.14.0     | 0.14.1     |
| ------------------------------------------------------- | ---------- | ---------- |
| Vorhaben scheitert an fehlendem Baumaterial             | 600 / 452  | 90 / 61    |
| Bretter am Markt am Ende                                | 0 / 2      | 201 / 164  |
| Gewänder gekauft                                        | 25 / 11    | 63 / 63    |
| Häuser begonnen                                         | 19 / 21    | 23 / 25    |
| Brot am Markt am Ende                                   | 986 / 1165 | 941 / 1518 |
| Tode aus Not                                            | 0 / 0      | 0 / 0      |

Eine dritte Saat (ohne Vergleichslauf) endete ebenfalls ohne Tod aus Not. **In der frischen Welt
(300 Ticks) bewegt sich beim Baumaterial nichts** (280 zu 280): Dort hat noch kaum jemand eine
zweite Werkstatt.

**Was dabei ans Licht kam und mit behoben ist:**

- Ein Betrieb im Ausbau behielt seinen Aushang, und alle Arbeitslosen bewarben sich Tick für Tick
  vergeblich (rund 2000 Versuche je Lauf).
- Die Alchemistenküche braute immer Duftwasser, auch wenn die Kräuter nur für einen Trank
  reichten. Seit sie Tränke braut, fiel auf, dass NPCs den eigenen Vorratstrank gleich wieder
  verkauften und einen neuen kauften. Den einen behalten sie jetzt.
- Wer ein fertig ausgebautes, volles Wohnhaus hatte, wollte die Werkstatt ohne Material ausbauen.
- **Verhungern mit voller Kammer:** In einem Zwischenstand starb einer mit 738 Münzen, weil
  verplantes Material und der Trank die Kammer füllten und fünf Laibe nicht mehr hineinpassten.
  Jetzt bleibt Platz für fünf Laibe frei, gekauft wird, was hineinpasst, und notfalls geht
  Material an den Markt.
- Neue Gassen bekommen keine schon vergebene Adresse mehr; bestehende Doppelte bleiben.

**Weiter offen:** warum die übrigen Besitzer ihren Baugrund leer lassen — mit Brettern am Markt
wurden nur vier Häuser mehr begonnen, sie waren also nicht die einzige Bremse. Und NPCs verkaufen
immer zum Grundpreis, Knappheit lohnt sich für niemanden.

**Ausbaumaterial (0.14.2, 18.12.2026).** Live lagen 143 Bretter in Kammern und keines am Markt.
Zwei Fehler steckten dahinter:

- **Stückweise gekauft, nie fertig geworden.** Arme Werkstattbesitzer kauften Material für den
  Werkstattausbau, sobald sie das nächste Stück bezahlen konnten — nicht das Ganze. Die billigen
  Bretter kamen zuerst, Quader und Eisen nie. Jetzt kauft nur, wer das gesamte noch fehlende
  Material bezahlen kann; wer das nicht kann, bietet Gekauftes am Markt an.
- **Eigene Angebote zählten nicht.** Eine Steinmetzin brauchte acht Quader, und alle 266 am Markt
  waren ihre eigenen. Die Suche übersprang sie. Jetzt nimmt man das eigene Schild ab.

| 500 Ticks aus der Sicherung vom 18.12., Saat 1 / Saat 2 | 0.14.1    | 0.14.2    |
| ------------------------------------------------------- | --------- | --------- |
| Bretter am Markt am Ende                                | 67 / 265  | 711 / 823 |
| Bretter in Kammern am Ende                              | 170 / 138 | 96 / 48   |
| Renovierungen                                           | 493 / 452 | 610 / 601 |
| Häuser begonnen                                         | 16 / 16   | 16 / 16   |

**Nebenwirkung:** Weil die Quader-Nachfrage der unfertigen Ausbauten wegfiel, zahlte die
Steinmetzhütte im Lauf 172- bzw. 208-mal keinen Lohn. Live zeigte sich das nicht.

**Die leeren Plätze, Befund vom 24.12.2026.** 21 Plätze im Ortskern standen leer, alle mit
Besitzer. Am Material lag es nicht mehr. Die Besitzer hatten ein Haus und einen zweiten Platz
**auf Vorrat** gekauft, oft für eine bis fünfzehn Münzen bei Versteigerungen, auf die sonst keiner
bot (die Regel stammte aus 0.8.2). Bauen konnten sie darauf nichts, was gebraucht wurde: Eine
Werkstatt schlug das Spiel nur vor, wenn ein Handwerk fehlte oder knapp war, und gründen durfte
sie nur, wer noch keine hatte. In Kurzläufen waren diese Besitzer 45 bis 49 von 50 Ticks
„zufrieden“ — sie verfolgten schlicht kein Ziel. Entschieden: der zweite Betrieb, dazu kein Land
mehr auf Vorrat. Grundstückshandel zwischen den Leuten (Punkt 118) bleibt außen vor.

**Der zweite Betrieb (0.15.0, 25.12.2026).** Geändert:

- **Wer gründet:** Ehrgeizige Werkstattbesitzer, deren Betriebe fertig ausgebaut und keine
  Baustelle sind, wenn sie Grundstück und Material ganz bezahlen können und die Rücklage bleibt.
  Der Schritt steht vor `CRAFT`, wie der Ausbau — sonst erreichte ihn kein laufender Betrieb.
- **Was:** ein Betrieb, dessen Ware unter 25 Stück liegt und für dessen Zutat es mindestens vier
  Durchgänge gibt, an dem gerade niemand baut, und **höchstens einer je Art auf 40 Erwachsene**
  (`chooseSecondWorkshop` in `workshop.logic.ts`). Können geht vor Knappheit, dann der Preis.
- **Stellen** schreibt ein Besitzer jetzt in jedem seiner Betriebe aus, nicht nur dort, wo er
  selbst arbeitet.
- **Kein Land auf Vorrat**, weder bei Versteigerungen noch zum Festpreis. Für Bauland bietet ein
  Werkstattbesitzer nur noch, wenn er einen zweiten Betrieb gründen will.
- **Erst reparieren, dann bauen.** Wer etwas instand zu setzen hat, fängt kein Haus an: Die
  Angabe „Material fehlt“ meinte dann das Reparaturbrett, nicht die vier Bretter fürs Haus. Ein
  Bäcker versuchte im Messlauf 191-mal vergeblich zu bauen. Der Fehler war alt und kam erst ans
  Licht, als die Bauplätze anders verteilt wurden.

**Was die Messungen zeigten.** Ohne Grenze gründete fast jeder Reiche eine Alchemistenküche — elf
und neun am Ende, in Saat 2 waren alle Kräuter aufgebraucht, und die Küchen zahlten 175-mal keinen
Lohn: Ein Trank bleibt knapp, solange ihn jemand kauft. Mit einer Grenze nach allen Einwohnern
waren es noch vier, und die zahlten 138-mal keinen Lohn. Deshalb zählen jetzt nur Erwachsene.

| 500 Ticks aus der Sicherung vom 24.12., Saat 1 / Saat 2 | 0.14.2     | 0.15.0     |
| ------------------------------------------------------- | ---------- | ---------- |
| Werkstätten neu gebaut                                  | 1 / 1      | 4 / 2      |
| Alchemistenküchen am Ende                               | 1 / 1      | 3 / 2      |
| Stellen angetreten                                      | 7 / 9      | 14 / 12    |
| Renovierungen                                           | 552 / 614  | 721 / 513  |
| Häuser begonnen                                         | 20 / 23    | 20 / 17    |
| Hausbau scheitert an Brettern                           | 0 / 0      | 0 / 0      |
| Lohnausfall Bäckerei                                    | 316 / 284  | 405 / 306  |
| Lohnausfall Steinmetzhütte                              | 56 / 28    | 112 / 0    |
| Lohnausfall Alchemistenküche                            | 0 / 0      | 0 / 0      |
| Zuzug                                                   | 8 / 15     | 8 / 8      |
| Stadtkasse am Ende                                      | 1798 / 491 | 1415 / 198 |

Tode aus Not gab es in keinem Lauf. Die dritte Küche in Saat 1 baute jemand ohne Werkstatt über
den alten Weg (Handwerk knapp), für den die Grenze nicht gilt. **Ungeklärt:** In Saat 2 zogen 8
statt 15 Leute zu, und die Kasse endete niedriger; in Saat 1 blieb der Zuzug gleich. Die
Lohnausfälle der Bäckerei streuen zwischen den Saaten, ein Zusammenhang mit dem zweiten Betrieb
ist nicht belegt.

**In der frischen Welt (300 Ticks) ändert sich nichts:** Dort hat noch niemand eine ausgebaute
Werkstatt und Geld genug.

**Weiter offen:** Die 21 alten Vorratsplätze bleiben leer — ihre Besitzer können sie nur an die
Stadt zurückgeben, nicht verkaufen (Punkt 118), und eine Last auf leerem Grund gibt es noch nicht
(Variante A oben).

### 115. Wer nichts absetzt, sattelt nicht um

**Befund vom 02.10.2026.** Am Ende eines Laufs lagen 500 Bretter bei der Zimmerei, 617
Quader bei der Steinmetzhütte und 98 Gewänder bei der Schneiderei — während die Stadt
verhungerte. Niemand, dessen Ware liegen bleibt, wechselt zu einer, die fehlt:

- Die Werkstattwahl fragt nur, wer **noch keine** Werkstatt hat, und dort entscheidet das
  eigene Können vor der Knappheit.
- Eine Anstellung nimmt nur, wer **keine** hat (`TAKE_JOB` in `sicherheit`).
- Ein Betrieb, der nichts absetzt, wird nicht aufgegeben (Punkt 89).

**Entschieden am 02.10.2026:** Alle drei Wege sollen gehen — in dieser Reihenfolge, je
ein Schritt mit eigener Messung:

1. **Werkstattwahl nach Bedarf.** Knappheit schlägt Können: Ein Zimmermann, dessen Bretter
   auf Halde liegen, baut die Bäckerei, wenn Brot fehlt.
2. **Anstellung im knappen Betrieb.** Wer nichts absetzt, nimmt eine Stelle dort an, auch
   wenn er schon eine hat — und lernt dabei das Handwerk. Daran hängt
   `WORK/EMPLOYER_BROKE` (300 Fehlschläge je Lauf): Wer einstellt, muss zahlen können.
3. **Den eigenen Betrieb umstellen.** Wer eine Werkstatt voller unverkäuflicher Ware hat,
   gibt sie auf und sattelt um. Hängt an Punkt 113, denn die aufgegebene Werkstatt braucht
   einen Abnehmer.

**Offen ist das Maß für „liegt auf Halde".** Für Nahrung gibt es die Verzehrzahl aus
Punkt 89; für Bretter und Quader gibt es keine, ihr Bedarf hängt daran, wer gerade baut.

**Die ersten beiden Wege sind gebaut (02.10.2026), gemessen ist noch keiner:**

- **5.98 — Werkstattwahl nach Bedarf.** Knappes geht in `fehlendeWerkstatt` vor dem
  Können. Damit das nicht Bäckereien neben eine Stadt ohne Mühle stellt, kennt die
  Knappheit jetzt auch **Zutaten**: Ein Handwerk ist knapp, wenn seine Ware gegessen
  **oder** von bestehenden Betrieben verarbeitet wird und weniger bereitliegt als nötig —
  für Zutaten zehn Durchgänge je Verarbeiter (`INPUT_BUFFER_BATCHES`). Steht ein Backhaus
  ohne Mehl, ist die Mühle knapp. Die Knappheitsfrage liegt dafür in `supplyService`.
- **5.99 — Anstellung im knappen Betrieb.** Wer keinen eigenen Betrieb hat, wechselt in
  eine Stelle bei einem Betrieb mit knapper Ware, auch aus einer bestehenden heraus
  (`takeJob(…, kuendigen)`, alte und neue Stelle in einer Transaktion). Nur, wenn seine
  jetzige Stelle nicht selbst knapp ist — sonst pendelte er —, und nur, wenn der
  Arbeitgeber zehn Schichten bezahlen kann (`canCarryNewHand`). Bei der Arbeit lernt er
  das Handwerk.

Der dritte Weg — den eigenen Betrieb aufgeben — steht aus. Vor ihm gehört 5.97 (Punkt 113) entschieden, denn wer aufgibt, braucht eine Versteigerung, die an den Richtigen geht.

**Gemessen am 03.10.2026 (Stand 5.99, Saat 86, 2000 Ticks)** gegen die Basis 5.96 und den
Einbruch von 5.97:

|                     |   5.96 |  5.97 |  5.99 |
| ------------------- | -----: | ----: | ----: |
| Häuser am Ende      |     52 |    30 |    28 |
| Bäckereien / Mühlen |  8 / 1 | 1 / 0 | 2 / 1 |
| `BUY_INPUT`         |    254 |     1 |   104 |
| Tode (davon Not)    | 10 (1) | 9 (4) | 7 (2) |
| `GRANARY`           |   3728 |  5700 |  4972 |
| Bauland versteigert |     12 |    24 |    45 |

**Die Kette kommt zurück, die Stadt wächst nicht.** Mühle mit Mehl im Laden, Bäckereien,
die einkaufen, dreizehn Stellenwechsel, die wenigsten Toten der drei Läufe — und **zwei**
Bäckereien statt acht, was zu Punkt 116 passt: Seit die Knappheit Zutaten kennt, liest sie
fehlendes Mehl nicht mehr als fehlende Bäckerei. Gewachsen ist die Stadt trotzdem nicht;
der Grund lag beim Bauland (Punkt 113, behoben mit 5.100 und 5.101).

**Für Schritt 4 vorgemerkt:** Am Ende lagen 1336 Quader bei der Steinmetzhütte, 5056 Holz
und 1832 Erz am Markt.

### 114. Der Zuzug fragt nach Gebäuden, nicht nach Bedarf

**Befund vom 02.10.2026.** `skillToBring` bringt bevorzugt ein Handwerk, das in der Stadt
fehlt, und „fehlt" heißt: kein Gebäude dieses Fachs in Bürgerhand. Ackerbau, Holzarbeit
und Bergbau haben aber **kein eigenes Werkstattgebäude**; sie hängen an Pachtflächen und
gelten deshalb **immer** als fehlend. Im Messlauf kamen in 2000 Ticks zwei Bäcker — auch in
den tausend Ticks, in denen keine Mühle und kein Backhaus in Bürgerhand standen, war Backen
nur eines von fünf, sechs Losen.

**Zu entwerfen:** Der Zuzug sollte nach dem fragen, was knapp ist — dieselbe Rechnung wie
in Punkt 89 —, statt nach dem, was fehlt. Gehört zu Punkt 115.

### 125. Familien ziehen zu — und wer allein kommt, folgt dem Heiratsmarkt

**Anlass, 08.11.2026:** Grünau hatte keine einzige ledige erwachsene Frau mehr. Von 22
Zuzügen waren 14 Männer und 8 Frauen — ein Münzwurf, der schiefging. Jede der acht hat
geheiratet, vier Männer blieben ledig. Geburten hängen an Frauen.

**Gebaut mit 0.9.0:**

- **Haushaltsformen** (`planHousehold`): allein 50 %, Paar 20 %, Familie mit ein bis drei
  Kindern 20 %, Großfamilie mit ein oder zwei Großeltern 10 %. Passt der Haushalt nicht in
  die freien Betten, schrumpft er. Eine Familie gründet ein Haus; Ehe und Abstammung sind
  gesetzt (der Vater ist Kind der Großeltern), damit Erbe und Vormundschaft greifen. Jeder
  Erwachsene bringt Geld und ein Handwerk mit, möglichst ein anderes als der Partner;
  Kinder ziehen sofort in die Unterkunft. Ehrgeiz und Fleiß fest nur für die Eltern.
- **Wer allein kommt, folgt dem Heiratsmarkt** (`arrivalGender`): Chance auf eine Frau =
  (ledige Männer + 1) / (alle Ledigen + 2).
- **Gemessen** im Abschnitt `=== ZUZUG UND HEIRATSMARKT ===`: Ankünfte je Form, Köpfe,
  ledige Erwachsene im Mittel, Ticks mit einseitigem Heiratsmarkt.
- Nebenbei: Die Chronik schrieb bei jeder Ankunft „ist **sein** Handwerk“, auch bei Frauen.

**Vorher/nachher, 1000 Ticks:**

|                            | Saat 86 alt | Saat 86 neu | Saat 1 alt | Saat 1 neu |
| -------------------------- | ----------: | ----------: | ---------: | ---------: |
| Lebende am Ende            |          31 |      **45** |         25 |     **37** |
| Geburten                   |          11 |          12 |          5 |         10 |
| Zuzug (Köpfe)              |          14 |          26 |         12 |         19 |
| Frauen-Ticks ledig (18–45) |          75 |         988 |         54 |       1610 |

**Was offen ist: Jetzt kippt der Heiratsmarkt nach der anderen Seite.** Im Mittel warten
1,0 bis 1,6 ledige Frauen auf 0,1 ledige Männer; 614 bzw. 875 Ticks lang gab es keinen
ledigen Mann, während eine Frau wartete. Die Regel für den Einzelnen gleicht das aus — aber
nur 4 von 17 Ankünften kamen allein (erwartet die Hälfte; am Würfel liegt es nicht, ein
Probelauf über fünf Millionen Würfe ergab 49,7 %). Und mitgebrachte Töchter werden
erwachsen, ohne dass jemand für sie mitkommt.

**Mögliche Hebel:** Bei einseitigem Heiratsmarkt öfter einen Einzelnen schicken; oder die
Form selbst nach dem Bedarf richten. Erst mit mehr Saaten nachmessen, ob 4 von 17 Pech war.

## Zufriedenheit

### 126. Zufriedenheit am Charakter

**Anlass, 10.11.2026 (Punkt 122):** Der Bürgermeister sah nur seine Kasse und erhöhte die
Steuer, während die Stadt verhungerte. Ein Steuerausfall ist ein Hinweis, aber kein Maß dafür,
wie es den Leuten geht. Und gewählt wird bisher allein nach Zuneigung (`npcService`, `VOTE`):
Was ein Amtsinhaber im Amt tut, spielt für seine Wiederwahl keine Rolle.

**Die Idee:** Ein Wert am Charakter, abgeleitet aus der Bedürfnishierarchie, die es seit 5.88
gibt (Überleben, Sicherheit, Zugehörigkeit, Ansehen, Entfaltung) — wer nur ums Überleben
kämpft, ist unzufrieden, wer bei Entfaltung ist, nicht. Dazu Abzüge für Lasten, die man
spürt: Hunger, eine Steuer, die einen großen Teil des Geldes nimmt, keine Arbeit. **Träge**,
wie die Zuneigung: Ein hungriger Tag treibt niemanden fort, ein hungriges Jahr schon.

**Wer ihn nutzt, je ein eigener Schritt:**

- **Der Bürgermeister** liest die Stimmung der Stadt und senkt Steuern, ehe gestorben wird.
- **Die Wahl:** Unzufriedenheit belastet die Zuneigung zum Amtsinhaber — dann hat ein
  ehrgeiziger Bürgermeister einen Grund für Steuergeschenke, gerade vor der Wahl. Gehört zu
  Punkt 47 (Ruf aus Taten, hier aus der Amtsführung). Die Wahl allein reicht als Bremse nicht:
  Sie kommt alle fünf Jahre, die Hungerwelle von 2026 war in fünf Jahren durch.
  **Auch Auszahlungen zählen** (Wunsch vom 10.11.2026): Armenspeisung und Armengeld aus
  0.11.0 sollen die Beliebtheit des Amtsinhabers heben — wer in der Not hilft, wird
  wiedergewählt. Das ist zugleich die Bremse gegen das Horten: Eine volle Kasse bringt keine
  Stimmen, eine, die in der Not gibt, schon.
- **Kündigen:** Wer unzufrieden ist und anderswo eine Stelle sieht, geht. Bisher kann nur der
  Arbeitgeber das Verhältnis beenden. Gehört zu Punkt 33.
- **Wegziehen:** Punkt 127.

**Zuerst messen:** Im ersten Schritt steht der Wert nur im Messbericht, damit sich prüfen
lässt, ob er zeigt, was er soll, ehe etwas an ihm hängt.

### 127. Wegziehen

**Die Stadt wächst bisher nur und schrumpft nur durch den Tod.** Wer lange sehr unzufrieden
ist, soll gehen können — dann verliert eine schlecht geführte Stadt ihre Leute, und eine gut
geführte zieht sie an. Damit hinge auch der Zuzug nicht mehr allein an Gebäuden (Punkt 114).

**Zu entscheiden:** Was mit Haus, Grund und Werkstatt geschieht (Verkauf, Heimfall, Erbe wie
beim Tod?), wer mitgeht (Ehepartner, Kinder, Mündel), was Bindung ausmacht (Familie, Grund,
Amt halten fest) und ob Weggezogene zurückkehren können.

### 129. Wo lebt es sich besser?

**Die Idee** (Dominik, 13.12.2026): Mit mehreren Städten sollen NPCs abwägen können, wo sie
leben — wie Menschen es tun. Was dabei zählt: **Steuern**, **Schulen** für die Kinder,
**Kriminalität**, **Arbeitsplätze**. Eine gut geführte Stadt zieht Leute an, eine schlecht
geführte verliert sie; damit bekämen Wahl und Gesetz eine Folge, die man an der
Einwohnerzahl ablesen kann.

**Dazu gehören reisende Händler**: NPCs, die eine Ware dort kaufen, wo sie billig ist, und
dort verkaufen, wo sie fehlt. Sie brauchen ein Bild der Preise anderswo — das berührt das
Gedächtnis (Punkt 90).

**Hängt an:** Reisen (41), Zufriedenheit (126), Wegziehen (127). Ohne Zufriedenheit fehlt
der Maßstab, ohne Reisen der Weg.

## Recht und Schuld

### 32. Die Ämter: Zuschnitt, Wahl und Ernennung

**Was feststeht** (`KONZEPT.md`, Abschnitt 5): Die Stadt hat drei Zweige ausgebildet —
Gesetze setzen, ausführen, richten. Der dritte fehlt und bekommt ein **Stadtgericht** nach
mittelalterlichem Muster: Der **Schultheiß** leitet es und vollstreckt, die **Schöffen**
finden das Urteil. Die **Stadtwache** bleibt eine Anstellung und wird nie ein Amt.

Die Befugnisse, die es heute schon gibt, liegen sämtlich beim Bürgermeister:

| Befugnis                                 | Zweig     | heute         |
| ---------------------------------------- | --------- | ------------- |
| Gesetze erlassen (Sätze verschieben)     | Gesetz    | Bürgermeister |
| Stadtkasse: auszahlen, Sold aussetzen    | Ausführen | Bürgermeister |
| Öffentliche Bauten errichten, herrichten | Ausführen | Bürgermeister |
| Land ausweisen und versteigern           | Ausführen | Bürgermeister |
| Abbauflächen verpachten                  | Ausführen | Bürgermeister |
| Urteil über Räuber und Schuldner         | Gericht   | niemand       |

**Entschieden am 11.10.2026, das Gericht geändert am 18.12.2026:** Gewählt wird der
**Bürgermeister** (fünf Jahre wie bisher). Er ernennt **Kämmerer**, **Baumeister**,
**Wachmeister** und den **Schultheißen**. Die **Schöffen** sitzen auf Lebenszeit und
ergänzen sich selbst: Stirbt einer, wählen die übrigen den Nachfolger. Festgehalten in
`KONZEPT.md`, Abschnitt 5.

Bis zum 18.12.2026 war stattdessen ein **gewählter Richter** mit acht Jahren Amtszeit
vorgesehen, als Gewaltenteilung im modernen Sinn. Die ist gestrichen, weil es sie im
Mittelalter nicht gab. Der Gedanke dahinter bleibt: Wer die Gesetze macht und die Wache
befehligt, soll nicht auch bestimmen, wer sitzt. Nur kommt das Gegengewicht jetzt aus einem
Kollegium, das der Bürgermeister nicht besetzen kann, statt aus einer zweiten Wahl.

Dafür spricht außerdem die **Größe der Stadt** (zwei Wahlen bei zwölf Einwohnern waren schon
knapp), dass der Bürgermeister ein Amt bleibt, um das es sich zu kämpfen lohnt, und dass
Ämter zur **Beute** werden: Wer einen Bürgermeister unterstützt, hofft auf die Kämmerei.

**Offen bleibt**, ob jedes Amt einen eigenen Sold-Satz bekommt, und in welcher Reihenfolge
die Ämter gebaut werden. Naheliegend ist das Gericht zuerst, weil es der einzige Zweig ist,
der heute ganz fehlt; es braucht aber Räuber oder Schuldner, über die es richten kann
(Punkte 23, 43).

**Was in jedem Fall zu klären bleibt:**

- ~~**Die Höhe der Aufwandsentschädigung.**~~ **Entschieden mit 5.39:** eine Münze je Tick,
  Grenzen null bis fünf, als Gesetz `OFFICE_STIPEND`. Das sind rund fünfzig Münzen im
  Spieljahr gegen gut 150 aus einem Jahr voller Arbeit — ungefähr das, was die Zeit des
  Amtes anderswo einbrächte. Der Anlass war kein Feinschliff, sondern ein stiller Ausfall:
  Ohne Sold entschied sich ein NPC im Amt folgerichtig gegen die Amtspflicht und für den
  Tagelohn, und die Stadt verfiel. **Offen bleibt**, was ein eigener Satz je Amt kostet —
  ein Bürgermeister, der die Sätze seiner Ernannten setzt, bezahlt seine Gefolgschaft aus
  öffentlicher Hand. Das ist Spiel, muss aber sichtbar sein.
- ~~**Wie wird sie ausgezahlt?**~~ **Entschieden mit 5.39:** laufend, je Tick, wie der Sold
  der Wache. Bei leerer Kasse fällt sie aus, und nichts wird vorgetragen — wer die Stadt
  ruiniert, bezahlt sich selbst nicht mehr.

- **Die ersten Schöffen.** Ein Kollegium, das sich selbst ergänzt, braucht einen Anfang.
  Naheliegend: die ältesten oder angesehensten Bürger bei Gründung des Gerichts (Punkt 47).
  Und wie viele? Drei in einer kleinen Stadt, mehr, wenn sie wächst — aber wer wählt die
  zusätzlichen?
- **Bekommen Schöffen Sold?** Historisch war es ein Ehrenamt. Ohne Sold entscheidet sich ein
  NPC aber gegen die Sitzung und für die Arbeit, wie es beim Bürgermeister vor 5.39 geschah.
- **Und wenn niemand da ist?** Ein unbesetztes Amt fällt an den Bürgermeister zurück. Für
  das Gericht darf das nicht gelten, sonst ist das Gegengewicht wieder aufgehoben.
  Naheliegend: Ohne Schöffen kann eine Stadt nicht vollstrecken, so wie sie es ohne Turm
  nicht kann (Punkt 44). Das ist kein Fehler, sondern ein Zustand mit Folgen.
- **Was, wenn ein Schöffe befangen ist?** Er wird über Schuldner urteilen, deren Gläubiger
  seine Verwandten sind — oder er selbst. Ein Verbot wäre schwer zu fassen und leicht zu
  umgehen. Besser sichtbar machen: Die Chronik hält fest, wer wen wozu verurteilt hat.
  Gegen eine Bank, die sich selbst ergänzt, hilft allerdings keine Wahl. Das ist die
  historische Schwäche der Bauart, und sie ist gewollt: Ein Schöffenstuhl in der Hand
  weniger Häuser ist eine Geschichte.
- **Dürfen NPCs alle Ämter halten?** Sie kandidieren und regieren bereits als
  Bürgermeister (4.15). Für jedes neue Amt muss dasselbe gelten, sonst steht die Stadt
  still, sobald keine Spieler da sind — der Maßstab aus „Das Ziel" gilt auch hier.
- **Später der Stadtherr.** Historisch ernannte der Stadtherr den Schultheißen, und viele
  Städte kauften ihm dieses Recht ab. Mit Punkt 133 kann das Ernennungsrecht vom
  Bürgermeister zum Stadtherrn wandern und wieder zurück erworben werden.

Das Amt ist gerechnet, nicht gespeichert (Abschnitt 5) — diese Bauart trägt gewählte Ämter
ohne Änderung, solange jede Wahl ihr eigenes `office` hat. **Ernannte Ämter und die Schöffen
passen dagegen nicht hinein**: Sie haben keine Wahlliste, aus der sich der Inhaber
errechnen ließe, und brauchen daher doch eine gespeicherte Zeile samt Regel für den Fall,
dass der Inhaber stirbt. Das ist der Preis der Ernennung und gehört in die Abwägung.

_Fertig, wenn:_ Ein Bürgermeister muss mit einer Schöffenbank auskommen, die er nicht
besetzt hat.

### 44. Der Schuldturm

**Die Richtung steht** (`KONZEPT.md`, Abschnitte 3 und 4): Ein öffentliches Gebäude, in das
kommt, wer überführt wurde — als Räuber oder als Schuldner, der nichts mehr zu pfänden hat.
Wer sitzt, handelt nicht. Wer die Schuld begleicht, holt ihn heraus, und das darf jeder
tun, nicht nur er selbst.

Der Turm ist damit der erste Ort im Spiel, an dem einem Charakter **etwas gegen seinen
Willen geschieht**, das ihn nicht umbringt. Das ist ein neuer Zustand und verlangt Sorgfalt:

- **Wie lange?** Beim Räuber ist die Dauer ein Urteil, beim Schuldner müsste sie an der
  Schuld hängen. Eine Haft, die endet, wenn abgesessen ist, macht aus dem Schuldturm eine
  Wartezeit; eine, die nur durch Zahlung endet, kann ewig dauern. Beides ist unbrauchbar in
  Reinform.
- **Kann man dort arbeiten?** Naheliegend ja — wer im Turm schuftet, tilgt langsam. Das
  gibt dem Zustand einen Ausweg aus eigener Kraft und nimmt ihm das Ausgeliefertsein. Und
  es beantwortet nebenbei, wovon ein Häftling isst.
- **Was geschieht draußen?** Der Besitz verfällt weiter, die Angestellten arbeiten oder
  nicht, die Familie isst oder nicht. Ein halbes Jahr Haft könnte ein Haus vernichten, das
  die Haft selbst nur bremsen sollte. Vermutlich braucht es eine Vertretung — wer im Turm
  sitzt, kann Anweisungen geben (siehe die Trennung Handgriff/Anweisung in Punkt 41), nur
  eben nichts selbst tun.
- **Wer richtet?** Die **Schöffen** des Stadtgerichts (Punkt 32) — ausdrücklich nicht der
  Bürgermeister und nicht der Wachmeister, der den Räuber fängt. Wer aufgreift, soll nicht
  auch urteilen. Ein Amt, das über Freiheit entscheidet, braucht trotzdem ein Gegengewicht
  im Code: eine Höchstdauer, so wie es Höchstsätze bei den Steuern gibt.
- **Und was, wenn niemand einen Turm gebaut hat?** Dann kann eine Stadt nicht vollstrecken.
  Das ist keine Lücke, sondern ein Zustand mit Folgen — dort verleiht niemand an
  Besitzlose. Eine Stadt bekommt damit einen Charakter, den ihre Bürger gewählt haben.
- **Trifft es auch Spieler?** Ja, sonst ist es keine Regel. Aber ein Spieler, der nach
  einer Woche Abwesenheit im Turm sitzt, weil sein selbstverwalteter Charakter (Punkt 40)
  sich verschuldet hat, ist ein Fall, der nicht eintreten darf — die Selbstverwaltung
  nimmt keine Kredite auf.

_Fertig, wenn:_ Jemand sitzt, jemand anderes holt ihn heraus, und beides steht in der Chronik. (aus dem alten Phasenplan)

### 118. Verträge zwischen Charakteren

Es gibt bisher genau einen Vertrag — die Anstellung. Es kommen drei dazu: **Bauauftrag**
(Punkt 35), **Kredit** (Punkt 43) und **Lehrvertrag** für fremde Kinder (Punkt 45). Statt
dreimal „A bietet, B nimmt an" zu bauen, entsteht die Form einmal: ein Angebot mit
Bedingungen, das jemand annehmen oder ablehnen kann, und das danach in beide Richtungen
bindet.

_Fertig, wenn:_ Ein Angebot, das jemand annehmen oder ablehnen kann, ist eine Sache und
nicht drei.

### 43. Geldverleih und Schulden

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 3): Ein Betrieb verleiht Geld gegen Zins.
Er schließt die Lücke zwischen Vermögen und Liquidität — der Neuling vor dem Grundstück,
der Erbe mit Werkstatt und ohne Bargeld, die ausgefallene Ernte bei fälliger Grundsteuer.
Und er ist die schärfste Weise, sich zu ruinieren, was beabsichtigt ist: Ein Spiel, in dem
man nur langsam wachsen kann, hat keine Fallhöhe.

Alles Weitere ist offen, und zwei Fragen müssen **vor der ersten verliehenen Münze**
beantwortet sein:

- **Was geschieht bei Zahlungsunfähigkeit?** Die Stufenfolge steht (`KONZEPT.md`,
  Abschnitt 3): erst das **Pfand** — Grundstück und Gebäude gehen an den Gläubiger, womit
  der Geldverleiher nebenbei ein Weg ist, wie Grundbesitz den Eigentümer wechselt, ohne
  dass jemand stirbt —, und wenn nichts zu pfänden ist, der **Schuldturm** (Punkt 44).
  Offen bleibt, was genau haftet: alles, oder muss ein Dach über dem Kopf unantastbar
  sein? Ohne eine solche Grenze pfändet man jemanden in die Obdachlosigkeit, und die
  städtische Unterkunft zahlt die Zeche.
- **Was wird aus einer Schuld beim Tod?** Erbt der Erbe sie mit, ist die Erbfolge
  plötzlich etwas, das man ausschlagen möchte — und das Spiel hätte einen Zustand, den es
  bisher nicht kennt. Erlischt sie, wird der Kredit an einen Greis zum Geschenk, und die
  Häuser mit alten Oberhäuptern borgen sich reich. Denkbar ist der Mittelweg: Die Schuld
  geht auf den Nachlass, nicht auf die Person — sie wird aus dem Erbe bedient, bevor
  geteilt wird, und was übrig bleibt, ist weg.

Dazu kommt:

- **Wer setzt den Zins?** Der Verleiher selbst, wie jeder Betrieb seinen Preis. Dann ist
  ein Höchstzins eine Gesetzesart, die auf eine vorhandene Stellschraube zeigt — genau die
  Bauart, die das Konzept für Gesetze vorsieht. Wucher zu verbieten wäre damit ein
  Wahlkampfthema.
- **Wie oft wird abgerechnet?** Der Zins läuft mit der Zeit und lässt sich wie Pacht und
  Verfall aus den verstrichenen Ticks rechnen — kein Durchlauf nötig.
- **Verleihen NPCs?** Sie müssen, sonst gibt es das Geschäft nur, solange ein Spieler es
  betreibt — und ein Neuling stünde vor einer Leihstube, deren Inhaber seit drei Tagen
  nicht hereingeschaut hat. Die Regel, wem sie trauen, liegt bereit: die Zuneigung, dazu
  die Frage, ob jemand schon einmal ausgefallen ist. Damit braucht ein NPC-Verleiher ein
  Gedächtnis für Schuldner, das über den einzelnen Vertrag hinausreicht.
- **Wie fragt man an?** Ein Kredit ist ein Vertrag zwischen zwei Charakteren, und davon
  gibt es bisher nur einen — die Anstellung. Der Bauauftrag (Punkt 35) ist der zweite, der
  Kredit der dritte. Vermutlich lohnt sich hier eine gemeinsame Form für „A bietet, B nimmt
  an", statt dreimal dasselbe zu bauen.
- **Sieht man, wer verschuldet ist?** Ein Haus, dessen Lage man einschätzen kann, ist ein
  Haus, mit dem man verhandeln kann. Ganz offen wäre zu viel, ganz verborgen zu wenig.

**Entschieden am 08.11.2026:**

- **Kein Kredit ohne Pfand.** Wer nichts hat, bleibt bei Unterkunft, Waisenhaus und Tagelohn.
- **Das Wohnhaus darf gepfändet werden** — wer es verliert, lebt wieder in der städtischen
  Unterkunft.
- **Die Leihstube ist privat.** Wie vergeben wird, ist noch offen; vorgeschlagen ist ein
  Aushang wie im Laden („bis 1000 Münzen, 10 %, 50 Ticks, Pfand ≥ 150 %“), den annimmt, wer
  die Regeln erfüllt — gefiltert über Pfand, Ausfälle beim selben Verleiher und, beim
  NPC-Verleiher, Zuneigung. Keine Verhandlung, weil der Verleiher dafür da sein müsste.
- **Erst gemessen, dann gebaut.**

**Gemessen mit 0.8.6** (`=== KREDITBEDARF ===`, 600 Ticks je Saat). Gezählt wird, wer auf ein
bezifferbares Ziel spart und es über seiner Rücklage nicht erreicht, und jeder Lohn, den ein
privater Arbeitgeber nicht zahlen konnte — jeweils mit Lücke und Pfandwert (Grundstücke zum
Grundstückspreis, fertige Gebäude zum Preis ihrer Stufe). „Mit Pfand“ heißt: deckt die
Lücke anderthalbfach.

| Vorhaben                     | Saat 86 | Saat 1 | Saat 2 | Saat 3 | Lücke Ø | mit Pfand |
| ---------------------------- | ------: | -----: | -----: | -----: | ------: | --------- |
| Baumaterial fürs Haus        |      16 |      3 |    489 |    529 |     5–6 | fast alle |
| Grundstück fürs Haus         |      87 |     85 |    120 |     84 |   32–37 | selten    |
| Grundstück für die Werkstatt |      15 |     37 |    216 |      — |   22–27 | nie       |
| Pacht                        |      49 |     56 |     23 |     40 |   12–17 | alle      |
| Lohn (privater Arbeitgeber)  |      63 |    150 |     58 |     25 |       3 | alle      |
| Material Werkstattausbau     |     184 |      1 |     40 |      — |       6 | alle      |

Fälle = Einwohner × Tick. Dahinter stehen je Zeile nur ein bis sieben Köpfe.

**Was daraus folgt:**

- **Die Lücken sind winzig** — drei bis vierzig Münzen. Eine Leihstube für „1000 Münzen“ hätte
  in diesen Städten keinen Kunden.
- **Wer ein Pfand hat, dem fehlen Kleinbeträge über lange Zeit.** Bei Saat 2 und 3 warten zwei
  bis vier Leute mit Grundstück rund 250 Ticks lang auf sechs Münzen für Bretter. Das ist eher
  ein Befund über Arbeit als über Kredit: Wer sechs Münzen nicht verdient, hat keine Arbeit.
- **Wer nichts hat, ist der Neuling vor dem Grundstück** — und genau den bedient eine
  Leihstube mit Pfand nicht. Das ist gewollt, aber man sollte wissen, dass er der häufigste
  Fall ohne Pfand ist.
- **Der pleite Arbeitgeber hätte immer ein Pfand.** Ein Kredit über den Lohn verschiebt die
  Pleite aber nur, solange der Betrieb über Bedarf herstellt (353 Quader, die niemand kauft).

**Aus dem Abgleich mit dem Mittelalter (18.12.2026):** Christen war das Zinsnehmen von der
Kirche verboten. Geliehen wurde trotzdem, über Umwege: Rentenkauf (man kauft eine jährliche
Zahlung aus einem Grundstück), Pfandleihe, Lombarden und jüdische Geldverleiher, denen der
Zins erlaubt und andere Gewerbe oft verschlossen waren. Das macht den Höchstzins als
Gesetzesart historisch zu einem **Zinsverbot**, das Christen betrifft und Juden nicht. Seit
dem 18.12.2026 sind Christen und Juden die beiden Religionen des Spiels (Punkt 39). Ein
Zinsverbot nur für eine Seite wäre aber genau der mechanische Unterschied, den
`KONZEPT.md` ausschließt. Offen ist deshalb, ob es als Gesetz kommt, das die Stadt erlässt,
oder gar nicht. Der **Rentenkauf**
wäre unabhängig davon reizvoll: ein Kredit, der mit Grund und Boden gesichert ist und keinen
Schuldturm braucht.

_Fertig, wenn:_ Jemand hat sich verschuldet, gebaut, und es hat sich gelohnt — oder eben nicht. (aus dem alten Phasenplan)

### 35. Der Bauherr als Beruf

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 4): Wer nicht selbst Holz und Stein
einkaufen will, beauftragt jemanden, der es tut — Preis in Münzen, Material und Arbeit
kommen vom Bauherrn. Die Baukette bleibt intakt, weil das Material trotzdem gekauft wird;
der Unternehmer verdient an der Spanne.

Zu entwerfen ist der **Auftrag als Sache im Spiel**: Wer bietet an, wer nimmt an, was
passiert, wenn der Beauftragte stirbt, bevor er baut? Ein Auftrag über mehrere Ticks ist
im Tick-Modell leicht abzubilden (wie `shipment`), aber er ist ein Vertrag zwischen zwei
Charakteren — und davon gibt es bisher nur einen, die Anstellung.

Offen ist auch, ob NPCs den Beruf ergreifen. Ohne das ist er nur für Spieler da, und ein
Spieler, der drei Tage nicht hereinschaut, ist ein Bauherr, auf den niemand warten will.

_Fertig, wenn:_ Man kann ein Haus bestellen, statt es zu bauen. (aus dem alten Phasenplan)

### 47. Ansehen und Ruf

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 15): Der Ruf ist eine Zahl am Charakter,
die aus Taten entsteht; ein Teil davon geht als Ansehen des Hauses auf den Erben über. Er
wirkt als Schicht in der Zuneigung und als Bedingung, wo bisher „Ruf" nur behauptet wurde —
beim Geldverleiher, in der Zunft, bei der Wahl.

Zu entscheiden:

- **Welche Tat wie viel?** Das ist eine lange Liste und der eigentliche Aufwand. Wichtiger
  als die Zahlen ist die Symmetrie: Was Ansehen kostet, muss auch zu gewinnen sein, sonst
  ist der Ruf eine Einbahnstraße nach unten.
- **Klingt er ab?** Ja — sonst ist ein Fehltritt mit zwanzig ein Urteil für sechzig Jahre.
  Dieselbe Rechnung wie beim Verfall der Zuneigung, aus dem Tick der letzten Änderung.
- **Wie viel erbt der Nachfolger?** Zu viel, und ein Neuling hat gegen alte Häuser keine
  Chance; zu wenig, und die Dynastie ist keine. Ein Bruchteil, gedeckelt, ist vermutlich
  richtig.
- **Sieht man ihn?** Ein Ruf, den niemand ablesen kann, wirkt nur verdeckt. Vermutlich als
  Wort statt als Zahl — dieselbe Entscheidung wie bei der Wesensart, und aus demselben
  Grund: Zahlen laden zum Ausrechnen ein.
- **Die unehrlichen Gewerbe.** Henker, Abdecker, Totengräber: gut bezahlt, weil sie Ansehen
  kosten. Zu klären ist, ob die Stadt sie braucht (dann muss jemand sie tun) und ob man aus
  ihnen wieder herauskommt.

_Fertig, wenn:_ Wer sich anständig verhält, merkt es an der Stadt — und wer nicht, auch. (aus dem alten Phasenplan)

### 6. Kämpfe und Verletzungen

Feindliche Interaktion soll körperliche Folgen haben, nicht nur Beziehungswerte
verschieben. Zu entwerfen: Wer darf wen angreifen, was schützt (Wachen, Mauern, Stand?),
was kostet es an Aktionspunkten und Ansehen, und wie verhindert man, dass Stärkere
Schwächere beliebig zurichten — gerade Neulinge. Am Rand hängt daran auch, ob Mord ein
Weg ist, an ein Erbe oder ein Amt zu kommen.

**Die Auflösung steht inzwischen fest:** über die Fertigkeit **Kämpfen** (siehe
`KONZEPT.md`, Abschnitt 7). Damit ist geklärt, _womit_ gekämpft wird — nicht aber, was
dabei herauskommt. Offen bleiben die Anlässe (Überfall auf einen Transport, Raub, Streit
mit der Konkurrenz, Dienst in der Stadtwache), der Ausgang bei ungleichen Stufen und
die Frage, ob ein Kampf tödlich enden kann. Letzteres hängt unmittelbar an 4.2: Ein Tod
durch Gewalt läuft durch dieselbe Erbfolge wie der Tod durch Alter, und damit wäre Mord
tatsächlich ein Weg an ein Erbe.

Wichtig für den Zuschnitt: Der Raub braucht Ware, die unterwegs ist — also `shipment`
aus 4.9 oder wenigstens den Transport innerhalb einer Region. Ohne das gibt es nichts zu
überfallen.

_Fertig, wenn:_ Ein Überfall geht aus, ohne dass jemand die Regeln kennen muss, um ihn zu überleben. (aus dem alten Phasenplan)

### 23. Räuber als Beruf

**Ein Beruf, den man ergreift wie jeden anderen.** Wer ihn wählt, baut eine Bande auf —
das sind Angestellte wie in jeder Werkstatt, nur ist der Ertrag nicht Ware, sondern
Beute: Überfälle auf Händler, Einbrüche in Häuser und Betriebe.

Das Schöne daran ist, dass es fast nichts Neues braucht. Bande = `employment`, Unterschlupf
= ein Gebäude, Beute = Waren und Münzen, die den Besitzer wechseln. Was fehlt, ist der
Ausgang: Ob ein Überfall gelingt, entscheidet der Kampf (Punkt 6), und wogegen er sich
richtet, entscheiden die Ereignisse aus 4.8. Deshalb steht der Räuber hinter beiden.

Zu entwerfen ist vor allem das **Gegengewicht**. Ein Beruf, der nimmt, statt herzustellen,
braucht ein Risiko, sonst ist er die dominante Strategie:

- Die **Stadtwache** (4.7c ✓) ist das offensichtliche — sie wartet seit ihrem Bau auf
  genau diese Aufgabe.
- **Zuneigung und Ruf**: Wer beim Rauben erkannt wird, verliert sie bei den Bestohlenen
  und ihren Häusern. Das trifft einen Räuber dort, wo es weh tut: bei der nächsten Wahl
  und bei der Partnersuche.
- **Verfolgung**: Was passiert mit einem überführten Räuber? Kerker, Pranger, Verbannung
  — und wer spricht das Urteil? Das Stadtgericht aus Schultheiß und Schöffen (Punkt 32).

Offen ist auch, ob NPCs den Beruf ergreifen. Die Persönlichkeitsachsen liegen bereit —
Mut und Verträglichkeit warten seit 4.4a auf eine Handlung, und Rauben wäre für beide
die natürlichste.

**Entschieden (16.08.2026): Ein Überfall braucht einen Täter.** Die Zufalls-Raubzüge aus
4.8 sind ein Platzhalter und sollen verschwinden. Ein Überfall geht künftig von einer
Person aus — NPC oder Spieler —, und wo niemand raubt, wird auch niemand beraubt. Das ist
mehr als eine Umbuchung derselben Zahl: Es macht den Verlust zurechenbar (jemand hat die
Münzen jetzt), es gibt der Stadtwache einen Gegner statt einer Wahrscheinlichkeit, und es
verhindert Sätze wie den im Rathaus — „Stadtwache: 0 Wächter — mit 2 Raubzügen im Jahr
ist zu rechnen" —, die einer Stadt ein Verbrechen ankündigen, das niemand begeht.

In Grünau war das am 16.08. konkret zu sehen: Alheid Schmied wurde zweimal überfallen
(Winter 96, Sommer 97, 11 und 6 Münzen) in einer Stadt aus acht besitzlosen Einwohnern,
von denen keiner ein Räuber ist. Die Münzen sind niemandem zugefallen, sie sind
verschwunden — und das in einer Wirtschaft, der ohnehin jede Münze fehlt (Punkt 63).

**Vollzogen mit 5.40: Die Zufalls-Raubzüge sind entfernt.** Den Ausschlag gab ein zweiter
Blick auf dieselbe Stadt. Grünau stand nach 97 Spieljahren bei 109 Münzen in der Kasse und
hatte nie ein Wachhaus — `RAID_SHARE` nimmt ein Viertel der Stadtkasse, zweimal im
Spieljahr, und deckelte sie damit strukturell unter den 420 Münzen, die ein Wachhaus samt
Rücklage kostet. Die Stadt konnte sich die Wache nicht leisten, weil ihr das Fehlen der
Wache das Geld nahm. Eine Armutsfalle, aus der sie nicht selbst herausfand: Ohne Kasse
kein Bau, ohne Bau keine Kasse.

Was gegangen ist: `raidChance`, `GUARD_EFFECT`, `loot`, `RAID_SHARE`, `RAIDS_PER_YEAR`,
der Raub-Zweig in `hazardService` samt Zielauswahl und die Sicherheitszeile im Rathaus.
Was geblieben ist: die Ereignisart `RAID`, damit die Chronik alte Raubzüge weiter erzählen
kann, und das Wachhaus als Vorlage — es sagt jetzt in seiner Beschreibung, dass es zurzeit
nichts zu bewachen gibt, statt 300 Münzen für nichts zu nehmen. Der NPC-Bürgermeister
spart nicht mehr darauf: In `fehlenderBau` stand es an erster Stelle, jetzt kommen Schule
und Unterkunft.

Damit ist dieser Punkt kein Aufräumen mehr, sondern eine Lücke: **In Grünau geschieht
zurzeit nur noch Feuer.** Was hier entworfen wird — Räuber mit Gesicht, eine Wache mit
Gegner —, füllt sie.

_Fertig, wenn:_ Ein NPC ergreift den Beruf, und die Stadt reagiert darauf. (aus dem alten Phasenplan)

### 7. Verhaltensregeln der NPCs

**Zum großen Teil erledigt (Phase 4.6b).** NPCs essen, arbeiten, ziehen unter ein Dach
und werben — entschieden aus den Persönlichkeitsachsen, nicht aus einer Regel je Lage.
Die Kadenz ist entschieden: **so oft wie Spielercharaktere**, also über dasselbe
Aktionsbudget gedrosselt. Ein eigener Test lässt die Welt fünf Spieljahre ohne Spieler
laufen.

Offen bleiben die Gewichte der übrigen drei Achsen — **Mut**, **Ehrgeiz** und
**Verträglichkeit** tragen noch keine Handlung. Sie bekommen sie mit den Systemen, zu
denen sie gehören: Kampf und Wachdienst (Punkt 6), Kandidatur und Ämter (4.7), Fehde und
Nachgeben (4.7). ~~Dazu kommen die Handlungen, die es noch nicht gibt: einkaufen, was nicht
Nahrung ist, renovieren, ausbauen, ein Grundstück kaufen, sich anstellen lassen.~~ Die gibt es
inzwischen alle (Punkt 30); offen sind hier nur noch die drei Achsen und die Befehle.

Und die indirekten Befehle an eigene Geschwister-NPCs (anstellen, verheiraten, ins Amt
schicken) fehlen weiterhin — sie brauchen Anstellung (4.6c) und Ämter (4.7).

## Besitz und Familie

### 77. Was das Inventar noch nicht kann

**Gebaut ist die Grenze** (5.33): Zwanzig Stück am Leib, dazu, was das Dach hergibt,
geprüft an der einen Stelle, durch die jeder Zugang führt. Drei Fragen bleiben offen —
alle drei erst fällig, wenn der Warenkatalog wächst.

- **Gezählt wird in Stücken, nicht in Pfund.** Ein Gewicht je Ware hätte mehr Farbe: Ein
  Bruchstein ist kein Kräuterbüschel. Verworfen wurde es, weil jede künftige Ware einen
  Wert bräuchte und „17 von 60 Pfund" sich schlechter überschlagen lässt als „17 von 60
  Stück". Die Entscheidung lässt sich nachholen, ohne dass mehr als die Innereien von
  `inventory.logic.ts` sich ändern — fällig mit Punkt 15, sobald Werkzeug und Waffen
  dazukommen, denn spätestens dann steht ein Amboss neben einer Nadel in derselben Zeile.
- **Die Kammer trägt keine Einzelstücke.** Solange eine Ware nur eine Menge ist, geht das
  auf; ein Schwert mit einem Namen, ein Gewand mit einem Zustand oder ein Erbstück
  (`KONZEPT.md`, Abschnitt 6) verlangt eine Zeile je Gegenstand statt je Sorte. Das ist
  derselbe Umbau, den Punkt 20 (Verschleiß) ohnehin verlangt.
- **Beim Tod fällt sie einfach weg.** `Inventory` hängt per `onDelete: CASCADE` am
  Charakter; was jemand bei sich hatte, ist mit ihm verschwunden. Für Brot ist das
  gleichgültig, für ein Erbstück nicht. Gehört zu Punkt 51 (Mitgift, Testament, Stiftung)
  und wird mit ihm entschieden.

**Was heute schon zu beobachten wäre:** Der Messlauf über 400 Ticks kannte keinen einzigen
Fall von `CHAMBER_FULL` — die vollste NPC-Kammer hielt vier Laibe Brot, weil Ware seit
5.24 dort liegen bleibt, wo sie entsteht. Die Grenze trifft heute nur den Spieler, der
hortet. Beißt sie später auch bei NPCs, ist das ein Befund und keine Panne: Dann hat einer
mehr, als er tragen kann, und muss etwas damit anfangen.

### 20. Verschleiß von Gegenständen

**Für die Kleidung entschieden (4.11):** Ein Gewand hält drei Spieljahre, dann ist es hin
— gespeichert wird nur der Zeitpunkt des Anziehens, alles andere ist eine Rechnung. Das
ist die Bauart, die auch für den Rest taugt, und der Beleg, dass sie trägt.

**Nicht nur Häuser verfallen, sondern auch alles, was man besitzt.** Ohne das kauft
niemand ein zweites Mal: Ein Mantel, ein Hammer und ein Schwert werden einmal gekauft und
halten ewig, und damit bricht die Nachfrage ein, sobald jeder einmal ausgestattet ist.
Der Schneider hätte nach einer Generation nichts mehr zu tun. Der Verfall ist also keine
Strafe, sondern die **Voraussetzung dafür, dass Handwerk ein Beruf bleibt** und nicht ein
einmaliger Auftrag.

Zu entscheiden ist, woran der Verschleiß hängt. Drei Möglichkeiten, mit unterschiedlichen
Folgen:

- **An der Zeit.** Ein Mantel hält so viele Spieljahre, dann ist er hin. Gleiche Bauart
  wie beim Gebäude (4.5), lässt sich träge rechnen — aber er verschleißt auch in der
  Truhe, was seltsam ist.
- **Am Gebrauch.** Ein Werkzeug verliert bei jeder Schicht etwas, Kleidung bei jedem
  Winter, eine Waffe bei jedem Kampf. Trifft die Sache genauer und braucht eine Zählung
  je Stück statt je Stapel — der Vorrat ist heute eine Menge, kein Bestand einzelner
  Dinge.
- **Beides.** Realistisch und zwei Regeln, wo eine reichen könnte.

Daran hängt die größere Frage: **Bleiben Gegenstände Stapel oder werden sie einzeln?** Ein
Zustand je Stück heißt eine Zeile je Stück — bei Brot wäre das absurd, bei einem Schwert
richtig. Vermutlich läuft es auf eine Trennung hinaus: Verbrauchsgüter bleiben eine Menge,
Ausrüstung wird einzeln geführt. Diese Entscheidung fällt spätestens mit der ersten Ware,
die länger hält als ein Bissen.

**Entschieden am 11.10.2026: am Gebrauch.** Ein Werkzeug nutzt sich je Schicht ab, Kleidung je
Winter, eine Waffe je Kampf. Dafür wird **Ausrüstung einzeln geführt**, Verbrauchsgüter
bleiben eine Menge. Gebaut wird das mit der ersten Ware, die länger hält als ein Bissen.

_Fertig, wenn:_ Ein Handwerk bleibt ein Beruf und wird nicht ein einmaliger Auftrag. (aus dem alten Phasenplan)

### 38. Adoption

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 1): Ein Haus kann ein Kind aufnehmen, das
nicht von ihm abstammt. Es erbt wie ein leibliches und kann zum Erben benannt werden; die
Abstammung bleibt unverändert, es wechselt die Zugehörigkeit zum Haus. Damit hat ein Haus
ohne leibliche Kinder einen Weg weiter — und die Ehe für alle ist keine Falle.

Zu entscheiden ist, **wer abgegeben werden darf und was es kostet**:

- **Waisen ja — aber Kinder aus lebenden Häusern?** Ein Kind von seinen Eltern
  wegzuverhandeln ist der interessantere Fall (zwei Spieler, eine Verhandlung) und der
  heiklere. Wenn, dann sicher nur mit Zustimmung beider Elternteile.
- **Was hindert den Missbrauch?** Ohne Kosten adoptiert ein Haus so viele Kinder, wie es
  bekommen kann, und hat nie wieder ein Erbenproblem. Denkbar sind Aktionspunkte, eine
  Gebühr an die Stadt, eine Zahl je Haus, oder die Zuneigung als Bedingung: Man nimmt kein
  Kind an, das einen nicht mag.
- **Was sagt das Kind?** Ein Mündel mit eigener Persönlichkeit, das nach Zuneigung
  entscheidet, wäre folgerichtig — dann ist Adoption Werbung um ein Kind statt einer
  Verfügung über es.
- **Wie hält es die Chronik?** Die Annahme gehört festgehalten, und der Stammbaum (heute
  eine Liste aus `motherId`/`fatherId`) muss sie zeigen können, ohne die Abstammung zu
  verfälschen.

Fällig ist der Punkt mit der Ehe für alle: Ohne Adoption wäre sie eine Erlaubnis, die das
Haus kostet.

_Fertig, wenn:_ Ein Haus ohne leibliche Kinder hat einen Weg weiter. (aus dem alten Phasenplan)

### 51. Mitgift, Testament und Stiftung

Drei Wege, auf denen Vermögen den Besitzer wechselt, ohne dass jemand kauft oder stirbt.

- **Die Mitgift** (`KONZEPT.md`, Abschnitt 1) macht die Heirat zwischen zwei Häusern zur
  Verhandlung. Zu klären: wer sie zahlt (historisch die Familie der Braut — hier besser
  beide oder frei verhandelt, weil das Konzept kein Geschlecht bevorzugt), ob sie beim Tod
  zurückfällt, und was geschieht, wenn niemand zahlen kann. Bei NPC-Ehen braucht es eine
  Regel, sonst heiratet niemand mehr.
- **Das Testament** erlaubt einzelne Vermächtnisse neben der Erbregel. Zu klären: ob es
  Pflichtteile gibt (das Konzept kennt bereits einen gesetzlichen Anteil der übrigen
  Kinder — ein Testament, das ihn aushebelt, macht ihn wertlos), und ob es Schulden vor
  Vermächtnissen bedient (ja, siehe Punkt 43).
- **Die Stiftung** ist die Ausgabe für ein altes, reiches Haus: ein öffentliches Werk auf
  eigene Kosten, das Ansehen über den Tod hinaus bringt (Punkt 47). Zu klären: ob der
  Stifter mitbestimmt, was gebaut wird, oder ob er nur zahlt — und ob sein Name daran
  hängen bleibt. Er sollte, sonst ist es eine Spende.

_Fertig, wenn:_ Eine Heirat zwischen zwei Häusern kostet etwas, und ein Testament sagt, wer was bekommt. (aus dem alten Phasenplan)

## Die größere Welt

### 31. Die Karte als Sechseckraster

**Entschieden (`KONZEPT.md`, Abschnitt 2):** Die Karte wird ein Raster aus Sechsecken.
Jede Kachel hat eine Lage und eine Art — Gebirge, Wald, Grasland, Sumpf, Gewässer —, und
die Art bestimmt, welche Rohstoffe dort zu gewinnen sind. Eine Kachel fasst eine begrenzte
Zahl von Gebäuden; eine wachsende Stadt erstreckt sich über mehrere.

**Das Gebaute weicht ab.** Heute steht `regionLink` mit einer Entfernung je Verbindung, aus
der Zeit der Ortsliste. Der Umbau ist die eigentliche Arbeit an diesem Punkt und noch nicht
zugeschnitten. Offen ist:

- **Wie groß ist eine Kachel?** Daran hängt alles Weitere. Zu klein, und eine Stadt ist ein
  Fleckenteppich aus zehn Kacheln; zu groß, und die Expansion findet nie statt. Der
  Prüfstein: Grünau soll in absehbarer Spielzeit an seine erste Grenze stoßen.
- **Wie entsteht die Landschaft?** Von Hand entworfen (schön, aber endlich) oder erzeugt
  (unendlich, aber beliebig). Für eine Welt mit einer Startstadt reicht Handarbeit; für
  die zweite und dritte Stadt vermutlich nicht.
- **Was gibt der Sumpf her?** Und allgemein: die Zuordnung Kachelart → Rohstoff. Das
  gehört zum Warenkatalog (Punkt 15). Nicht jede Kachel muss etwas abwerfen — eine
  Landschaft, in der alles nutzbar ist, ist ein Vorratsschrank.
- **Was wird aus der Entfernung?** Sie soll sich aus den Lagen rechnen statt gespeichert zu
  werden. Das berührt Reisezeit, Transportkosten und `shipment` — alles, was heute an
  `regionLink` hängt.
- **Wie stark mindert Bebauung den Ertrag?** Das ist die Stellschraube, an der die ganze
  Mechanik hängt. Zu schwach, und niemand verdichtet; zu stark, und die erste Hütte
  ruiniert eine Kachel. Gesucht ist eine Kurve, bei der die ersten Bauten wenig kosten und
  die letzten viel — dann entsteht der dichte Kern von selbst.
- **Was ist eine Stadt, wenn sie eine Fläche ist?** Heute ist `region` ein Ort und ein
  Charakter hält sich in einem auf. Erstreckt sich eine Stadt über Kacheln, muss die
  Zugehörigkeit zur Stadt von der Lage getrennt werden — und der Transport innerhalb der
  Stadt braucht dieselbe Rechnung wie der zwischen Städten, nur kürzer.
- **Wann verschmelzen zwei Städte?** Berühren sich ihre Gebiete, ist die Verschmelzung
  naheliegend — und niemand will sie, dessen Amt dabei verschwindet. Denkbar sind eine
  Abstimmung beider Bürgerschaften, ein Übergewicht nach Einwohnern, oder gar keine
  Verschmelzung: zwei Städte, die aneinandergrenzen, bleiben zwei Städte. Die letzte
  Variante ist die billigste und vermutlich die klügste, solange nicht klar ist, was der
  Konflikt spielerisch hergibt.

Fällig ist das nicht sofort: Solange es eine Stadt gibt, tut die Ortsliste ihren Dienst.
Fällig wird es mit der **zweiten Stadt** oder mit der **Erschließung**, denn beides fragt
nach einer Richtung, und eine Richtung hat eine Liste nicht.

_Fertig, wenn:_ Eine Stadt verdichtet sich von selbst, ohne dass es eine Vorschrift gibt. (aus dem alten Phasenplan)

**Entschieden am 13.12.2026** (mit Dominik) — die Karte wird **vor** Reisen und zweiter Stadt
gebaut, weil eine Gründung nach dem Wohin fragt und eine Liste darauf keine Antwort hat:

- **Eine Kachel ist ein Dorf samt Feldern**, ein, zwei Wegstunden. Grünau ist eine
  Stadtkachel mit einem Ring Umland; Wachsen heißt Nachbarkacheln erschließen.
- **Grünau und sein Umland bleiben von Hand gesetzt**, die Landschaft darum wird aus einer
  festen Saat erzeugt.
- **Eine Stadt erstreckt sich über mehrere Kacheln.** Erweitern (Nachbarkachel) und Gründen
  (keine Nachbarstadt) unterscheidet die Karte, nicht der Handelnde — wie in `KONZEPT.md`.
- **Tragfähigkeit statt Obergrenze.** Eine Kachel ernährt eine gewisse Zahl Menschen; darüber
  wird jeder Kopf ärmer. Weich, damit niemand wegen einer Zahl zieht, sondern weil es sich
  anderswo besser lebt (Punkt 129).
- **Ein Dorf wird zur Stadt, indem es Felder in Wohnraum umwandelt** — es tauscht den Ertrag
  seiner Kachel gegen Platz und muss sein Essen dann anderswo holen. Daraus entstehen Umland
  und Handel von selbst.
- **Gründen ist eine Handlung, kein Typ von NPC.** Wer sie ausführt, ist der Lokator — Spieler
  wie NPC, über denselben Weg. Man tut es einmal im Leben; laufend ist das Danach: Der
  Gründer wird Schulze, verteilt Land, wirbt Siedler, hält die Kasse über die Freijahre.
  Vorbild ist die hochmittelalterliche Rodungssiedlung.

**Gebaut mit 0.12.0:**

- Tabelle `tiles` (axiale Koordinaten `q`/`r`, Art, `RegionId`), Logik in `hex.logic.ts` und
  `landscape.logic.ts`, Migration 0034 für die laufende Welt, Seite `/map` (auch für Gäste).
- **Die Karte:** 217 Kacheln (8 Ringe), Saat 13. Flecken aus Grasland, Wald, Sumpf; Gebirge in
  zwei, drei Graten; ein Fluss mit Schlenkern von Rand zu Rand. Grat und Fluss halten Abstand
  zur Mitte.
- **Ohne Wirkung auf den Ablauf**, aus zwei Gründen: Kein Teil des Spiels fragt nach der Karte
  (auch `distanceInTicks` in `regionLinks` liest bis heute niemand), und die Karte würfelt mit
  eigener Saat und heißt ihre Kacheln nach der Lage — sie nimmt dem Spiel weder Würfel noch
  UUIDs weg. Messlauf aus der Sicherung vom 13.12. (100 Ticks) und aus frischer Welt (300 Ticks), vorher/nachher: bitgleich bis auf die Laufzeit.
- `seedCity` setzt eine Stadt auf `CityBlueprint.lage` und weigert sich bei besetzten Kacheln,
  bevor es etwas anlegt.

**Tragfähigkeit, entschieden am 14.12.2026 und gebaut mit 0.13.0:**

- **100 Bauplätze je Kachel**; der Ertrag einer Kachel folgt `1 − (n/100)²`
  (`carryingCapacity.logic.ts`). Grundstücke tragen dafür ihre Kachel (`TileId`, Migration 0035).
- **Ist die Stadtkachel voll, baut die Stadt nebenan**, in dieser Folge: eine Kachel, die schon
  Stadt ist (die vollste zuerst) → freies, bebaubares Land (kostet nichts) → Umland ohne
  Grundbedarf, die billigste Ware zuerst → Wolle → Korn zuletzt. Dominik: „Wenn man sich so von
  der Nahrungsproduktion abschneidet, wäre das schlecht.“
- **Gemessen** (Sicherung vom 14.12., 500 Ticks, Saaten 1 und 2, vorher/nachher; dazu frische
  Welt, 300 Ticks): Grünau stößt in beiden Läufen an die Grenze (98 → 100) und baut danach 24
  bzw. 30 Plätze auf die **Kräuterwiese** (Ertrag 94 bzw. 91 %). **Die Wirkung ist fast null,
  und zwar mit Absicht:** Gewählt wird die am wenigsten knappe Ware, und Kräuter lagen zu 2 Münzen
  tausendfach auf dem Markt (4326 Stück in der laufenden Welt am 15.12., 5469 am Ende von Saat 2; am Ende von Saat 1 keine mehr). Saat 1 bitgleich bis auf den Kartenabschnitt des
  Berichts; Saat 2 endet mit 19 Kräutern weniger (5469 statt 5488). Die frische Welt erreicht
  die Grenze nicht (32 Plätze) und bleibt bitgleich.
- **Nebenbefund:** Grünau weist in 500 Ticks 26 bis 32 Bauplätze aus — so schnell wie nie in
  der laufenden Welt (zuletzt 14 in 600 Ticks). Die Kräuterwiese ist in einigen tausend Ticks
  voll; danach geht es an Steinbruch, Erzgrube und Wald.
- **Ebenfalls aufgefallen:** über 5000 Kräuter auf dem Markt (Saat 2) — ein Überfluss, der in keinem
  Verhältnis zum Verbrauch steht. Ein eigener Befund, noch nicht untersucht.

**Neues Umland, gebaut am 15.12.2026 mit 0.14.0** (`umland.logic.ts`, `umlandService.ts`).
Dominik: „Wenn sich Grünau über zwei Kacheln erstreckt, dann kommen ja auch neue Umländer hinzu
und die können ja wieder erschlossen werden.“

- **Wo:** auf freien Kacheln neben jeder Kachel, auf der die Stadt Bauland hat. Wiese gibt Korn,
  Wolle oder Kräuter, Wald Holz, Fels Stein oder Erz; Sumpf und Wasser nichts.
- **Wie:** eine Amtshandlung, dann Lohnarbeit wie beim Bauland (zwanzig Schichten je Fläche aus
  der Stadtkasse). Am Ende wird verpachtet, nicht versteigert. Es läuft immer nur eine
  Erschließung, Bauland eingerechnet.
- **Wann ein NPC es tut:** wenn es keine unverpachtete Fläche mit mindestens halbem Ertrag gibt
  **und** nichts von der Ware am Markt liegt. Korn vor Wolle vor dem Rest, und vor dem Bauland.
- **Gemessen** (dieselbe Sicherung und Saaten wie bei 0.13.0): **kein einziges Mal ausgelöst**,
  alle drei Läufe bitgleich bis auf die geänderten Berichtszeilen. Der Grund: Neben der
  Kräuterwiese liegt nur eine nutzbare freie Kachel, eine Wiese (0,2), also kommen nur Korn, Wolle und Kräuter in Frage. Korn liegt in beiden Läufen am Markt, Wolle in Saat 1, Kräuter in Saat 2. Für Kräuter in Saat 1 und Wolle in Saat 2 gab es am Ende kein Angebot; dort war vermutlich eine Fläche frei — der Bericht weist Pachten je Ware nicht aus, das ist also erschlossen, nicht gemessen. In der frischen Welt verlässt die
  Stadt ihren Kern nicht. **Dass ein NPC es tut, belegt bisher nur ein Test** mit künstlich
  verpachteten Feldern, kein Messlauf.

**Offen, in dieser Reihenfolge:** Gründen als Handlung → Reisen (41). `regionLinks` bleibt vorerst, weil `cityOf` und `umlandOf` daran
hängen; die Entfernung rechnet künftig die Karte.

### 119. Die zweite Stadt

Gründung auf einer Kachel ohne Nachbarstadt (Punkt 31); alles, was heute regionsblind ist,
wird regionsfähig. Der eigentliche Umbau — jede Abfrage, die stillschweigend „die
Startstadt" annimmt, muss danach zwei Orte vertragen. **Vorher zählen**, wie viele Stellen
das wirklich sind, statt es zu schätzen.

_Fertig, wenn:_ Zwei Städte laufen nebeneinander, jede mit eigener Kasse, Wahl und Chronik.

**Erster Schritt, beschlossen am 10.12.2026: Grünau wird zur Blaupause.** Bevor eine zweite
Stadt kommt, wird die eine so gebaut, als gäbe es mehrere — ohne Sechseckkarte (Punkt 31),
auf der heutigen Ortsliste. Belegt wird das doppelt: Ein Messlauf aus derselben Sicherung muss
vorher und nachher **bitgleich** sein (am Spiel ändert sich nichts), und ein Test mit einer
zweiten Stadt, die es nur im Test gibt, zeigt, dass keine der anderen etwas wegnimmt. Denn mit
einer einzigen Stadt fällt eine stadtblinde Abfrage nie auf — sie liefert zufällig das Richtige.

**Gezählt am 10.12.2026** (alle Abfragen in `src/lib/server` und `src/routes` ohne
Ortsbezug, einzeln durchgesehen). Die Lage ist besser als befürchtet: 13 der 16 Schritte des
Takts nehmen die Stadt schon als Parameter, die übrigen drei (Familie, NPC-Handlungen, Sterben)
gehen über Personen und dürfen weltweit bleiben. Markt, Arbeitssuche, Partnersuche, Zuzug,
Wahl, Steuer, Armenspeisung, Waisen, Notunterkunft, Brände und die Seiten für Markt, Arbeit,
Leute und Rat fragen schon nach der Stadt. **Echte Lücken:**

1. **Der Takt kennt eine Stadt.** `tickWorld` sucht sie über `findStartRegionId` und nimmt die
   erste. Daraus wird eine Schleife über alle Städte.
2. **Die Zehnt-Bemessung zählt alle Pachten der Welt** (`bemessungsgrundlage` in
   `mayorService`, `Lease.count()` ohne Ort). Im Code schon als Stelle für die zweite Stadt
   vermerkt.
3. **`getAreas` liefert alle Pachtflächen der Welt.** Daraus wählen der NPC (in jeder
   Lageaufnahme), die Seite „Land“ und die Gebäudeseite. Mit zwei Städten pachtete man im
   Umland der anderen.
4. **Die Gebäudeseite rechnet mit der Stadt des Betrachters statt der des Gebäudes:** Standgeld,
   Schulgeld und die Amtsdaten. Mit einer Stadt dasselbe, mit zwei falsch.
5. **Der Weltaufbau ist Grünau.** `seedWorld` legt Stadt, Gassen, Umland und Stadtgebäude aus
   festen Konstanten an. Daraus wird ein `seedCity(…)`, dem man die Daten einer Stadt übergibt —
   die eigentliche Blaupause.

**Bleibt, wie es ist, mit Begründung:** `findStartRegionId` für neue Spielfiguren (wo man
anfängt, ist eine eigene Frage, Punkt 49) und als Rückfall der Chronik für Besucher ohne Figur.
`cityOf` ordnet eine Umlandfläche der Stadt zu, mit der sie verbunden ist; das trägt, solange
jedes Umland genau **eine** Stadt hat. Diese Bedingung wird als Test festgehalten, statt sie
stillschweigend vorauszusetzen.

**Gebaut mit 0.11.10 (13.12.2026).** Alle fünf Lücken sind geschlossen, und beim Bauen kam
eine **sechste** dazu: `seedWorld` suchte die Grundstücke der Stadtgebäude nur nach der
Adresse. Eine zweite Stadt mit eigenem „Am Markt 1“ hätte ihr Rathaus in Grünau gebaut.
Grünau ist jetzt der Datensatz `GRUENAU`, angelegt von `seedCity`; der Takt geht über
`findCityIds`, die älteste Stadt zuerst.

**Belegt:**

- **Bitgleich.** Messlauf aus der Sicherung vom 13.12. (100 Ticks, Saat 1) und aus frischer
  Welt (300 Ticks, Saat 86), vorher und nachher: Die Berichte unterscheiden sich nur in der
  Laufzeit (+3 % und +2 %, beide Paare liefen gleichzeitig; dazu kommt eine Abfrage mehr je
  NPC für `umlandOf`).
- **Zwei Städte im Test** (`twoCities.spec.ts`, mit der Teststadt Talheim aus
  `testCities.ts`): eigene Stadtgebäude, eigene Gründer, getrenntes Umland, keine Pacht in der
  fremden Stadt, der Takt bedient beide. Jede der Lücken, probeweise wieder eingebaut, macht
  genau einen dieser Tests rot.
- **Zwei Städte über 150 Ticks** (`twoCitiesApart.spec.ts`, im Projekt `sim`): Arbeit, Pacht,
  Besitz, Wohnung, Ehe und Kinder bleiben in der eigenen Stadt. **Dieser Lauf allein beweist
  die Pachtregel nicht:** Mit der Lücke wieder eingebaut blieb er grün, weil die eigenen
  Flächen in der Liste zuerst stehen und in 150 Ticks niemand zur fremden griff. Die Regel
  sichert der kurze Test.

**Entschieden am 15.12.2026** (mit Dominik) — wie ein Dorf entsteht:

- **Wer zieht mit:** der Gründer mit Familie und etwa fünf bis acht Freiwillige, am liebsten
  Leute ohne Haus und Betrieb.
- **Was es kostet:** Geld, Brot und Baumaterial bringt der Gründer selbst mit. So bleibt es
  etwas, das man einmal im Leben tut.
- **Wann NPCs gründen:** selten — wenn einer reich und ehrgeizig ist und in seiner Stadt kein
  Bauland mehr findet.
- **Reihenfolge:** das Dorf als kleiner Anfang (Felder auf der eigenen Kachel; zuerst messen, ob
  es die erste Zeit übersteht) → Gründen als Handlung → Reisen und Umziehen (41) → Handel durch
  Mitnehmen. Neue Spieler beginnen vorerst weiter in Grünau.

**Ein Dorf gründen, gebaut mit 0.16.0 (26.12.2026)** — der erste Schritt der Reihenfolge, vorerst
nur für Spieler. Auf der Karte sind freie Plätze gestrichelt umrandet; wer einen wählt und einen
Namen gibt, gründet dort (`village.logic.ts`, `villageService.ts`):

- **Der Platz:** Mitte und erster Ring frei und auf der Karte, kein Wasser, mindestens drei
  Kacheln bis zur nächsten Stadtkachel.
- **Was es kostet:** 200 Münzen in die Dorfkasse; dazu muss man 10 Brote und 4 Bretter (eine
  Kate) dabeihaben. Einmal im Leben (`regions.FounderCharacterId`, Migration 0036).
- **Was entsteht:** ein Dorf aus derselben Blaupause wie Grünau (`seedCity`) — Dorfplatz mit vier
  Grundstücken, Rathaus und Markt darauf, der dritte Platz gehört dem Gründer; im Ring ein Acker
  (Korn, zwei Flächen) und ein Wald. Keine Schmiede, keine Unterkunft, kein Waisenhaus.
- **Wer mitzieht:** Ehepartner und Kinder unter sechzehn. Eine Anstellung in der alten Stadt
  endet, das Dach dort auch; Haus und Betriebe bleiben dem Gründer.
- **Der Gründer ist Schulze**, eine volle Amtszeit lang, danach wird gewählt.
- In beiden Chroniken steht die Gründung (`VILLAGE_FOUNDED`).

**Eine Kontrollrunde** (Probe mit Gründerin als untätigem Spieler, NPC-Ehemann und Kind, 300
Ticks nach 200 Ticks Grünau): Alle drei leben am Ende, gegessen wird regelmäßig, nach dem
Proviant kaufen sie Brot nach, und nach fünf Jahren wählt das Dorf. **Offen:** Nach 300 Ticks hat
die Familie kein Haus — die Gründerin tut als untätiger Spieler nichts, und der Ehemann kaufte den
vierten Platz und baute darauf eine Werkstatt statt eines Hauses. Ungeprüft, woher das
nachgekaufte Brot kam; einen Bäcker gibt es im Dorf nicht.

**Freiwillige, gebaut mit 0.17.0 (26.12.2026).** Mit dem Gründer ziehen bis zu acht Erwachsene aus
der alten Stadt, samt ihren Kindern unter sechzehn (`chooseVolunteers`):

- **Wer von einem Betrieb, einer Pacht oder einem Amt lebt, bleibt.**
- **Wer nichts besitzt, geht zuerst, wer nur ein Wohnhaus hat, danach** — das Haus behält er.
  Die erste Fassung ließ nur Besitzlose ziehen; in Grünau besaßen am 26.12. aber 46 von 47
  erwachsenen NPCs ein Haus, und mitgekommen wäre niemand.
- **Die Mutigen zuerst** — die erste Handlung, an der der Mut hängt. Wer vorsichtig ist (Mut ≤ 0),
  bleibt. Ehepaare ziehen gemeinsam, mit dem Mut beider im Mittel.
- Das Dorf hat dafür eine zweite Gasse: acht Grundstücke statt vier.

**Kontrollrunde** aus der Sicherung vom 24.12. (Spielerin gründet, 300 Ticks): Fünf zogen mit,
Grünau ging von 77 auf 71 und stand am Ende bei 95 (Zuzug füllt nach). Im Dorf lebten am Ende
sieben (eine Geburt), niemand starb; ein Freiwilliger baute gleich eine Zimmerei, später begann
eine Schule. **Offen:** Ein Wohnhaus baute niemand, drei hatten am Ende ein Dach. Die Dorfkasse
sank von 200 auf 63 — in gut hundert weiteren Ticks wäre sie leer. Und der Brotvorrat schrumpfte
von 80 auf 49, ohne Bäckerei im Dorf.

**Als Nächstes:** NPCs, die selbst gründen; Reisen für Spieler kam mit 0.18.0 (Punkt 41).

**Offen für die echte zweite Stadt:** wo neue Spieler anfangen (Punkt 49), Reisen (41) und
Verbindungen zwischen Städten — `umlandOf` schließt Städte als Umland bereits aus.

### 41. Reisen

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 2): Der Aufenthaltsort ist die Bedingung
für Handlungen, die Stadt ist seine Einheit, gereist wird in Zeit — Ziel und Ankunfts-Tick
am Charakter, unterwegs handelt er nicht. Die Grobeinteilung steht ebenfalls: Handgriffe
brauchen Anwesenheit, Anweisungen nicht, gewählt wird am Wohnort.

Zu entscheiden bleibt:

- **Die Liste selbst.** Jede bestehende Handlung muss einmal danach durchgesehen werden,
  ob sie Anwesenheit verlangt. Die Grenze „Handgriff oder Anweisung" trägt die meisten
  Fälle, aber nicht alle: Ist eine Lehrstunde ein Handgriff (dann müssen beide am selben
  Ort sein)? Ist ein Antrag einer? Und der Marktkauf — auf dem Marktplatz sicher, aber in
  einem Laden am anderen Ende der Stadt?
- **Was kostet eine Reise außer Zeit?** Zeit allein ist sauber, aber sie trifft den
  Reichen wie den Armen gleich. Ein Fuhrwerk, das schneller ist und Geld kostet, machte
  daraus eine Wahl — und wäre nebenbei eine Ware mit Wirkung (Punkt 15).
- **Kann man umkehren?** Eine Reise, die man nicht abbrechen kann, ist hart, wenn sich die
  Lage am Ziel ändert. Eine, die man jederzeit abbricht, nimmt der Entfernung ihr Gewicht.
- **Wer reist außer Spielern?** Ohne wandernde NPCs bleibt jede Stadt eine geschlossene
  Bevölkerung — Zuwanderung wäre der Weg, wie eine junge Stadt überhaupt wächst, und
  Abwanderung die Strafe für eine schlecht regierte. Das ist ein eigenes Stück Simulation
  und gehört zur Bedürfnishierarchie (Punkt 7).
- **Wo wohnt man, wenn man unterwegs ist?** Der **Hauptwohnsitz** bleibt, wo er ist —
  Aufenthalt und Zugehörigkeit sind zweierlei (`KONZEPT.md`, Abschnitt 16). Wie man ihn
  verlegt und was das für Bürgerrecht und Besitz bedeutet, gehört zu Punkt 49 und wird
  dort entschieden.
- **Und die Ehe über Entfernung?** Zwei Verheiratete an verschiedenen Orten sind
  spielerisch möglich und mechanisch heikel: Wohnen, Kinder und Zuneigung setzen bisher
  voraus, dass beide am selben Fleck sind.

Fällig wird das mit der **zweiten Stadt** — vorher gibt es nichts, wohin man reisen
könnte. Der Punkt hängt damit an 31.

_Fertig, wenn:_ Wer in einer anderen Stadt etwas will, ist erst einmal ein paar Ticks unterwegs. (aus dem alten Phasenplan)

**Entschieden am 13.12.2026** (mit Dominik):

- **Wohnsitz und Aufenthalt werden getrennt.** `RegionId` bleibt der Wohnsitz; dazu kommen
  `LocationRegionId`, `TravelDestinationId` und `travelArrivalTick`. Gleich mit erfasst:
  **Geburts- und Sterbeort** (`BirthRegionId`, `DeathRegionId`). Gebaut mit 0.11.11 —
  Migration 0033; mit einer Stadt ohne Wirkung auf den Ablauf, weil Aufenthalt und
  Wohnsitz bei allen zusammenfallen und kein Würfel daran hängt (Messlauf aus der Sicherung
  vom 13.12. und aus frischer Welt, vorher/nachher: bitgleich bis auf die Laufzeit).
- **Zuerst die Möglichkeit, dann die Reisenden.** Spieler können reisen; NPCs reisen
  vorerst nicht. Ihre Gründe dafür sind ein eigener Punkt (129).
- **Die Reihenfolge:** Aufenthalt (0.11.11) → zweite Stadt mit Verbindung zu Grünau → Reisen
  für Spieler samt der Liste, was Anwesenheit verlangt → Handel durch Mitnehmen (die Kammer
  reist mit) → später Karawanen (`shipment`, Punkt 120).

**Reisen für Spieler, gebaut mit 0.18.0 (26.12.2026).** Auf der Karte steht, wo man ist und
wohin es geht; der Weg kostet **zwei Stunden je Kachel** (gemessen zwischen den nächsten
Kacheln zweier Orte), ein Dorf in drei Kacheln Abstand liegt also sechs Stunden entfernt.
Unterwegs ist man **nirgends** (`whereabouts`), angekommen wird zu Beginn des Takts, vor
allem anderen. Das Inventar reist mit, ein Fuhrwerk oder andere Kosten gibt es nicht,
umkehren auch nicht — man reist zurück, wenn man angekommen ist.

**Was Anwesenheit verlangt**, die Liste von oben, entschieden nach „Handgriff oder Anweisung":

- **Handgriffe, vor Ort:** am Markt kaufen und verkaufen, eine Stelle antreten und arbeiten,
  für Lohn herrichten, bauen, Land kaufen, pachten, werben, besuchen, beim Meister lernen,
  ein Kind zur Schule schicken. Die Marktseite zeigt den Markt dort, wo man ist.
- **Anweisungen, von überall:** Stellen ausschreiben, Preise im eigenen Laden setzen,
  Gesetze, Wahl und Kandidatur am Wohnort. Die übrigen Seiten (Stellen, Grund, Rathaus)
  zeigen weiter den Wohnort; wer dort eine Handlung versucht, während er fort ist, bekommt
  „falscher Ort".

NPCs reisen nicht; für sie fallen Aufenthalt und Wohnsitz zusammen, und die neuen Prüfungen
greifen bei ihnen nie. **Kontrollrunde** aus der Sicherung vom 24.12. über 150 Ticks: kein
einziger Fehlschlag wegen des Orts. **Offen:** Die übrigen Seiten zeigen den Wohnort, nicht
den Aufenthalt; mit dem ersten Spieler, der regelmäßig reist, gehört das nachgezogen.

### 120. Fernhandel

Eine Lieferung (`shipment`) mit Ankunfts-Tick, und Preisunterschiede zwischen Städten, die
sie lohnend machen. Erst damit gibt es etwas zu überfallen, das nicht in derselben Stadt
steht (Punkt 23), und etwas, worauf ein Zoll (Punkt 50) greifen kann.

_Fertig, wenn:_ Eine Karawane bindet Kapital und kommt an — oder nicht.

### 49. Bürgerrecht und Stand

**Die Richtung steht** (`KONZEPT.md`, Abschnitt 16): Nur Bürger dürfen Grundstücke und
Gebäude besitzen sowie wählen und gewählt werden; alle anderen können arbeiten und leben.
Erworben wird es **durch Einkauf und Eid**: Bürgergeld an die Stadtkasse, ein Leumund, der
Bürgereid. Kinder von Bürgern erben es, wer einheiratet, zahlt weniger, und die Höhe des
Bürgergelds ist ein Gesetz (geändert am 18.12.2026; vorher „durch Bleiben, nicht durch
Zahlen", was historisch nicht stimmt). Der Titel vor dem Namen (Knecht, Bürger, Meister,
Bürgermeister) zeigt den Stand an und wird berechnet, nicht verliehen. Und **jeder hat
genau einen Hauptwohnsitz**: die eine Stadt, in der er wählt und besteuert wird.

**Das Bürgerrecht gilt je Stadt, und man darf mehrere haben.** Wer sich in einer zweiten
Stadt einkauft, wird auch dort Bürger und darf dort besitzen; gewählt wird
trotzdem nur am Hauptwohnsitz. Besitz ist teilbar, Zugehörigkeit nicht. Damit ist die
Niederlassung in einer zweiten Stadt ein Fernziel für ein Haus, das schon steht — und der
Fernhandel bekommt einen Ort, an dem er sesshaft wird.

Dazu die Gegenkraft: **Eine Stadt darf per Gesetz beschließen, dass Auswärtige bei ihr kein
Bürgerrecht erwerben.** Sie kennt nur offen oder zu und wirkt nur nach vorn — Erworbenes
bleibt, sonst wäre es eine Enteignung auf Beschluss. Die Abwägung gehört denen, die dort
wohnen: Wer zumacht, schützt seine Handwerker vor fremdem Kapital und sieht zu, wie es in
die Nachbarstadt geht.

Weil damit ein Besitzverbot an einem Beschluss hängt, sind zwei Dinge zu klären:

- **Was, wenn eine Stadt zumacht, während jemand auf das Bürgergeld spart?** Mit dem Einkauf
  gibt es keine Frist mehr, die verfallen könnte. Wer bei Erlass schon dort wohnt, sollte
  sich trotzdem noch einkaufen dürfen, sonst trifft das Gesetz Leute, die längst dazugehören.
- **Was genau ist verboten?** Nur das Bürgerwerden — nicht der Zuzug. Wenn zumachen auch
  hieße, dass niemand mehr zuwandert (Punkt 41), wäre die Wirkung ungleich größer als
  beabsichtigt, und eine Stadt könnte sich versehentlich die Arbeitskräfte abschneiden.

**Weiter zu entscheiden:**

- **Was kostet der Wohnsitzwechsel?** Er darf kein Klick sein, sonst zieht man zur Wahl um.
  Eine Frist ist das naheliegende Mittel — wer wechselt, wählt erst beim übernächsten Mal.
- **Wie hoch ist das Bürgergeld, und wo liegen die Grenzen?** Das ist die eine Zahl, an
  der alles hängt, und sie ist ein Gesetz. Zu niedrig, und der Filter wirkt nicht: Wer eine
  Wahl gewinnen will, kauft seinen Leuten das Bürgerrecht. Zu hoch, und ein Zuwanderer
  bleibt ein Leben lang Knecht. Historisch lag es grob bei einem halben bis ganzen
  Jahreslohn. Dazu: ein Mindestaufenthalt neben dem Geld (historisch oft ja), der
  Nachlass bei Einheirat und ob eine Stadt das Bürgergeld für gesuchte Handwerke erlassen
  darf.
- **Kann man einem anderen das Bürgerrecht kaufen?** Ein Vater seinem Sohn, ein Meister
  seinem Gesellen: ja, das ist Familie und Patronage. Ein Kandidat zwanzig Zuwanderern vor
  der Wahl: Das ist dasselbe, nur in groß. Sichtbar in der Chronik muss es in jedem Fall
  sein.
- **Was ist mit dem Anfang?** Die Startbevölkerung und jeder neue Spieler brauchen einen
  Stand. Ein Neuling ohne Bürgerrecht kann nichts besitzen — das verschärft Punkt 14
  erheblich und muss zusammen mit ihm entschieden werden. Vermutlich beginnt man als
  Bürger der Stadt, in der man anfängt.
- **Verfällt ein Bürgerrecht, das niemand nutzt?** Beim Wegzug bleibt es — das ist gerade
  der Sinn der Entscheidung. Aber eine Stadt führte sonst Bürger, die seit drei
  Generationen fort sind. Dagegen spricht, dass ein Kontor in einer fernen Stadt genau dann
  etwas wert ist, wenn man nicht ständig hinreisen muss.
- **Kann man es verlieren?** Bei schwerer Verfehlung — was dem Stadtgericht (Punkt 32) eine
  zweite Strafe neben dem Turm gäbe. Dann greift, was oben zum Besitz steht: Zwangsverkauf
  mit Frist, denn ohne Frist wäre es eine Enteignung.
- **Gilt es auch für NPCs?** Muss es, sonst hat die halbe Stadt Sonderrechte. Und
  NPC-Zuwanderer brauchen denselben Weg hinein.

_Fertig, wenn:_ Ein Zuwanderer spart auf das Bürgergeld, bevor er mitreden darf.

### 50. Zoll, Bannrechte und Bauordnung

Drei neue Gesetzes- und Amtshebel (`KONZEPT.md`, Abschnitt 5). Sie gehören zusammen, weil
sie dieselbe Bauart haben: eine Zahl oder eine Vergabe, die auf eine vorhandene Mechanik
zeigt.

- **Der Zoll** trifft Waren, die von auswärts hereinkommen. Er setzt Fernhandel voraus und
  wird erst dann fällig. Zu klären: ob er auch für Reisende gilt (dann brauchen die Tore
  eine Rolle) und ob eine Stadt einzelne Waren verschieden belegen darf — das Zweite ist
  reizvoller und ungleich mehr Verwaltung.
- **Bannrechte** vergeben ein Gewerbe als Monopol, befristet wie eine Pacht, gegen Zahlung
  an die Stadt. Zu klären: was mit den Betrieben geschieht, die es schon gibt, wenn ein
  Bann erlassen wird — Enteignung geht nicht, Bestandsschutz macht den Bann zahnlos. Und
  wie sich das zur Zutrittsbegrenzung der Zunft verhält (Punkt 46): Zwei Instanzen, die
  begrenzen, ist eine zu viel.
- **Die Bauordnung** kostet beim Bauen und senkt den Schaden bei Bränden. Sie ist das
  erste Gesetz, das nicht umverteilt, sondern abwendet — und braucht deshalb die
  Unglücke aus 4.8 als Gegenstück, sonst ist sie nur teuer.
- **Das Bürgerrecht für Auswärtige** ist die einzige dieser Arten, die keine Zahl setzt,
  sondern einen Schalter umlegt: offen oder zu (Punkt 49). Sie ist deshalb auch die
  einzige, bei der eine Mehrheit einer Minderheit etwas wegnehmen könnte — was durch die
  Regel verhindert wird, dass sie nur nach vorn wirkt.

_Fertig, wenn:_ Zwei Städte führen unterschiedliche Politik, und man merkt es am Preis. (aus dem alten Phasenplan)

## Näher am Mittelalter

**Anlass, 18.12.2026:** ein Abgleich des Spiels mit dem, was eine spätmittelalterliche Stadt
ausmachte. Was dabei herauskam, steht hier, soweit es ein eigener Punkt ist. Was an
vorhandene Punkte anschließt, steht dort: Seuchen unter 5, die Kirche unter 39, das
Zinsverbot unter 43, die fehlenden Waren unter 15.

**Bewusst nicht angeglichen** werden gleiche Rechte für alle Geschlechter (Dominik,
18.12.2026: unrealistisch, aber niemand soll gezwungen sein, Männer zu spielen) und das
gleiche Stimmgewicht jedes Bürgers. Beides sind Spielentscheidungen und keine Versehen.

**Am selben Tag gestrichen**, weil ungebaut und historisch daneben: Katholiken und
Protestanten (jetzt Christen und Juden), die Kirche als Privatbetrieb (jetzt eine Stiftung
mit Patronatsrecht), der gewählte Richter (jetzt Schultheiß und Schöffen), das Bürgerrecht
ohne Einkauf (jetzt Bürgergeld und Eid) sowie Heiltrank und Gift. Die neue Fassung steht in
`KONZEPT.md` und in den Punkten 15, 32, 39 und 49.

Der Maßstab ist derselbe wie überall: Realismus, wo er Spiel erzeugt. Härte, die aus der
Welt folgt, ist gewollt (siehe auch Punkt 122).

### 130. Kindersterblichkeit und der Tod im Kindbett

**Der Befund:** `mortality.logic.ts` lässt vor 40 niemanden sterben, das mittlere Sterbealter
liegt um 70. Historisch starb grob ein Viertel der Kinder im ersten Lebensjahr und fast die
Hälfte vor dem fünfzehnten, und jede Geburt war für die Mutter ein Risiko. Wer erwachsen
wurde, lebte dann allerdings oft lange: Die niedrige Lebenserwartung kam vor allem aus den
Kinderjahren.

**Warum es zählt:** Die Erbfolge ist die Kernmechanik des Spiels. Solange jedes Kind sicher
erwachsen wird, reicht ein einziges, und „Tod ohne Erben" ist ein Unfall statt einer
Gefahr. Mit Kindersterblichkeit sind viele Kinder eine Absicherung, ein später Erbe ist ein
Wagnis, und eine Ehe, die lange kinderlos bleibt, ist ein echtes Problem.

**Zu entscheiden:**

- **Die Kurve:** eine zweite Komponente neben der Gompertz-Kurve, hoch im ersten Jahr und
  bis etwa zehn abfallend. Sie soll das Alter ergänzen, nicht ersetzen, wie es die Datei
  für Krankheit und Hunger ohnehin vorsieht.
- **Woran sie hängt:** Hunger der Eltern, Armut, später Krankheit (Punkt 5) und Bader. Eine
  reine Würfelzahl ist der erste Schritt, eine, die auf die Lage des Hauses reagiert, der
  bessere.
- **Das Kindbett:** ein Sterberisiko bei der Geburt, das mit der Zahl der Geburten und dem
  Alter der Mutter steigt. Danach Witwerschaft und Wiederheirat, die das Spiel schon kann.
- **Die Geburtenrate muss mitziehen.** Ohne Ausgleich schrumpft die Stadt. Das berührt
  Punkt 121 (weniger Geburten bei Saat 86) und das „Kinder nur, wo Platz ist" aus dem
  Konzept. Vorher messen, wie viele Geburten eine Stadt heute je Paar hat.
- **Der Spieler:** Der Tod eines Kindes ist für einen Spieler härter als jede Missernte.
  Das ist gewollt, braucht aber eine Darstellung in der Chronik, die es nicht beiläufig
  wirken lässt.

_Fertig, wenn:_ Im Messlauf erreicht etwa die Hälfte der Geborenen das Erwachsenenalter, und
die Bevölkerung hält sich trotzdem.

### 131. Missernten und Teuerung

**Der Befund:** Die Hungersnot von Grünau (Punkt 122) kam aus der Stadtkasse, nicht vom
Wetter. Der Acker liefert jedes Jahr gleich viel. Historisch war die Missernte die
häufigste Ursache von Hunger: ein nasser Sommer, Hagel, Mäuse, und im Jahr darauf kostete
das Korn das Dreifache. Teuerungsjahre trafen die Armen zuerst, und sie trafen sie vor dem
Tod über den Preis.

**Die Idee:** Der Ertrag des Ackers schwankt von Jahr zu Jahr, gelegentlich stark und
gelegentlich über zwei Jahre hintereinander. Der Rest folgt aus dem, was es gibt: weniger
Getreide, höhere Preise, Armenspeisung und Stadtkasse unter Druck.

**Zu entscheiden:**

- **Wie oft, wie hart?** Eine leichte Schwankung jedes Jahr, eine schwere Missernte alle
  zehn bis fünfzehn Jahre wäre die historische Größenordnung.
- **Gilt sie für alle Felder einer Gegend zugleich?** Historisch ja, und genau das machte
  sie gefährlich. Mit mehreren Städten (Punkt 119) gibt es dann Fernhandel als Antwort
  (Punkt 120).
- **Vorrat als Antwort.** Reiche Städte legten Kornspeicher an, um Teuerung abzufangen. Das
  steht quer zum Ziel, den heutigen Kornspeicher loszuwerden (Punkt 85), und ist doch etwas
  anderes: Der heutige backt aus dem Nichts, ein städtischer Vorrat kauft in guten Jahren
  und gibt in schlechten ab. Das wäre eine Amtshandlung mit Geld und Risiko.
- **Dreifelderwirtschaft und Brache.** Ein Feld, das jedes Jahr voll trägt, ist der
  freundlichere Fall. Eine Brache im dritten Jahr wäre realistischer, kostet aber Ertrag,
  der heute eingeplant ist. Eher ein späterer Schritt.

_Fertig, wenn:_ Eine Missernte im Messlauf ist am Brotpreis zu sehen und führt ohne
Gegenmaßnahme zu Not, mit Gegenmaßnahme nicht.

### 132. Das Land ist nur ein Rohstofflager

**Der Befund:** Umland-Kacheln liefern Holz, Stein, Erz, Getreide, Wolle und Kräuter, aber
dort lebt niemand. Bewirtschaftet werden sie von Städtern als Pacht. Historisch lebten 80 bis
90 Prozent der Menschen auf dem Land, in Dörfern, und die Stadt war die Ausnahme. Sie lebte
vom Umland: von dem, was die Bauern auf den Markt brachten, und von den Leuten, die vom Dorf
in die Stadt zogen.

**Die Idee:** Dörfer als eigene Siedlungen auf der Karte, kleiner als eine Stadt, ohne Zünfte
und Rat, mit Bauern als Bewohnern. Sie bauen an, essen selbst, was sie brauchen, und bringen
den Überschuss in die Stadt. Wer dort wohnt, gehört einem **Grundherrn**: einem Adligen,
einem Kloster oder einem reichen Bürger. Er schuldet ihm Abgaben in Naturalien und Arbeit
(Fron), und je nach Stand darf er nicht einfach wegziehen.

**Warum das mehr ist als Kulisse:**

- **Zuzug bekommt eine Herkunft.** Heute kommen Fremde aus dem Nichts (Punkt 125). Mit
  Dörfern kommt der zweite oder dritte Bauernsohn, der nichts erbt, und das ist der
  historische Normalfall.
- **„Stadtluft macht frei."** Wer Jahr und Tag in der Stadt lebte, ohne dass sein Herr ihn
  zurückforderte, war frei. Frei heißt noch nicht Bürger: Erst wer frei ist, darf sich ins
  Bürgerrecht einkaufen (Punkt 49). Damit hat der Weg vom Dorf in die Bürgerschaft zwei
  Stufen, eine aus Zeit und eine aus Geld.
- **Grundbesitz bekommt eine zweite Bedeutung.** Ein reich gewordener Bürger kauft ein Dorf
  und wird Grundherr. Das war der historische Weg nach oben und wäre ein Ziel für die
  Entfaltungsstufe jenseits der Werkstatt.
- **Der Markt bekommt Anbieter von außen.** Bauern, die verkaufen, und Städter, die ihnen
  Werkzeug, Salz und Tuch verkaufen. Das ist die Stadt-Land-Wirtschaft, die heute fehlt.

**Zu entscheiden:**

- Ob Dörfer volle Regionen sind (dann hängt alles an Punkt 119) oder eine leichtere Form
  mit pauschal gerechneter Bevölkerung. Das Zweite wäre billiger, verträgt sich aber
  schlecht mit „NPCs tun alles, was Spieler tun".
- Ob Spieler als Bauern beginnen können. Historisch ja, spielerisch ein ganz anderes
  Spiel.
- Wie viel Leibeigenschaft. Von freien Pachtbauern bis zur Schollenbindung ist alles
  belegt. Die Spanne ist eine Setzung mit Wirkung auf Wanderung und Ruf.
- Was aus den heutigen Pachtflächen wird: Bleiben sie neben den Dörfern bestehen, oder
  werden sie zu Dorfland?

**Baut auf:** 31 (Karte), 119 (mehrere Siedlungen). Mit 49 zusammen ergibt es die
Stadtluft.

### 133. Der Stadtherr: Privilegien, Abgaben, Rat

**Der Befund:** Die Stadt ist eine kleine souveräne Republik. Über ihr steht niemand. Real
hatte jede Stadt einen **Stadtherrn**: einen Landesfürsten, einen Bischof oder bei
Reichsstädten den Kaiser. Von ihm kamen die Privilegien, auf denen die Stadt stand (Markt-,
Münz-, Zoll- und Befestigungsrecht), und an ihn gingen Abgaben. Die Geschichte vieler Städte
ist die Geschichte, wie sie ihm Recht um Recht abkauften oder abtrotzten.

**Was daraus Spiel wird:**

- **Privilegien als Freischaltungen.** Ein Zoll (Punkt 50) oder eine Stadtmauer ist nicht
  einfach da, sondern ein Recht, das die Stadt erst erwerben muss, gegen Geld aus der
  Stadtkasse oder als Gegenleistung. Das gibt der Kasse einen Zweck jenseits des Bauens.
- **Eine Abgabe nach oben.** Ein fester jährlicher Betrag, den die Stadt schuldet. Bleibt er
  aus, droht Entzug eines Privilegs. Das ist eine Last, die nicht aus der Stadt selbst kommt
  und gegen die sich die Bürger einig sind.
- **Der Rat.** Historisch regierte kein gewählter Bürgermeister allein, sondern ein Rat aus
  Patriziern, der sich oft selbst ergänzte. Im 14. und 15. Jahrhundert kämpften die Zünfte
  um Sitze darin, teils blutig. Mit Zünften (Punkt 46) und Ämtern (Punkt 32) ist das der
  natürliche nächste Konflikt: Wie viele Ratssitze stehen den Zünften zu?

**Zu entscheiden:** ob der Stadtherr eine Figur ist (ein NPC-Haus, mit dem man verhandelt und
in das man einheiraten kann) oder eine Regel ohne Gesicht. Die Figur ist reicher, braucht
aber einen Adel, den es noch nicht gibt. Und wie sich ein Rat mit dem gleichen Stimmgewicht
jedes Bürgers verträgt: Ein gewählter Rat, auf den die Zünfte Anspruch erheben, wäre der
Kompromiss. Mit dem Stadtherrn wandert auch die Ernennung des Schultheißen zu ihm (Punkt
32), und die Stadt kann sie ihm abkaufen.

**Baut auf:** 32 (Ämter), 46 (Zünfte) für den Rat; 50 für die Privilegien.

### 134. Gesinde: der Haushalt als Betrieb

**Der Befund:** Eine Anstellung ist heute ein Vertrag zwischen zwei Haushalten. Historisch
wohnten Lehrlinge, Gesellen, Knechte und Mägde **im Haus des Meisters**, aßen an seinem
Tisch und standen unter seiner Hausgewalt. Lohn war zum guten Teil Kost und Logis. Der
Haushalt war eine Wirtschaftseinheit und nicht bloß eine Familie.

**Was daraus folgt:** Ein junger Mensch ohne Erbe hätte einen Weg unter ein Dach, ohne ein
Haus zu brauchen. Das trifft den Wohnraummangel und die Obdachlosen-Unterkunft. Der Meister
bezahlt weniger Geld, dafür Brot und Platz. Und Heiraten wird zum Schritt aus dem Gesinde
heraus, was historisch der Grund für das späte Heiratsalter war.

**Zu entscheiden:** ob Gesinde zum Haus gehört (Dynastie) oder nur unter seinem Dach wohnt,
wie Kost verrechnet wird und ob ein Haus dafür Platz braucht.

**Baut auf:** 45 (Lehre im Betrieb), 33 (Lohn).

### 135. Die Meisterwitwe

**Historisch:** Starb ein Meister, durfte seine Witwe die Werkstatt meist weiterführen, oft
für eine Frist oder bis zur Wiederheirat, mit einem Gesellen als fachlicher Kraft. Wer sie
heiratete, bekam die Werkstatt dazu. Das war einer der häufigsten Wege für einen Gesellen,
Meister zu werden.

**Für das Spiel:** Punkt 34 hat den Stillstand beim Tod entschieden, und Punkt 89 beklagt,
dass ein Betrieb nie den Besitzer wechselt. Ein Witwenrecht beantwortet beides: Der Betrieb
läuft unter der Witwe weiter, solange ein Geselle da ist, und die Ehe mit ihr ist ein Weg zur
eigenen Werkstatt. Weil Rechte im Spiel nicht am Geschlecht hängen, gilt es für Witwer
genauso.

**Baut auf:** 34, 45.

### 136. Fehde, Krieg und die Stadtmauer

**Der Befund:** An Unglücken gibt es Brand und Überfall (`hazard.logic.ts`). Was fehlt, ist
Gewalt von außen in größerem Maß. Die Fehde zwischen Häusern ist im Konzept angelegt
(Hausbeziehungen), aber ohne Folgen. Die Stadtmauer steht als öffentliches Gebäude in der
Liste, hat aber nichts abzuwehren.

**Die Idee:** Fehden, die etwas kosten (Überfälle auf Besitz des anderen Hauses, Schaden am
Ruf), und selten ein Krieg oder eine Belagerung als großes Unglück: Plünderung des Umlands,
Teuerung in der Stadt, Wachdienst der Bürger. Die Mauer und eine Stadtwache sind dann die
Antwort, und ihr Unterhalt eine Frage für die Stadtkasse.

**Zu entscheiden:** ob Krieg von außen kommt (ein Ereignis) oder zwischen Städten entsteht
(Punkt 119, dann bräuchte es Gründe und Entscheidungen). Das Erste ist der kleine Schritt.

**Baut auf:** 6 (Kampf), für Krieg zwischen Städten 119.

### 137. Märkte und Messen

**Historisch:** Gehandelt wurde nicht jeden Tag gleich. Es gab Wochenmärkte, an denen die
Bauern kamen, Jahrmärkte und Messen mit Fernhändlern, das Stapelrecht (durchreisende
Händler mussten ihre Ware einige Tage anbieten) und die Bannmeile, in der kein Handwerk
außerhalb der Stadt ausgeübt werden durfte.

**Für das Spiel:** Der Markttag steht schon in Punkt 39 als Fest. Mit Dörfern (Punkt 132)
bekommt er Anbieter, mit Fernhandel (Punkt 120) bekommt die Messe Händler. Stapelrecht und
Bannmeile sind Gesetzesarten und gehören zu Punkt 50.

**Baut auf:** 39, 120; mit 132 erst richtig lebendig.

## Groß und für sich

### 5. Krankheiten

Beides soll es geben — Krankheit als Folge von Not, Seuche oder Alter. Zu entwerfen:
Ansteckung, Verlauf, Heilung (Kräuter als Ware? Ein Bader als Beruf?), Auswirkung auf
Aktionspunkte und Sterberisiko. Berührt die Ereignisse aus 4.8 (Seuchenzug) und den
Brunnen als öffentliches Gebäude.

**Aus dem Abgleich mit dem Mittelalter (18.12.2026):** Seuchen waren nicht nur Statistik.
Die Pest von 1348 hat ganze Städte zu einem Drittel bis zur Hälfte geleert, und danach waren
Arbeitskräfte knapp, Löhne hoch und Land billig. Eine Seuche sollte deshalb so selten und so
schwer sein, dass sie die Wirtschaft umbaut: freie Häuser, verwaiste Betriebe, Erbfälle in
Serie. Ruhr und Fleckfieber nach Missernten (Punkt 131) wären die häufigere, kleinere
Form. Säuglinge und Kinder trifft Krankheit zuerst (Punkt 130).

### 39. Religion, Kirche und Feste

**Die Richtung steht** (`KONZEPT.md`, Abschnitte 13 und 14, umgestellt am 18.12.2026): Es
gibt zwei Religionen, **Christen und Juden**, mechanisch gleichwertig. Zugehörigkeit
entsteht bei der Geburt (Taufe bzw. Aufnahme in die Gemeinde), Übertritt ist möglich und
sichtbar. Die Wirkung liegt bei der Zuneigung: gleiche Religion, höherer Grundwert. Die
**Kirche gehört sich selbst**: Sie entsteht durch eine Stiftung, der Stifter und seine Erben
erhalten das Patronatsrecht über die Pfarrstelle, und sie lebt von Pfründe, Gebühren und
Stiftungen. Für Synagoge und jüdische Gemeinde gilt dasselbe. Feste ergeben sich aus dem
Tick, nicht aus einer Tabelle.

Bis zum 18.12.2026 standen hier Katholiken und Protestanten (die es erst ab 1517 gibt) und
eine Kirche als privater Betrieb, den jemand besitzt und vererbt, mit Wettbewerb um
Gläubige. Beides ist gestrichen.

Zu entscheiden bleibt:

- **Die Kirche als Eigentümerin.** `OWNER_TYPES` kennt heute `CHARACTER`, `CITY` und
  `NONE`. Eine Kirche, die Gebäude und Land besitzt, braucht einen vierten Eigentümer — oder
  eine Gemeinde als eigene Körperschaft, die dann auch die jüdische Gemeinde und später
  Zünfte (Punkt 46) tragen könnte. Das Zweite ist mehr Bauarbeit und die bessere Bauart.
- **Wie groß ist der Zuschlag?** Er steht neben Verwandtschaft und Hausbeziehung und muss
  sich zu ihnen verhalten. Zu groß, und die Stadt zerfällt in zwei Lager, die einander nie
  wählen; zu klein, und die Religion ist ein Abzeichen ohne Folgen. Das ist eine
  Balancing-Frage (Punkt 16), aber eine mit politischer Sprengkraft.
- **Wie kommt die erste Verteilung zustande?** Historisch war die jüdische Gemeinde einer
  Stadt klein, wenige Familien. Eine Startstadt mit einer christlichen Mehrheit und zwei,
  drei jüdischen Häusern wäre realistisch, macht die Minderheit aber sehr verletzlich. Das
  ist eine Setzung, und sie prägt die Startstadt stärker als jede Gebäudeliste.
- **Was kostet der Übertritt?** Ein Wechsel, der nichts kostet, macht die Religion zur
  Tagesform. Vorgesehen ist ein Verlust an Zuneigung bei denen, die man verlässt, und ein
  Eintrag in der Chronik. Historisch war der Übertritt zum Judentum verboten und
  gefährlich, die Taufe eines Juden dagegen erwünscht. Ob das Spiel diese Asymmetrie
  abbildet, ist offen; sie widerspräche der mechanischen Gleichwertigkeit.
- **Das Patronatsrecht.** Wer stiftet, schlägt den Pfarrer vor, und das Recht vererbt sich.
  Zu klären: Kann man es verkaufen (historisch ja)? Was, wenn das Patronatshaus erlischt —
  fällt es an die Stadt? Und wer bestätigt den Vorschlag, solange es keinen Bischof gibt?
- **Der Geistliche ohne Erben.** Christliche Geistliche heiraten nicht. Das macht die
  Pfarrstelle zum Platz für Kinder, die nicht erben, und kostet das Haus eine Linie. Zu
  klären: Darf ein Spielercharakter Geistlicher werden (dann endet mit ihm die Erbfolge,
  falls er keine Geschwister hat)? Was geschieht mit seinem Vermögen beim Tod (historisch
  oft an die Kirche)? Frauen und Männer können es gleichermaßen (Rechte hängen nicht am
  Geschlecht).
- **Was kostet welche Amtshandlung?** Taufe, Hochzeit und Begräbnis kosten Gebühren. Ein
  Begräbnis, das sich ein Armer nicht leisten kann, ist eine Geschichte — oder eine
  Grausamkeit, je nachdem, ob es einen Ausweg gibt. Naheliegend ist, dass das Nötige
  umsonst zu haben ist und nur das Ansehnliche kostet. Wer den Satz setzt, ist offen: der
  Pfarrer, der Patron oder ein Gesetz der Stadt.
- **Geht der Zehnt an die Kirche?** Historisch ja, im Spiel ist er eine Stadtsteuer
  (`TITHE`, gebaut). Wird er der Kirche zugeschlagen, hat sie ein Einkommen, das nicht an
  Taufen hängt, und die Stadt braucht eine andere Haupteinnahme. Das ist ein Umbau an
  Gebautem und braucht eine eigene Messung.
- **Spital und Armenfürsorge.** Historisch fast ganz bei Kirche und frommen Stiftungen,
  bei uns beim Bürgermeister (Almosen, Armenspeisung seit 0.11.0). Beides kann
  nebeneinander stehen. Ein Spital als Stiftung eines reichen Bürgers (Punkt 51) wäre der
  Weg, auf dem Ansehen und Seelenheil sich auszahlen.
- **Braucht die Taufe eine Kirche?** Wenn ja, hat eine Stadt ohne Kirche eine ungetaufte
  Bevölkerung. Vermutlich braucht es zum Start eine vorhandene Kirche, wie es die städtische
  Schmiede gibt, samt einem Patronatsrecht, das bei der Stadt liegt.
- **Wie hoch darf die Abgabe für Andersgläubige sein?** Die **Stadtreligion** ist als
  Gesetzesart entschieden (`KONZEPT.md`, Abschnitt 5), samt der Grenze, dass sie nur Geld
  kostet und nie Rechte. Offen ist die Obergrenze — und sie ist heikler als die des
  Zehnten, weil eine Mehrheit sie gegen eine Minderheit setzt, die sich nicht wehren kann.
  Historisch ist das die Judensteuer. Zu hoch, und Auswanderung ist die einzige Antwort;
  das entvölkert Städte schneller, als sie wachsen.
- **Wie schnell wandert man aus?** Die Auswanderung ist das Gegengewicht zur Stadtreligion
  und trägt nur, wenn sie tatsächlich geschieht — also müssen NPCs sie vollziehen (Punkte
  41, 127). Ohne wandernde NPCs bleibt die Abgabe eine Einnahme ohne Folgen, und dann ist
  die Regel kaputt.
- **Was bewirkt ein Fest?** Naheliegend die Zuneigung: viele auf einmal treffen, statt
  einen nach dem anderen zu besuchen. Zu klären ist, ob es Aktionspunkte kostet, wer zahlt
  (Stadtkasse, Kirche, Zunft), und ob NPCs hingehen — ein Fest, auf dem niemand ist, ist
  keins.
- **Welche Feste, und wann?** Erntedank nach der Ernte und ein Markttag sind gesetzt, weil
  sie an vorhandene Mechaniken andocken. Dazu Weihnachten und Ostern, Pessach und
  Laubhüttenfest, Kirchweih als Fest der Pfarrei. Je Religion mindestens eines — sonst ist
  die Gleichwertigkeit nur behauptet.

Der Prüfstein bleibt derselbe wie bei Waren und Bauten: **Wo wirkt es?** Eine Kirche ohne
Wirkung ist ein teures Haus mit einem Turm.

_Fertig, wenn:_ Eine Stadt hat eine Mehrheit, eine Minderheit und einen Streit darüber, und
ein Haus hat eine Pfarrstelle zu vergeben.

## Laufend und nie fertig

### 15. Weltinhalte: Berufe, Waren und Rezepte

> **Hierher gehört auch Punkt 76** (niemand kann sich einen Ausbau leisten): Baumaterial
> hat heute genau einen Abnehmer — den Bauwilligen —, und der baut höchstens einmal im
> Leben. Eine Zimmerei stellt im Jahr das Zehnfache dessen her, was eine Stadt braucht.
> Wer hier über Waren und Rezepte entscheidet, entscheidet mit, ob Zwischenprodukte
> Endverbraucher bekommen.

Ortsnamen und Karte der Startregion, Warenkatalog mit Produktionsketten,
Gebäudekatalog mit Ausbaustufen. Überwiegend Fleißaufwand — wächst mit den Phasen 4.5
und 4.6.

**Die Richtung steht** (siehe `KONZEPT.md`, Abschnitt 8): Aus Fertigkeiten werden
Berufe, jeder Beruf hat sein Gebäude und seine Rezepte. Skizziert sind der **Schmied**
(Waffen, Rüstungen, Alltagsgerät aus Metall), der **Alchemist** (Duftwasser,
Stärkungstrank; Heiltrank und Gift am 18.12.2026 als Fantasy-Alchemie gestrichen, Heilung
läuft über den Bader) und der **Schneider** (Kleidung gegen Kälte, Kleidung für den Umgang mit anderen).
Weitere kommen dazu.

**Mit Phase 4.10 gebaut:** die **Baukette** — Holzfäller und Steinmetz gewinnen Holz,
Stein und Erz, Zimmerei, Steinmetzhütte und Schmiede machen daraus Bretter, Quader und
Eisen, und verbaut wird es in jedem Haus. Zwei neue Fertigkeiten (Holzarbeit, Bergbau)
und der Nachweis, dass die Regel trägt: Die Ware wirkt, weil Bauen sie verbraucht.

**Mit Phase 4.11 gebaut:** **Schneider** und **Alchemist** — Gewand, Duftwasser und
Stärkungstrank. Beide wirken auf Größen, die stehen: Zuneigung (4.3) und Aktionspunkte.

**Als Nächstes vorgesehen** (`KONZEPT.md`, Abschnitt 8): **Brauer und Taverne**. Bier
schließt an eine Kette an, die schon steht — Getreide vom Acker, gemälzt und gebraut —, und
gibt dem Acker seinen zweiten Abnehmer neben der Mühle. Die Taverne ist dann kein Laden,
sondern ein Dienstleistungsbetrieb: Man geht hin, um Leute zu treffen, und das wirkt auf
die Zuneigung. Zu klären ist, was ein Abend dort genau bewirkt und ob er billiger ist als
derselbe Besuch unter vier Augen — sonst geht niemand hin.

**Was beim Abgleich mit der mittelalterlichen Stadt noch fehlte** und hierher gehört, weil
es Waren und Berufe sind:

- **Pferd und Fuhrwerk.** Reisen und Warentransport gibt es, aber kein Mittel dazu. Ein
  Zugtier wäre die erste Ware, die nicht ein Bedürfnis deckt, sondern **Zeit spart** — und
  damit für jeden verschieden viel wert. Es setzt Reisen voraus (Punkt 41).
- **Bader und Badstube.** Der Ort, an dem die Heilkunst wirkt, und der zweite Anlass, Geld
  für Wohlbefinden auszugeben. Hängt an Krankheit (Punkt 5) — vorher gibt es nichts zu
  heilen.
- **Maß, Gewicht und Münze.** Wer betrügt, verkauft zu wenig für zu viel. Das wäre eine
  Handlung mit Risiko, die den Ruf kostet (Punkt 47), und eine Amtsaufgabe für den
  Kämmerer: eichen und prüfen. Reizvoll, aber erst sinnvoll, wenn Ruf und Ämter stehen.

**Aus dem zweiten Abgleich (18.12.2026)** — die Kost ist zu einseitig, und es fehlen die
Gewerbe, die jede Stadt hatte:

- **Bier** ist nicht nur Genuss, sondern war Grundnahrungsmittel, sauberer als das Wasser.
  Brauer und Taverne stehen oben schon als Nächstes.
- **Vieh: Fleisch, Milch, Käse, Schmalz.** Nur von Brot lebte niemand, auch wenn Getreide
  den Löwenanteil stellte. Weide wäre die erste Nutzung für Grasland, die nicht Acker ist,
  und der Metzger ein Handwerk mit eigener Zunft.
- **Hülsenfrüchte und Gemüse** aus den Gärten der Stadt, die billigste Nahrung der Armen.
- **Salz** zum Haltbarmachen. Ohne Salz kein Vorrat an Fleisch und Fisch. Es war die
  klassische Fernhandelsware (Punkt 120) und macht eine Stadt von anderen abhängig.
- **Leder und Gerber.** Aus dem Vieh, für Schuhe, Gürtel, Sättel. Der Gerber stank und
  wohnte am Rand, und mit dem Abdecker gehört er zu den verachteten Gewerben aus
  `KONZEPT.md`, Abschnitt 15.
- **Leinen aus Flachs** neben der Wolle, für Hemden und Bettzeug.
- **Talg und Kerzen**, ein Nebenprodukt des Metzgers. Licht im Winter, Wachskerzen für die
  Kirche.
- **Töpferware**, das billigste Alltagsgerät.
- **Duftwasser und Stärkungstrank** sind eher Fantasy-Apotheke. Historische Gegenstücke
  wären Rosenwasser und Theriak. Die Wirkung kann bleiben, nur der Name würde passen.

Alles davon unterliegt demselben Prüfstein wie unten: Jede Ware braucht eine Wirkung. Für
die Nahrung ist das leicht zu haben, wenn Abwechslung etwas zählt, etwa für die
Zufriedenheit (Punkt 126) oder gegen Krankheit (Punkt 5).

Offen bleiben die Erzeugnisse, deren Wirkung an fehlenden Systemen hängt: Winterkleidung
und die Kunst des Baders warten auf Krankheit (Punkt 5), Waffen und Rüstung auf den Kampf
(Punkt 6).

Der Prüfstein bleibt derselbe wie bei Fertigkeiten und Persönlichkeitsachsen: **Wo wirkt
die Ware?** Deshalb ist dieser Punkt nicht so unabhängig, wie er aussieht — er hängt an
Systemen, die es noch nicht gibt:

| Ware                    | wirkt auf             | wartet auf              |
| ----------------------- | --------------------- | ----------------------- |
| Bader, Heilkräuter      | Krankheit             | Punkt 5                 |
| Waffen, Rüstung         | Kampf                 | Punkt 6                 |
| Duftwasser              | Zuneigung beim Werben | nichts — 4.3 steht      |
| Winterkleidung          | Krankheit, Kälte      | Punkt 5, Jahreszeiten ✓ |
| Kleidung fürs Auftreten | Zuneigung             | nichts — 4.3 steht      |
| Werkzeug                | Produktion            | 4.6                     |

Was auf nichts wartet, lässt sich mit 4.6 sofort bauen; der Rest kommt, wenn sein System
kommt. Eine Ware ohne Wirkung wird nicht gebaut.

### 16. Balancing

Wie stark wirkt was, wie schnell verfällt Zuneigung, was kostet welche Handlung, wie viel
wirft ein Betrieb ab. Bewusst am laufenden Spiel justiert, nicht vorab am Reißbrett.
Voraussetzung dafür ist, dass die Werte an einer Stelle stehen (Templates und Konstanten
im Code) und nicht über die Logik verstreut sind.

### 30. Was NPCs noch nicht tun

**Erledigt (4.13):** Sie kaufen Grundstücke, bauen Werkstätten, pachten Flächen, ernten,
stellen her und verkaufen — gesteuert über die Bedürfnishierarchie, mit der Entfaltung als
oberster Stufe.

**Erledigt (4.14):** Wohnhäuser bauen (samt Grundstück und Material), renovieren, Lohn
aushängen.

**Erledigt (5.66):** Eine Stelle _annehmen_. Aushängen konnten sie es seit 4.14, aber
`isWorthTaking` verlangte mit `>` einen Lohn über der Tagelöhnerei — und `TAGELOHN` ist der
einzige Lohn, den je ein Aushang dieser Welt nennt. `TAKE_JOB` war damit toter Code, und
kein NPC hatte je eine Anstellung.

Offen bleibt:

- ~~**Ausbauen.**~~ **Erledigt (5.29), nachgemessen am 27.08.2026:** Die Handlungen gibt
  es, und der Betriebsausbau wird auch genommen — im Lauf über 1500 Ticks (Saat 86) hebt
  Konrad seine Zimmerei zwischen Tick 900 und 1200 auf Stufe 2. Dass er in 600 Ticks nicht
  vorkam, war eine Frage der Dauer und des Geldes, nicht der Erreichbarkeit: Der Ausbau
  kostet 340 plus Rücklage, und so viel hat in dieser Stadt lange niemand. Das ist Punkt
  76 und nicht dieser hier.

  ~~**Der Wohnhausausbau ist weiterhin nie vorgekommen.**~~ Anderer Grund als vermutet: Er
  verlangt `!homeHasRoom`, und eine Kate für vier füllt sich langsam. **Kommt inzwischen
  vor:** In den Messläufen aus der Grünau-Sicherung vom Dezember 2026 drei bis fünf
  `UPGRADE_HOME` in 150 Ticks, und seit 0.11.8 (Punkt 128) auch der Werkstattausbau.

- **Kinder zur Schule schicken** (das ist Punkt 24 und gehört hierher). **Das ist der letzte
  offene Posten dieses Punkts** (Stand 10.12.2026).
- ~~Sich um Ämter kümmern~~ **(4.15 erledigt):** Ein NPC-Bürgermeister bezahlt seine
  Wache, erhält die Bauten, errichtet was fehlt, weist Land aus und setzt den Zehnt.
- ~~**Verkaufen, was sie nicht brauchen.**~~ **Erledigt (5.18):** Sie hängten nur
  Erzeugnisse des eigenen Betriebs aus — ein Bauer mit dreißig Getreide in der Kammer bot
  nichts an, und wer gar keinen Betrieb hatte, verkaufte nie etwas. Jetzt geht der
  Überschuss an den **Marktplatz**, gegen Standgeld. Behalten wird, was man braucht: Essen
  bis zum Wochenvorrat, Zutaten des eigenen Betriebs, Baumaterial für den anstehenden Bau.

### 12. Weitere öffentliche Gebäude, ihr Ausbau und ihre Wirkung

**Entschieden (Phase 4.7c):** Öffentliche Gebäude verfallen wie private — der Zustand
senkt den Ertrag, die Unterkunft nimmt weniger Leute auf. Einstürzen können sie nicht:
Ein Rathaus, das zusammenfällt, nähme der Stadt die Wahl, und neu bauen kann es niemand.
Der Bürgermeister richtet sie aus der Stadtkasse her; ein NPC im Amt tut das von selbst,
sobald ein Bau unter die halbe Güte fällt.

**Entschieden (4.7e, noch nicht gebaut):** Von jeder Art darf es **mehrere** geben. Die
Begrenzung auf eins war eine Startannahme: Ein Rathaus je Stadt ist richtig, eine einzige
Unterkunft nicht. Wächst die Bevölkerung, braucht sie mehr Dach. Einmalig bleiben nur die
Bauten, die die Stadt als Ganzes betreffen — Rathaus, Marktplatz, Mauer. Die Grenze ist
damit nicht mehr das Limit, sondern die Knappheit: Bauland, Kasse und der Unterhalt, denn
drei Unterkünfte sind drei Bauten, die verfallen.

Offen bleibt der **Katalog**: Welche Bauten gibt es noch, was kosten sie, was bewirken
sie? Brunnen und Schule konkurrieren mit Wohnhäusern um knappes Bauland (eine echte
politische Abwägung), eine Stadtmauer umschließt dagegen die ganze Region und braucht
deshalb eine eigene Regel. Und ihr **Ausbau**: Bisher hat das Wachhaus eine Stufe und
damit eine Stelle — wer eine größere Wache will, müsste ausbauen können, und das kann
heute nur ein privater Eigentümer. Ausbauen oder ein zweites danebenstellen sind zwei
Wege zum selben Ziel; vermutlich braucht es nur einen.

**Die Kirche gehört ausdrücklich nicht dazu** (Punkt 39): Sie gehört sich selbst, entsteht
durch eine Stiftung und lebt von Pfründe, Gebühren und Stiftungen. Die Stadt kann eine
stiften, dann aus der Stadtkasse und mit dem Patronatsrecht bei der Stadt. Der **Kirchhof**
gehört zur Kirche, nicht zur Stadt (geändert am 18.12.2026; vorher war der Friedhof ein
öffentlicher Bau).

Der Prüfstein ist derselbe wie bei Waren und Fertigkeiten: **Wo wirkt der Bau?** Ein
Brunnen gegen Seuchen setzt Punkt 5 voraus; eine Mauer gegen Räuber und ein Löschteich
gegen Brände hätten seit 4.8 dagegen sofort eine Wirkung — die Unglücke sind da, nur
fehlt bisher jeder Bau, der gegen sie hilft. Die Wache ist der einzige.

### 67. Die NPC-Schleife ist zu teuer geworden

**Gemessen am 16.08.2026:** Vierzig Ticks einer Acht-Einwohner-Stadt brauchen rund
**fünfundzwanzig Sekunden** — gut 700 ms je Tick, knapp 90 ms je einzelner
NPC-Entscheidung. Der Messtest `worldComesAlive.spec.ts` verspricht in seinem Kommentar
noch „eine halbe Minute" für vierhundert Ticks; das stammt aus 5.11 und stimmt längst
nicht mehr. Sein Zeitlimit steht jetzt auf zehn Minuten, damit er nicht am Takt scheitert
statt an der Sache.

**Es ist nicht ein Schritt, sondern die Summe.** Gegengeprüft mit `git stash`: Derselbe
Lauf auf dem Stand von 5.16, ohne die Änderungen aus 5.17 und 5.18, ist genauso langsam.
Die Last ist über viele Phasen gewachsen.

Die Ursache steht in `lageAufnehmen`: Für **jede** Entscheidung **jedes** NPC in **jedem**
Tick wird die halbe Welt aufgenommen — Gebäude der Region, eigene Gebäude, Grundstücke,
Pachtflächen, offene Stellen, Wahlzettel, Marktangebote für Brot, Gewand und Trank, der
Materialbedarf und seit 5.17 die fehlende Rezeptzutat. Vieles davon ändert sich innerhalb
eines Ticks für alle NPCs derselben Stadt **nicht**: die Häuserzeile, das freie Bauland,
die freien Pachtflächen, die Gesetze, die billigsten Angebote.

Naheliegend ist deshalb eine **Stadtlage je Tick**, einmal erhoben und an alle Einwohner
gereicht, und daneben nur noch das, was wirklich an der Person hängt. Das ist kein
Zwischenspeicher mit Verfallsdatum, sondern ein Parameter — und damit prüfbar.

Der Kommentar in `npcService.ts` nennt den Punkt, an dem es weh tut, bei „einigen tausend
Einwohnern". Das war zu optimistisch: Bei acht Einwohnern und einer Stadt ist ein Tick
bereits siebenhundertmal langsamer als der Herzschlag, den er bedienen soll. Solange die
Welt stündlich tickt, fällt es nicht auf — für jeden Messlauf über mehrere Spieljahre
aber schon, und das ist inzwischen das Werkzeug, mit dem hier Befunde entstehen.

**Nachgemessen am 22.08.2026 — es sind die Abfragen, nicht die Rechenzeit.** Ein Zähler auf
`sequelize.options.logging` über fünf Ticks einer Acht-Einwohner-Stadt:

| Tabelle                                  | Abfragen je Tick |
| ---------------------------------------- | ---------------- |
| `buildings`                              | 196              |
| `characters`                             | 183              |
| `leases`                                 | 80               |
| `worlds`                                 | 60               |
| `skills`                                 | 56               |
| `relationships` + `dynastyRelationships` | 68               |
| `shopOffers`                             | 32               |
| `plots`                                  | 30               |
| **gesamt**                               | **801**          |

Das sind **rund hundert Abfragen je NPC-Entscheidung**, und bei SQLite im Arbeitsspeicher
geht die Tickzeit fast vollständig in sie hinein — gut eine Millisekunde je Abfrage.

~~**Bemerkenswert ist `worlds`: sechzig Abfragen je Tick.**~~ **Erledigt mit 5.50.** Ein
Stapelzähler nannte drei Verursacher statt dreiundvierzig: `getBuildingsInRegion`,
`getBuildingsOfCharacter` und `getCharacter`. Sie nehmen die Weltzeit jetzt optional
entgegen, wie sie längst eine Transaktion entgegennehmen — kein Zwischenspeicher, der
veralten könnte.

**Mit 5.105 schlägt eine Lageaufnahme jedes nur einmal nach** (09.10.2026). Vorher gemessen,
fest gewürfelt wie `worldComesAlive` (Saat 96), je zehn Ticks:

| Stand                        | Abfragen je Tick | ms je Tick |
| ---------------------------- | ---------------- | ---------- |
| Tick 40, 9 Lebende, vorher   | 730              | 384        |
| Tick 40, nachher             | 482              | ~230–290   |
| Tick 190, 14 Lebende, vorher | 1264             | 743        |
| Tick 190, nachher            | 703              | 367        |

Die volle Testsuite fiel von 356 auf 167 Sekunden. Das Verhalten ist unverändert: Ein
Fingerabdruck der ganzen Welt (alle Tabellen ohne Kennungen und Zeitstempel) nach 50 und
nach 200 Ticks ist vorher und nachher bitgleich.

Was es war: `nachschlagFuer` in `npcService.ts` holt den eigenen Besitz (`getOwnedStock`),
die billigsten Angebote je Ware (`cheapestOffers`, neu), die offenen Stellen und die
Fertigkeiten (`getLevels`, neu) erst auf Nachfrage und dann für die ganze Aufnahme. Der
Besitz kam vorher bis zu sechsmal je Aufnahme, der Markt je Ware einmal. Dazu fragte
`getBallot` je Kandidat ein `findByPk` nach, obwohl `displayNames` die Leute gerade geholt
hatte.

**Und eine Annahme von oben stimmt nicht mehr:** Die Tickzeit geht nicht fast vollständig in
die Abfragen. Mit `benchmark` gemessen ist es noch etwa die Hälfte (183 von 367 ms bei Tick
190), der Rest ist JavaScript — Sequelize-Instanzen bauen und die Spiellogik selbst. Wer hier
weitermacht, misst zuerst diesen Rest, statt nur Abfragen zu zählen. Die größten
verbliebenen Posten bei Tick 40: `getAreas` (3 je Aufnahme), `getFreeBuildingLand` samt
`withBuildings`, `getBallot` (noch 2), `freierWohnraum` und die Weltzeit, die
`getBuildingsInRegion` ohne mitgereichten Tick nachschlägt.

**Der erste Blick in diesen Rest** (CPU-Profil über zehn Ticks bei Tick 190): Ein Sechstel
der Zeit ging unter Vitest in Stacktraces. Sequelize liest bei jeder SQLite-Abfrage einen
Vorsorge-Stack aus, und Vite rechnet ihn über die Source-Maps zurück. `vitest.setup.ts`
formatiert genau diesen Stack ohne Übersetzung: 305–320 → 239–251 ms je Tick, volle Suite
167 → 133 s, Fingerabdruck gleich. Das betrifft nur Tests — im Betrieb gibt es die
Übersetzung nicht. Der Rest verteilt sich auf Sequelize selbst (ein Drittel: Abfragen bauen,
Instanzen füllen), das Warten auf SQLite (ein Viertel) und erst dann unseren Code.

**Und die letzten Doppelungen** (11.10.2026): `getOpenJobs` holt Belegung, Arbeitgeber und
Namen in einem Zug und nimmt die Häuser der Lage an, die Lage fragt nur noch, _ob_ es Bauland
gibt (`hasFreeBuildingLand`), und `getOwnedStock` bekommt den Tick. Bei Tick 190 703 → 666
Abfragen, an der Uhr nicht messbar (Rauschen ±25 ms). **Damit ist das Zählen ausgereizt:** Was
bleibt, fällt je Einwohner einmal an — eigene Flächen, Wohnung, Vorrat — und ließe sich nur
über die Stadtlage je Tick teilen, die das Verhalten ändert und deshalb ausscheidet. Der
nächste Hebel wäre ein anderer: `raw: true` in den heißen Lesepfaden, damit Sequelize keine
Instanzen baut. Erst an einer Stelle ausprobieren und messen. **Zurückgestellt** zugunsten
der übrigen Punkte.

**Was es den Messläufen gebracht hat** (11.10.2026): 2000 Ticks in 28 bis 37 Minuten — mit
vier Läufen gleichzeitig auf acht Kernen. Zuletzt hieß es hier fünfzig Minuten für einen.

Die Stadtlage **je Tick** statt je Aufnahme ist weiter offen — und bleibt eine
Verhaltensänderung: Ein Bild, das über den Tick lebt, ist nach dem ersten Kauf falsch.

**Mit 5.56 sind es 540 Abfragen je Tick** (613 ms). Die Angebotsliste fragt seither nicht
mehr je Zeile nach — was sich in der frischen Messwelt nicht zeigt, weil dort ein einziges
Angebot hängt, wohl aber in einer gewachsenen Stadt; ein Test hält es fest.

**Mit 5.49 waren es 571 Abfragen je Tick** (689 ms) — die Pachtflächen und die
Verwandtschaft holten je Fläche und je Person einzeln, was sich in einem Zug holen lässt.
Der Rest verteilt sich auf `characters` (118), `buildings` (115), `skills` (55) und
`worlds` (51).

**Ein erster Versuch mit 5.48 brachte zwei Prozent.** Die Häuserzeile der Stadt wird jetzt
einmal je Lageaufnahme geholt statt dreimal (freier Arbeitsplatz, fehlende Werkstatt,
Marktplatz). Das ist richtig und reicht nicht: Die verbleibenden 190 `buildings`-Abfragen
stecken in den **Diensten**, die `lageAufnehmen` ruft — jeder holt sich, was er braucht,
selbst. Wer hier weiterkommen will, muss an die Stadtlage je Tick oder an die Dienste, nicht
an einzelne Aufrufe.

**Nachgemessen am 04.10.2026 — die Messläufe sind inzwischen das Nadelöhr.** Ein Lauf
über 2000 Ticks (Saat 86) kostet je nach Stadt sehr Verschiedenes:

| Stand                                  | Lebende am Ende |          Dauer | je Tick |
| -------------------------------------- | --------------: | -------------: | ------: |
| ohne Kornspeicher, Stadt stirbt (5.95) |               6 |          930 s |   0,5 s |
| mit Kornspeicher (5.99)                |              46 |         2894 s |   1,4 s |
| zwei Läufe parallel (5.96 und 5.97)    |               — | je 2700–2900 s |       — |

**Eine lebende Stadt kostet knapp fünfzig Minuten je Messung**, und seit die Schritte
einzeln gemessen werden (Punkt 115), wartet jeder Schritt darauf. Die Zeit wächst mit den
Einwohnern, weil jede NPC-Entscheidung ihre eigene Lageaufnahme macht.

**Und die Schritte 5.95 bis 5.99 haben je NPC neue Fragen dazugelegt**, das sei offen
gesagt: Die Knappheit (`supplyService.knappeHandwerke`) wird in der Werkstattwahl und in
der Stellensuche je Entscheidung neu ermittelt — Einwohnerzahl, Warenbestand je Ware —,
obwohl sie eine Frage an die **Stadt** ist und sich innerhalb eines Ticks kaum ändert. Sie
ist der naheliegendste Kandidat für die „Stadtlage je Tick" von oben: einmal je Tick und
Stadt ermittelt, allen NPCs gereicht. Gemessen ist ihr Anteil nicht; vor dem Umbau gehört
ein Abfragezähler daneben, wie bei 5.49.

### 75. Die Testläufe dauern zu lange

**Gemessen am 20.08.2026, auf vier Kernen:** Die volle Suite braucht rund **sieben
Minuten** für 715 Tests — 428 Sekunden Wanduhr, 812 Sekunden Testzeit zusammengenommen.
Das ist die Zahl, die jeder Änderung im Weg steht, denn vor jedem Commit läuft sie einmal.

**Nachgemessen am 22.08.2026:** 777 Tests in **346 Sekunden** Wanduhr (690 Sekunden
Testzeit). Also knapp sechs Minuten für zweiundsechzig Tests mehr — je Test ist es
schneller geworden, in der Summe kaum. Ein Teil davon ist 5.49/5.50 zu verdanken: Weniger
Abfragen je Tick schlagen auf jeden Test durch, der eine Welt laufen lässt.

**Die reinen Logiktests sind es nicht.** `src/lib/game/` bringt 374 Tests in **fünf
Sekunden** durch. Die Last liegt woanders:

```
src/lib/game/ (374 Tests)              5,0 s
buildingService.spec.ts (36 Tests)    13,6 s   davon 4,2 s Tests, der Rest Laden
measure.spec.ts (2 Tests)             18,7 s   davon 15,0 s Tests
```

Zwei Ursachen, die sich überlagern: **Startkosten je Datei** — Transform und Import, bei
58 Dateien auf vier Kernen — und **Dateien, die Ticks simulieren**. Ein Tick kostet rund
700 ms (Punkt 67), und daran hängt alles, was Zeit vergehen lässt.

**Was schon ausprobiert und verworfen ist:** `--pool=threads` statt der Vorgabe `forks`
ist **langsamer** (7,1 s statt 5,0 s auf `src/lib/game/`). Kein Weg.

**Was als Nächstes zu tun wäre:** Ein Lauf, der die Zeit **je Datei** ausgibt. Bekannt ist
bisher nur, dass `buildingService` mit 4,2 Sekunden nicht der Grund sein kann — die 812
Sekunden müssen sich auf wenige Dateien ballen, vermutlich die, die Welt und Ticks
simulieren. Erst danach lohnt es, irgendwo zu kürzen.

**Was unabhängig davon geht:** die Suite teilen. Ein Skript nur für `src/lib/game/` gäbe
eine innere Schleife von fünf Sekunden; Datenbank und Simulation liefen dann nur noch vor
dem Commit. Das ändert nichts an der Gesamtdauer, aber viel an der Arbeit damit.

**Und was es nicht löst:** Der Messlauf selbst wird nicht schneller, solange ein Tick 700
ms kostet — 1200 Ticks sind knapp fünfzehn Minuten Untergrenze. Das ist Punkt 67 und ein
eigenes Vorhaben.

**Eine Beobachtung vom 05.09.2026, ausdrücklich ungemessen:** Der Messlauf über 2000 Ticks
brauchte nach 5.83 **2316 Sekunden**, nach 5.81 noch 1705 und nach 5.76 838 — bei
ähnlicher Bevölkerung. Naheliegende Verdächtige sind die Solvenzabfragen aus 5.81/5.82
(zwei je Aufnahme) und der lebhaftere Handel, seit die Bauern ihre Ernte behalten. **Welche
davon es ist, weiß niemand**; die Aufschlüsselung aus 5.48 wäre der Weg, und sie steht seit
Punkt 67 bereit. Zuerst messen, dann eingreifen — die Zahlen oben sind Anlass, keine
Ursache.

**Nachgemessen am 03.10.2026:** Die volle Suite braucht für rund 900 Tests gut **zwei
Minuten** Wanduhr — weniger als die Hälfte von August, bei mehr Tests. Das drängt nicht
mehr. Was drängt, sind die Messläufe (Punkt 67): fünfzig Minuten je Lauf mit lebender
Stadt.

**Nachgemessen und angegangen am 09./11.10.2026.** Die Suite war wieder auf **356 Sekunden**
gewachsen, und die Zeit je Datei — oben als nächster Schritt genannt — zeigte, woran: drei
Simulationen (`worldComesAlive` 353 s, `selfSustaining` 207 s, `selfSustainingEconomy`
169 s), alle übrigen Dateien je unter neun Sekunden. Die Wanduhr der Suite war schlicht die
der langsamsten Simulation.

- **Die Suite ist geteilt**, wie oben vorgeschlagen: `npm run test:unit` lässt die drei aus
  (**17 Sekunden**), `npm run test:sim` nimmt nur sie, ein schlichtes `vitest run` — so
  ruft es die CI — beide.
- **Ein Tick kostet die Hälfte** (Punkt 67, 5.105): 743 → 367 ms bei 14 Einwohnern.
- **Sequelizes Vorsorge-Stack** läuft in Tests nicht mehr durch Vites Source-Map-Übersetzung
  (`vitest.setup.ts`): noch einmal gut 20 % je Tick.

Die volle Suite braucht damit **gut zwei Minuten** (133–141 s). Was bleibt, ist dasselbe wie
in Punkt 67: Die Simulationen und Messläufe hängen an der Tickzeit.

### 85. Der Kornspeicher backt aus dem Nichts — verteuert mit 5.86

**Angemerkt am 22.08.2026:** „Eigentlich sollte der Kornspeicher wie auch die städtische
Schmiede entfernt werden. Aber dann wäre das Dorf ohne Nahrungsversorgung." Beides stimmt,
und dazwischen liegt ein Befund, der beim Nachsehen aufgefallen ist.

**Was der Kornspeicher tut.** `buyFromGranary` legt dem Käufer die Ware ins Inventar und
bucht sein Geld in die Stadtkasse. Das Geld wechselt also den Besitzer — die Regel aus
Punkt 66 ist gewahrt. Das **Brot** aber entsteht in diesem Augenblick: kein Feld, keine
Mühle, kein Backhaus, kein Vorrat, der zur Neige ginge. Er ist der einzige Ort in dieser
Welt, an dem Ware aus dem Nichts kommt.

**Und er ist ein Konkurrent, der nicht wirtschaften muss.** Er verkauft zum Grundpreis
(vier Münzen), unbegrenzt, ohne Zutaten, ohne Aktionspunkte, ohne Standgeld. Ein Bäcker
müsste Getreide kaufen, mahlen lassen, backen und davon leben — und träte gegen einen
Anbieter an, der nichts davon hat. Solange der Kornspeicher steht, lohnt kein Backhaus.

**Damit hängen drei Befunde zusammen:**

- **Punkt 70** (alle schmieden, keiner backt): Die Brotkette wird nie gebaut, also lernt
  sie niemand.
- **Punkt 76** (niemand kann sich einen Ausbau leisten): Wer backen wollte, bräuchte 220
  Münzen für das Backhaus — und die verdient niemand.
- **Dieser hier**: Selbst wer sie hätte, verkaufte gegen einen Anbieter, der zum
  Selbstkostenpreis von null anbietet.

**Zu entscheiden ist die Reihenfolge, nicht das Ziel.** Der Kornspeicher kann erst weg,
wenn die Kette trägt — sonst verhungert die Stadt, und zwar wirklich: Im Messlauf über 600
Ticks entstand **kein einziges Backhaus**, alles Brot kam von ihm. Denkbare Zwischenstufen:
ein **begrenzter Vorrat**, der sich nur aus Ernten füllt (dann ist er ein Speicher und kein
Backofen), oder ein **Preis über dem der Bäcker**, der ihn zur Notversorgung macht statt
zur Konkurrenz. Beides gehört zu Punkt 15, wo über Waren und Ketten entschieden wird.

**Nachgesehen am 05.09.2026, ehe daran gedreht wurde — und gut, dass vorher nachgesehen
wurde:** Der Kornspeicher ist **nicht** die Sperre. Der Bäcker scheitert zwei Stufen
davor, am Baumaterial: Ohne Quader und Eisen lässt sich **keine** Werkstatt errichten, und
beides kam nie auf den Markt, weil niemand Stein oder Erz pachtete (Punkt 103, behoben mit
5.84). In der Stadt konnten zwei Menschen backen; ein Backhaus hätte keiner von ihnen
bauen können, ganz gleich, was Brot kostet.

**Für diesen Punkt heißt das:** Die Reihenfolge, die er selbst vorgibt („erst, wenn Schritt
1 einen Bäcker hervorbringen **kann** — vorher verhungert die Stadt wirklich"), war
richtig, und die Vorbedingung war noch nicht erfüllt. Ob sie es nach 5.84 ist, sagt der
nächste Messlauf: Entstehen Mühle und Backhaus, ist der Kornspeicher dran.

**Und eine Zahl, die es vorher nicht gab:** Er ist mit 4920 von 11882 Münzen **über vierzig
Prozent der Stadteinnahmen** (Kassenbuch, 5.83). Wer ihn verteuert, füllt nebenbei die
Kasse; wer ihn abschafft, nimmt der Stadt ihr Einkommen. Das ist keine Balancing-Zahl mehr,
sondern eine Entscheidung mit zwei Seiten.

**Gebaut mit 5.86 — der Aufschlag, nicht die Abschaffung.** Von den beiden Zwischenstufen
oben ist die zweite gewählt: `GRANARY_MARKUP` = 1,5 in `economy.ts`, Brot kostet beim Amt
6 statt 4 Münzen. Der Katalogpreis bleibt unangetastet, weil an ihm auch der Zehnt und der
Verkaufspreis der NPCs hängen — der Aufschlag lebt allein im Kornspeicher.

**Warum das reicht, um die Reihenfolge umzudrehen:** Ein NPC sucht bei `BUY_FOOD` ohnehin
zuerst das billigste Angebot der Stadt und geht erst danach zum Amt (5.18), und er verkauft
zum Grundpreis. Damit liegt jeder Bäcker ab jetzt sicher unter der Krücke, statt gegen
einen Anbieter ohne Zutaten, Aktionspunkte und Standgeld anzutreten. Mitgezogen ist die
Menge, die ein NPC sich leisten kann (`leisten`): Sie rechnete am Grundpreis und hätte
sonst fünf Laibe bestellt, die das Geld nicht deckt.

**Was der Messlauf zeigen muss**, sind drei Zahlen: ob überhaupt ein Backhaus entsteht
(dann trug der Aufschlag), ob `GRANARY` in der Stadtkasse steigt (er sollte — dieselbe
Menge zum anderthalbfachen Preis) und ob die Hungertoten zunehmen (Punkt 100 — dann ist
1,5 zu viel). Die Hälfte obendrauf ist bewusst maßvoll gewählt: groß genug, dass ein Bäcker
unterbietet, klein genug, dass sie einen Tagelöhner mit drei Münzen je Tick nicht vom Brot
trennt.

**Die Reihenfolge ist damit übersprungen, und das ist vermerkt:** Der Punkt sah den
Aufschlag erst _nach_ dem Messlauf vor, der zeigt, ob 5.84 einen Bäcker hervorbringen kann.
Gemacht wurde er davor, auf Wunsch — der folgende Lauf misst beides in einem und muss
deshalb, wenn kein Backhaus entsteht, zwei Erklärungen auseinanderhalten statt einer.

**Gemessen am 06.09.2026 — zwei Läufe über 2000 Ticks, Saat 86**, einmal mit Aufschlag und
einmal mit `GRANARY_MARKUP` = 1 dagegen. Belastbar ist daran nur, was am Brotpreis hängt;
alles Emergente ist nach dem Befund von Punkt 107 schwaches Material.

|                             | ohne Aufschlag | mit 1,5 |
| --------------------------- | -------------: | ------: |
| `GRANARY` (Stadtkasse)      |           4712 |    7254 |
| gekaufte Laibe              |          ~1178 |   ~1209 |
| `BUY_FOOD`                  |            284 |     608 |
| `BUY_FOOD/NOT_ENOUGH_MONEY` |              0 |     338 |
| `EAT`                       |           1111 |    1130 |

**Die Stadt kaufte dieselbe Menge Brot und zahlte 54 Prozent mehr dafür.** Fiskalisch tut
der Aufschlag also genau das, was er soll — die Kasse hält am Ende 2481 statt 847, die
Bürger 2919 statt 3662. Dass sich die Zahl der Käufe verdoppelt, ist kein Mehrbedarf,
sondern die kleinere Portion: `leisten` deckelt am Preis.

**Die Gegenrechnung steht daneben:** 338 Käufe scheiterten am Geld, vorher kein einziger.
Das ist Punkt 100 in Reinform, und es ist der Preis, den dieser Schritt kostet.

**Ein Backhaus entstand in keinem der beiden Läufe** — und auch keine Mühle, keine
Steinmetzhütte, keine zweite Zimmerei. Der Aufschlag hat den Preis gehoben, ohne dass
jemand die Lücke füllen konnte; die Vorbedingung ist nach 5.84 weiterhin nicht erfüllt.
**Warum sie es nicht ist, war noch am selben Tag bekannt und steht als Punkt 110.**

**Zurückgenommen mit 5.87 — `GRANARY_MARKUP` steht wieder auf 1.** Den Ausschlag gab der
Selbsterhaltungstest: Mit der neuen Werkstattwahl aus 5.87 verhungerte darin ein Mann mit
**fünf Münzen an einem Brot zu sechs**, und dieselbe Welt mit dem Grundpreis kam ohne
einen Hungertoten durch. Was in den Messläufen 338 gescheiterte Käufe waren, ist damit ein
Toter in einem Test, der genau eine Frage stellt: Trägt sich die Welt selbst?

**Der Aufschlag ist richtig und verfrüht** — dieselbe Diagnose wie beim ersten Anlauf, nur
jetzt mit Zahlen auf beiden Seiten. Er gehört gezogen, sobald ein Backhaus steht; dann
schützt er einen Bäcker vor einer Krücke, die zum Selbstkostenpreis von null anbietet.
Vorher verteuert er nur das Brot der Ärmsten. Die Zahl bleibt als Konstante stehen, damit
sie ein Handgriff ist und kein Umbau.

**Und der Weg dorthin führt über Punkt 110**, nicht über den Preis.

**Probeweise gestrichen am 02.10.2026 (5.95) — und zurückgenommen, ehe es committet war.**
Der Kornspeicher war schon ausgebaut: `buyFromGranary` weg, `BUY_FOOD` kauft nur noch am
Markt, die Seite `/granary` gelöscht. Gemessen über 2000 Ticks, Saat 86:

|                     | ohne Vorrat | 20 Laibe je Kopf |
| ------------------- | ----------: | ---------------: |
| Tode (davon Hunger) |     29 (29) |          34 (33) |
| Geburten            |           2 |               13 |
| Lebende am Ende     |       **0** |                6 |
| Mühle / Backhaus    |       — / — |  ab 500 / ab 750 |

**Ohne Vorrat stirbt Grünau aus.** Es entstehen sieben Zimmereien und vier Schmieden, aber
nie eine Mühle: Die Besitzer verhungern, ihr Betrieb fällt heim und gibt das Handwerk frei
(Punkt 89), und der Nächste baut wieder das Billigste ohne Materialbedarf daneben.

**Mit Vorrat verschiebt sich das Sterben nur.** Zwanzig Laibe tragen gut 800 Ticks; bis
dahin stirbt niemand, danach 18 Menschen in 250 Ticks. Die Kette entsteht, aber in der
falschen Reihenfolge und zu spät: Die Müllerin (Ermgard, mit eigenem Getreideacker) mahlte
450 Ticks lang Mehl, das niemand kaufte, weil es noch kein Backhaus gab, und lebte mit
0 bis 25 Münzen von der Hand in den Mund. Das Backhaus baute eine Bäuerin ohne `BAKING`,
die 150 Ticks später starb. Danach fielen Mühle und Backhaus an die Stadt und fanden in
über tausend Ticks **keinen Bieter** (Punkt 113). In der ganzen Stadt kam `BUY_INPUT`
siebenmal vor.

**Alle sieben Pächter starben mit Geld in der Tasche und ohne Brot** — einer mit 804
Münzen. Es lag nicht am Geld, sondern daran, dass nichts zu kaufen war; und wer hungert
und kein Brot findet, kennt nur noch Lohnarbeit (`ueberleben` in `npc.logic.ts`), keine
Ernte und kein Backen.

**Damit bleibt er, bis die Kette trägt.** Was 5.95 von dem Versuch behält, ist die
Knappheitsregel aus Punkt 89 und das Messwerkzeug `MEASURE_FOOD`. Der Ausbau selbst ist
überschaubar — `buyFromGranary`, `granaryOffers`, `GRANARY_MARKUP`, der Rückfall in
`BUY_FOOD`, der Posten `GRANARY` im Kassenbuch und die Seite `/granary` — und wird neu
gemacht, wenn ein Lauf ohne Kornspeicher eine Stadt zeigt, die sich ernährt. Woran es bis
dahin hängt, steht in den Punkten 113 bis 115.

**Und mit ihm trägt die Kette — gemessen am 02.10.2026 (Stand 5.96, Saat 86, 2000
Ticks).** Mit Kornspeicher und der Knappheitsregel aus 5.95 lief die Stadt zum ersten Mal
so, wie sie soll: eine Mühle, die Mehl verkauft (101 Säcke am Ende im Laden), Bäckereien,
die es einkaufen (`BUY_INPUT` 254-mal), 52 Häuser, 10 Tote, davon einer aus Not. Der
Kornspeicher nahm dabei 3728 Münzen ein — weniger als die 4712 vom 06.09., obwohl die
Stadt größer war. **Er überbrückt, und die Kette wächst darunter heran.** Das ist der Weg
zu seiner Abschaffung, nicht der Grund, ihn zu behalten: Der nächste Lauf ohne ihn wird
gemacht, sobald die Schritte aus Punkt 115 gemessen sind.

**Und mit 5.101 braucht ihn die Stadt kaum noch — gemessen am 04.10.2026.** `GRANARY`
brachte in 2000 Ticks **660 Münzen**, rund 165 Laibe für 44 Einwohner; in 5.96 waren es
3728, in 5.99 4972. `BUY_INPUT` stieg auf 892: Bäckereien kaufen Mehl, die Stadt isst ihr
Brot. **Damit ist der nächste Lauf der ohne Kornspeicher.** Der Rückbau ist neu zu machen
(siehe oben), dann wird gemessen.

**Abgerissen mit 5.102 und gemessen am 04./05.10.2026** (Saat 86, 2000 Ticks):

|                     | 5.101 (mit ihm) | 5.102, ohne Vorrat | 5.102, 20 Laibe Start |
| ------------------- | --------------: | -----------------: | --------------------: |
| Häuser am Ende      |              68 |                 21 |                **86** |
| Lebende am Ende     |              44 |                  — |                **62** |
| Geburten            |              28 |                  1 |                    39 |
| Tode (davon Not)    |          11 (4) |            29 (29) |                12 (6) |
| Bäckereien / Mühlen |          8 / 11 |              — / — |                9 / 12 |

**Ohne Vorrat stirbt die Gründergeneration**, ehe die Kette steht: elf Hungertote bis Tick
250, danach ein Kommen und Sterben. Man verhungert in hundert Ticks; die erste Bäckerei
braucht fünfhundert. **Mit zwanzig Laiben Proviant je Kopf wird es der beste Lauf aller
bisherigen** — bis Tick 1250 stirbt niemand, die Stadt wächst ohne Unterbrechung auf 86
Häuser, und am Ende liegt in neun Bäckereien und am Markt Brot zum Kauf. Die Kette trägt;
was fehlt, ist eine Anlaufhilfe, und die kommt bisher aus dem Messwerkzeug.

**Entschieden am 05.10.2026, gebaut wird es als Nächstes:**

1. **Gründerproviant** — der Weltaufbau (`seedWorld`) gibt jedem Gründer Brot für ein paar
   Wochen in die Kammer. Genau das ist gemessen.
2. **Proviant für Zugezogene** — wer ankommt, bringt ein paar Laibe mit. Wer reist, hat
   Wegzehrung dabei; und wer in der ersten Woche Arbeit sucht, soll dabei nicht
   verhungern.

**Offen aus demselben Lauf:**

- **Die Stadtkasse steht am Ende bei null**, die Grundsteuer brachte 1381 statt 4447. Das
  fehlende `GRANARY` erklärt das nicht allein. Eine Stadt ohne Geld zahlt weder Sold noch
  Löhne für öffentliche Bauten — nachsehen, ehe es live geht.
- **Sechs Hungertote, alle nach Tick 1250.** Möglich: Zugezogene ohne Proviant (dann löst
  es Punkt 2), oder die leere Kasse.
- **`selfSustaining.spec.ts` ist rot**: Er lässt die Welt fünf Spieljahre laufen, und so
  früh steht die Kette nicht. Mit dem Gründerproviant gehört er neu betrachtet.
- **Vor dem Deploy** die Live-Welt ansehen (`scripts/gruenau-sql.sh`): Wie viele Bäcker,
  Mühlen und wie viel Brot gibt es dort? Für Grünau ist die Gründerzeit vorbei; dort zählt,
  ob die bestehende Stadt ohne Kornspeicher über die Runden kommt.

**Gründerproviant und Wegzehrung gebaut mit 5.103** (je zwanzig Laibe, siehe
`FOUNDER_PROVISIONS` und `ARRIVAL_PROVISIONS`); `selfSustaining.spec.ts` ist damit wieder
grün.

**Und die Live-Welt angesehen am 09.10.2026** (`scripts/gruenau-sql.sh`, nur lesend). Dort
läuft **0.5.91** auf MariaDB, Tick 6166 — also der Stand vor allem, was zu diesem Punkt
gebaut wurde:

| Live-Grünau                             |                                        |
| --------------------------------------- | -------------------------------------: |
| Lebende                                 |                                     30 |
| Mühlen / Bäckereien                     |                              **0 / 0** |
| Pachten                                 | 2 × Holz, 1 × Stein, **kein Getreide** |
| Wer backen kann / Ackerbau kann         |                    2 (bis Stufe 5) / 3 |
| Brot in allen Kammern                   |                           **66 Laibe** |
| Brot, Mehl, Korn am Markt oder im Lager |                                 nichts |

**Mit dem Branch `brotkette` deployt, verhungerte die Live-Welt** — 66 Laibe sind gut zwei
je Kopf, rund achtzig Ticks. Der Gründerproviant greift dort nicht, die Gründerzeit ist
vorbei; Wegzehrung bekommt nur, wer neu ankommt. **Der Übergang braucht deshalb eine
eigene Entscheidung:**

- **A) In zwei Etappen.** Erst bis 5.101 deployen, mit Kornspeicher — Versteigerung,
  Werkstattwahl nach Bedarf und Umsatteln lassen die Kette auch live entstehen. Den
  Kornspeicher erst abreißen, wenn `gruenau-sql.sh` dort Mühle, Bäckerei und Brot am
  Markt zeigt.
- **B) Mit einer Brücke.** Eine einmalige Migration gibt jedem Lebenden Proviant wie einem
  Gründer. Schneller, aber ungemessen: Ob 800 Ticks reichen, damit die Kette in einer
  Welt ohne Getreidepacht anläuft, weiß niemand.

Empfohlen ist A. Und vor jedem Merge: Die Migrationen 0027 und 0028 sind nur gegen SQLite
geprüft, live läuft MariaDB.

**Gemessen am 09.10.2026 — die Welt trägt mit ihrem eigenen Proviant** (5.103, Saat 86,
2000 Ticks, ohne `MEASURE_FOOD`):

|                     | 5.101 (mit ihm) | 5.102 + 20 Laibe (Werkzeug) | **5.103** |
| ------------------- | --------------: | --------------------------: | --------: |
| Häuser am Ende      |              68 |                          86 |        77 |
| Lebende am Ende     |              44 |                          62 |    **63** |
| Geburten            |              28 |                          39 |        36 |
| Tode (davon Not)    |          11 (4) |                      12 (6) | **8 (1)** |
| Stadtkasse am Ende  |             523 |                       **0** |      1122 |
| Bäckereien / Mühlen |          8 / 11 |                      9 / 12 |    8 / 13 |

Bis Tick 1250 stirbt niemand, am Ende leben so viele wie in keinem Lauf zuvor, und es gibt
**einen** Hungertoten in 2000 Ticks. Die späten Hungertoten des Laufs mit Messvorrat sind
verschwunden — dort bekam ein Zugezogener seinen Vorrat erst nach der Ankunft, jetzt bringt
er ihn mit. Und die **Stadtkasse ist nicht mehr leer**: Grundsteuer 2177, davon 279 nicht
eintreibbar; die Null im Lauf davor war kein Dauerzustand.

**Damit ist der Kornspeicher auf dem Branch abgerissen, und die Stadt kommt ohne ihn aus.**
Offen ist nur noch der Weg in die Live-Welt (oben).

**Etappe A ist live, seit 09.10.2026 (0.5.105).** Der Branch `brotkette` ist nach `main`
gemergt, der Abriss aus 5.102 auf `main` zurückgenommen — alles andere ging mit: die
Versteigerung nach Nutzen, die Werkstattwahl nach Bedarf, das Umsatteln, das Mahlen als
eigene Fertigkeit und der Proviant für Zugezogene. Die Migrationen 0026 bis 0028 liefen auf
MariaDB durch; 0027 liest seit 5.104 erst und schreibt dann, statt in einem Satz in dieselbe
Tabelle zu schreiben und aus ihr zu lesen. Gesichert vorher: `~/backups/houses-2026-10-09-vor-0.5.105.sql.gz`
auf dem Uberspace. Nach dem Deploy: 30 Lebende wie zuvor, Tick 6173.

**Etappe B — der Abriss auch live — kommt, wenn die Live-Welt eine Kette hat.** Prüfen mit
`scripts/gruenau-sql.sh`: eine Mühle und eine Bäckerei in Bürgerhand und Brot am Markt.
Dann wird die Rücknahme (`abae0f8`) zurückgenommen, als eigene Version.

## Befunde aus der laufenden Welt

Was die laufende Welt oder ein Messlauf gezeigt hat und noch nicht ganz erledigt ist.

**Stand der Wirtschaft am 04.10.2026** (bis zum 10.12.2026 ein eigener Abschnitt):

**Die Brotkette trägt.** Im Lauf auf 5.101 (Saat 86, 2000 Ticks) kaufen Bäckereien Mehl
(`BUY_INPUT` 892), die Stadt wächst auf 68 Häuser, und der Kornspeicher bringt nur noch 660
Münzen — er überbrückt kaum noch etwas. Die größte Einnahme der Stadt ist die Grundsteuer.
Was jetzt ansteht, steht in den Punkten darunter und bei 85: der Lauf ohne Kornspeicher,
die überschießende Zahl der Mühlen (116) und der vierte Weg des Umsattelns (115).

**Und ohne Kornspeicher** (5.103, gemessen am 09.10.): 77 Häuser, 63 Lebende, ein Hungertoter. Gründer und Zugezogene bringen Proviant mit; seit 0.5.105 läuft das alles live, nur der Kornspeicher bleibt dort, bis die Live-Welt eine eigene Kette hat (Punkt 85).

Die Übersicht vom 29.08.2026, die hier stand, ist mit ihren Punkten ins Archiv gezogen
(`ERLEDIGTE_PUNKTE.md`, am Ende).

### 98. Renoviert wird fast nie, und ein Brand kann eine Stadt um ihr Handwerk bringen

**Befund vom 28.08.2026, aus den ersten beiden Läufen mit vollem Takt.** Über vierzig
Spieljahre stehen 18 beziehungsweise 19 Brände gegen **5 beziehungsweise 7
Renovierungen**. Ein Haus verfällt von selbst, ein Brand beschleunigt es, und beides
trifft auf einen Einwohner, der von seinen Münzen zuerst Brot kauft.

**Was daraus folgt, hängt am Würfel — und das ist der eigentliche Befund.** Die beiden
Läufe gehen hier vollständig auseinander:

|                    |                                   Saat 86 |                    Saat 7 |
| ------------------ | ----------------------------------------: | ------------------------: |
| Häuser am Ende     |                                        11 |                        20 |
| Verlauf            |                  11 → 14 → 11, schwankend |   5 → 20, stetig steigend |
| `BUILD_HOME`       |                                        12 |                        18 |
| Die Zimmerei       | **als Ruine verschwunden**, nicht ersetzt | **auf Stufe 2 ausgebaut** |
| `UPGRADE_WORKSHOP` |                                         0 |                         1 |

Bei Saat 86 verlor die Stadt ihre einzige private Werkstatt und bekam keine zweite —
`CRAFT` fiel von 595 auf 432, `HARVEST` von 607 auf 315. Bei Saat 7 stand dieselbe
Zimmerei am Ende ausgebaut da. **Die erste Fassung dieses Punktes las den Einzelfall als
Regel** („es verfällt mehr, als aufgebaut wird"); der zweite Lauf widerlegt das. Der
Kapitalstock schrumpft nicht — er hängt an einem einzigen Gebäude.

**Und genau das ist das Problem.** Solange es je Handwerk einen Betrieb gibt (Punkt 89)
und ein abgebranntes Haus niemanden auf den Gedanken bringt, es wieder aufzubauen, kostet
**ein** unglücklicher Wurf die Stadt ein ganzes Gewerbe — auf Dauer, denn nachrücken kann
niemand. Ein Wiederaufbau nach der Ruine fehlt ganz: Wer sein Haus verliert, hat kein
Vorhaben, es neu zu errichten.

**Zu prüfen ist deshalb weniger die Verfallsgeschwindigkeit als die Ersetzbarkeit.**
Gehört zu Punkt 89 und, was den Preis einer Renovierung gegen den eines Brotes angeht,
zu Punkt 16.

**Belegt am 05.09.2026 mit dem Kassenbuch** (5.77, 2000 Ticks, Saat 86): `PUBLIC_REPAIR`
tauchte im Buch **überhaupt nicht auf**. In vierzig Spieljahren hatte kein Bürgermeister
ein öffentliches Gebäude instand gesetzt — aus „fast nie" war „kein einziges Mal"
geworden. Gebaut hat er dagegen (`PUBLIC_BUILD` 350) und erschlossen (`DEVELOPMENT` 1080):
Er gab Geld aus, nur nicht dafür.

**Für Läufe ab 5.78 gilt dieser Beleg nicht mehr**, und zwar aus einem Grund, der nichts
mit dem Bürgermeister zu tun hat: Seither kostet Instandsetzen keine Münze, sondern
Aktionspunkte — es gibt also **keine Buchung mehr**, die das Kassenbuch zeigen könnte.
Die Zeile fehlte im Bericht nach 5.78 nicht, weil nicht repariert wurde, sondern weil das
Buch an dieser Stelle blind geworden war; einmal ist genau das fehlgedeutet worden. Der
tote Grund ist mit 5.79 gestrichen.

**Wer das künftig messen will, braucht ein anderes Maß** — die Zahl der Instandsetzungen
oder den Zustand der öffentlichen Bauten über die Zeit, nicht ihre Kosten. Ein Vorgang,
der nichts kostet, hinterlässt in einem Kassenbuch keine Spur.

**Messbar gemacht mit 5.85.** Der Bericht sagte bis dahin nur, **wie oft** es brannte — 23
Brände im Lauf nach 5.84 —, aber nicht, **was**. Zwei Läufe zeigten eine Schmiede bei Tick
1750 und keine bei Tick 2000; ob sie abbrannte oder nie gebaut wurde, war daraus nicht zu
sagen. Seither steht im Bericht:

```
=== WAS BRANNTE UND WAS VERFIEL ===
  Brände 23, davon: Wohnhaus 14, Zimmerei 3, …
  Zur Ruine verfallen 6, davon: Wohnhaus 5, Schmiede 1
```

**Dabei kam ein Fehler heraus, der die Chronik betraf.** Eine Ruine ließ sich gar nicht
benennen: `zurRuineWerden` trug die Kennung des Gebäudes ein, löschte es im selben Atemzug,
und die Chronik schlägt den Namen im Gebäude nach — herausgekommen ist **„jemand ist zur
Ruine verfallen"**. Der Kommentar an der Stelle warnte seit jeher davor („ein Haus, das
spurlos verschwindet, ist keine Geschichte"), nur reichte die Kennung dafür nicht. Jetzt
steht der Name in der Zeile selbst.

**Befund vom 07.11.2026 in Grünau:** Zustand der Betriebe zwischen 25 und 82 Prozent, die
einzige Mühle bei 51, seit über 480 Ticks ohne Instandsetzung. Es gab keine Bretter am Markt,
weil die einzige Zimmerei einem abwesenden Spieler gehörte (0.7.1, Punkt 92). Ob die Besitzer
mit Bretter am Markt auch reparieren, ist offen: Mehrere haben keine Münze.

**Was die Zahlen dann sagen, ist noch offen** — dieser Eintrag hält nur fest, dass sie ab
jetzt da sind. Die Frage dahinter (brennt das Handwerk ab, oder entsteht es nie?) gehört zu
Punkt 103 und wird am nächsten vollen Lauf entschieden, nicht hier.

**Befund vom 30.11.2026 in Grünau, behoben mit 0.11.4: Wer arm ist, kommt an das Brett nie
heran.** Binnen 80 Ticks (7322–7404) verfielen fünf Wohnhäuser, zwei Bäckereien und eine
Mühle, alle von lebenden Besitzern. Die Ursache stand in `savingsGoal`: Die Reparatur fehlte
dort. Ein Verheirateter mit eigenem Haus hatte damit kein Sparziel, arbeitete bis zur
Rücklage und hörte auf. Das Brett kauft `sicherheit` aber erst, wenn es **über** die Rücklage
hinaus bezahlbar ist. Norbert stand mit 36 Münzen bei 36 Rücklage, das Brett kostete 6,
sein Haus bei Zustand 1; 15 von 36 Erwachsenen standen auf ±2 Münzen an ihrer Rücklage. Damit
ist die offene Frage vom 07.11. beantwortet: Bretter waren am Markt, es fehlte das Geld.

Seit 0.11.4 spart, wer ein baufälliges Gebäude hat, auf das Material für **einen** Anlauf,
vor Anbau und Werkstatt. **Gemessen am 06.12.2026** aus der Sicherung desselben Tages (Tick
~7550), 300 Ticks, Saaten 1 und 2, vorher gegen nachher:

- **Odilia** (Haus bei 45, 41 Münzen, Rücklage 40, kein Brett), mit `MEASURE_TRACE` verfolgt:
  vorher 150 Ticks untätig („zufrieden"), kein Kauf, keine Reparatur, das Haus fällt auf 30.
  Nachher zwei Schichten über die Rücklage, Brett gekauft, bei Tick 7557 repariert.
- Das neue Sparziel trugen 5 bzw. 6 Leute (66 bzw. 41 Fälle).
- **Ruinen 0 in allen vier Läufen — ohne Aussage, und zwar weil keine möglich war:** Das
  schlechteste private Gebäude stand in der Sicherung bei 45, und 300 Ticks Verfall sind
  30 Punkte. Einstürzen konnte in diesem Fenster nichts, mit oder ohne Fix.
- `RENOVATE` insgesamt 195 → 188 und 189 → 161 — **kein Gegenbeleg**, aus zwei Gründen: Die
  Zahl zählt die Arbeit am eigenen Rohbau mit, und zwei Läufe gehen nach der ersten anders
  getroffenen Entscheidung auseinander. Bei Saat 2 brannte es nachher zweimal, vorher nie,
  und Brände hängen nicht an der Reparatur. Den Unterschied zeigt die Einzelspur, nicht die
  Summe.

Für einen Lauf, in dem auch die Ruinen etwas sagen, braucht es mindestens 500 Ticks aus
derselben Sicherung. Ein Tick der Grünau-Welt kostet rund sechs Sekunden; 1000 Ticks
passen allein nicht in die zwei Stunden, die der Messlauf hat.

### 122. Die Hungersnot von Grünau — behoben mit 0.11.0, der Zehnt springt noch

**Nicht zu verwechseln mit Punkt 100** (`ERLEDIGTE_PUNKTE.md`), „Die Stadt verhungert an ihrer
eigenen Steuer“: Der war ein Befund aus dem Messlauf und ist erledigt. Dieser hier ist in der
laufenden Welt eingetreten.

**Befund vom 07.11.2026**, Tick 6871: 18 Hungertote ab Tick 6490, die Einwohnerzahl fiel
rechnerisch von 37 auf 27. Im Tageslog fehlen der 15., 17. und 18.10.; warum, ist nicht geklärt.

**Behoben mit 0.7.0:** Waisen hatten niemanden, der für sie sorgte (alle vier toten Kinder),
und Tote behielten ihre Stelle (sieben von elf Verträgen).

**Offen, und das ist die Ursache selbst:** Die Grundsteuer zog in drei Terminen 2141 Münzen
ein (Tick 6311 bis 6411), nachdem die NPCs rund 55 Grundstücke für 8 bis 20 Münzen ersteigert
hatten. Danach stieg `EMPLOYER_BROKE` von rund 20 auf bis zu 155 am Tag, und die Essvorgänge
brachen ein. Die Stadtkasse hielt am 07.11. 2110 Münzen, alle NPCs zusammen 1072. Belegt sind
Zeitfolge und Beträge, nicht die Bargeldstände von damals.

**Gemessen am 10.11.2026, mit 0.9.4: Die Steuer ist die Ursache, die Schmiede nicht.** Ein
Messlauf mit Saat brachte keine Hungersnot, also lief Grünau selbst noch einmal: aus der
Sicherung vom 11.10.2026 (`vor-deploy-20261011-173940.sql.gz`, Tick 6222 — vor dem Einsturz
der Schmiede bei 6291 und vor der Auktionswelle ab 6304), 580 Ticks, je drei Saaten, mit dem
Code von 0.9.4 (`MEASURE_FROM`, `MEASURE_LAW`, `MEASURE_RENOVATE`):

| Variante         | Hungertote (Saat 1/2/3) | Zuzug | Lebende am Ende | Geld der Leute am Ende | Stadtkasse am Ende |
| ---------------- | ----------------------: | ----: | --------------- | ---------------------- | ------------------ |
| Grundlauf        |          **18** (7/8/3) |    30 | 42 / 34 / 40    | 1536–2848              | 1825–2999          |
| Grundsteuer 0    |           **2** (0/1/1) |    35 | 53 / 49 / 42    | 4138–5495              | 4–406              |
| Schmiede instand |        **26** (6/10/10) |     6 | 34 / 33 / 34    | 1338–1542              | 1574–1907          |
| beides           |           **1** (0/1/0) |    27 | 51 / 41 / 38    | 2812–5712              | 145–751            |

- **Der Nachbau trifft:** Live starben zwischen 6222 und 6801 19 Menschen, 11 davon unter
  fünfzig; die Welle begann bei 6550. Der Grundlauf zeigt dieselbe Welle zur selben Zeit —
  **mit dem heutigen Code**. 0.7.0 hat die Waisen gerettet, nicht die Stadt.
- **Das Geld bleibt in der Kasse.** Mit Steuer zieht die Stadt in 580 Ticks 4000 bis 5500
  Münzen ein, 1000 bis 1800 weitere sind nicht eintreibbar, und die Kasse gibt nichts davon
  zurück. Ohne Steuer behalten die Leute das Doppelte.
- **Die Schmiede instand zu halten macht es schlimmer**, und der Zuzug bricht ein (6 statt 30).
  Vermutet, nicht belegt: Die Ruine gab Grund frei, darauf entstand Neues, und daran hängt der
  Zuzug (Punkt 114).

**Die Grenze liegt zwischen 5 und 10 Münzen** (gleicher Lauf, Satz festgehalten): bei 5
zusammen 2 Hungertote (1/0/1), bei 10 schon 21 (7/9/5).

**Gebaut mit 0.10.0: Der Bürgermeister sieht den Ausfall.** Die Stadt merkt sich beim Termin,
was geschuldet und was nicht einzutreiben war (`lastTaxDue`, `lastTaxShortfall`). Mehr als
ein Zehntel Ausfall ist ein knappes Jahr: Die Grundsteuer sinkt auf ungefähr das, was gezahlt
werden konnte (`relievedTax`, etwa 19 → 14), und erhöht wird nichts, auch nicht der Zehnt.
Erhöht wird nur nach einem fetten Jahr (höchstens 2 % Ausfall) und nur bei knapper Kasse.

**Das hilft, reicht aber nicht:** 13 Hungertote statt 18 (6/4/3). Der Verlauf zeigt warum —
die Regel senkt, sobald der Ausfall steigt, von 13 auf 2 Münzen in vier Jahren. Aber der
Ausfall bleibt bei 15 bis 27 %, auch bei zwei Münzen: Es gibt Leute, die gar kein Geld mehr
haben. **Das Geld liegt in der Kasse.** Bei Tick 450 (Saat 1) hielt sie 2630 Münzen, alle
Bürger zusammen 2541 — die Stadt besaß die Hälfte des Geldes der Welt, und gestorben wurde, als
sie am vollsten war. Ohne Steuer stand sie bei 0 bis 400. Ausgegeben wird sie nur für Löhne und
das Amtsgehalt.

**Die Armenspeisung allein half kaum** (11 statt 13 Hungertote): Über tausendmal ging sie leer
aus, obwohl die Kasse voll war — **es gab kein Brot zu kaufen.** Die Steuer hatte Bäckern,
Müllern und Bauern das Geld für Lohn und Mehl genommen (Saat 2: 170-mal hergestellt statt 1027,
`EMPLOYER_BROKE:Bäckerei` 192 statt 28), und am Ende lag kein Laib am Markt. Das Kassenbuch
zeigte den Grund: Die gesunde Stadt ohne Grundsteuer hatte einen ausgeglichenen Haushalt (4531
ein, 4407 aus), die kranke ein Viertel Überschuss (7912 ein, 6234 aus).

**Gebaut mit 0.11.0 — eine Stadt will keinen Gewinn:**

- **Das Haushaltsziel** (`TREASURY_TARGET_FACTOR`, `surplusTax`): Die Kasse soll höchstens das
  Doppelte der Rücklage halten. Darüber sinkt die Steuer im Verhältnis zum Überschuss statt um
  eine Münze im Jahr — 2000 in der Kasse bei einem Ziel von 480 senken 16 auf 3.
- **Die Armenspeisung** (`almsService`, Posten `ALMS`): Wer geschwächt ist, nichts daheim hat
  und sich kein Brot leisten kann, wird in der Unterkunft gespeist — mit Brot, das die Stadt am
  Markt kauft. Liegt keines aus, gibt es **Armengeld** für drei Laibe; bei Kindern an den, der
  sie versorgt. Nur aus dem, was über der Rücklage liegt; wer danach Geld für Brot hat, ist
  nicht mehr bedürftig.

**Ergebnis im Nachbau** (gleiche Sicherung, gleiche Saaten): **0 Hungertote** (0/0/0) statt 18.
Die Kasse blieb meist bei 800 bis 1200 statt 2000 bis 3000, die Leute behielten 3200 bis 5400
statt 1500 bis 2800, und am Ende lebten 46 bis 53 statt 34 bis 42. Das Armengeld wurde kaum
gebraucht (33 Auszahlungen, 396 Münzen) — die Arbeit macht das Haushaltsziel, das Armengeld
fängt den Rest.

**Offen: Der Zehnt springt.** Er darf in jedem Tick um fünf Prozent steigen (`TAX_EFFECT_DELAY`
ist für ihn null, weil er bei jeder Ernte greift). In Saat 1 stand er bei null und stieg, als die
Kasse am Ende unter die Rücklage fiel, binnen weniger Ticks auf 30 %. Für die Bauern ist das ein
Schlag, den das Haushaltsziel danach wieder wegnimmt — ein Pendel statt einer Regel.

**Ebenfalls offen:** Die Läufe brauchten 1400 statt 1000 Sekunden. Es lebten deutlich mehr
Leute; wie viel die Armenspeisung selbst kostet, ist nicht getrennt gemessen (Punkt 67).

Danach Punkt 126: Mit einer Zufriedenheit sieht der Bürgermeister mehr als den Ausfall.

**Zu beobachten nach dem Deploy:** Das Waisenhaus lebt vom Brot am Markt, und dort lagen am
07.11. nur zwei Laibe. Die Zeile `Waisen ohne Versorgung` im Log zeigt, wenn das nicht reicht.

### 124. Bauland entsteht zu langsam — eine Erschließung braucht den ganzen Lauf

**Befund vom 08.11.2026**, Saat 86, 600 Ticks, 0.8.5. Die Restklasse „sonstiges“ aus 0.8.3
löst sich vollständig in einen Grund auf: **Es gibt kein Bauland.** Rund 1360 Mal stand ein
Unternehmungslustiger mit Geld über der Rücklage ohne Werkstatt da, weil kein Grundstück zu
haben war — 353 Mal davon für eine **Bäckerei**.

| Saat 86, 600 Ticks                 | Wert |
| ---------------------------------- | ---: |
| Ticks ohne kaufbares Bauland       |  548 |
| davon sah das Amt noch freies Land |    0 |
| Ticks mit NPC im Amt               |  550 |
| Amtshandlungen insgesamt           |    7 |
| davon `DEVELOP_LAND`               |    1 |
| Erschließung lief                  |  548 |
| Schichten geleistet                |   31 |
| Parzellen fertig (je 20 Schichten) |    1 |

**Amt und Bürger sehen dasselbe** — die Vermutung, der Bürgermeister zähle Stadtflächen
mit, die niemand kaufen kann, ist widerlegt. Der Engpass ist die **Erschließung selbst**:
eine Schicht alle 18 Ticks. Der Bürgermeister wartet regelgerecht, bis sie fertig ist
(„eine Baustelle nach der anderen“, 5.92), und tut in der Zeit fast nichts.

**Vermutlich, weil die Falschen arbeiten sollen:** Die Schichten leistet, wer Lohn sucht.
Wer auf Bauland wartet, liegt über seiner Rücklage und sucht keinen. Noch nicht gemessen.

**Mögliche Hebel**, zu entscheiden: Wer Land will, hilft beim Erschließen (eine Handlung in
der Entfaltung); der Bürgermeister legt selbst Hand an wie beim Instandsetzen (5.78);
weniger Schichten je Parzelle; mehr als eine Baustelle, wenn die Nachfrage da ist.

**Gebaut mit 0.9.1: Wer Grund braucht, hilft ihn erschließen.** Der Mechanismus stand im
Code: Eine Erschließungsschicht leistete nur, wer `WORK` wählte, und arbeiten ging nur, wer
unter seinem Sparziel lag. Wer auf Bauland wartete, hatte aber gar keines — es gab ja nichts
zu kaufen. Neu ist die Handlung `SURVEY`: Wer für das Haus seiner Familie oder seine
Werkstatt Grund braucht, keinen kaufen kann und eine bezahlbare Erschließung findet,
arbeitet dort für den Tagelohn. Gefragt wird nur, wer weder Bauplatz hat noch einen kaufen
kann; alle anderen kostet es keine Abfrage.

| 1000 Ticks             | Saat 86, 0.9.0 | Saat 86, 0.9.1 | Saat 1, 0.9.0 | Saat 1, 0.9.1 |
| ---------------------- | -------------: | -------------: | ------------: | ------------: |
| Häuser                 |             29 |         **54** |            32 |        **43** |
| Lebende                |             45 |             47 |            37 |            37 |
| Geburten               |             12 |             12 |            10 |            11 |
| Erschließungsschichten |              ? |            962 |             ? |           636 |
| Parzellen fertig       |              ? |         **48** |             ? |        **31** |
| Stadtkasse am Ende     |           1006 |         **74** |           873 |           760 |

Zum Vergleich: In 600 Ticks unter 0.8.5 waren es 31 Schichten und eine Parzelle. „Kein
Bauland zu haben“ fiel bei Saat 86 von rund 1360 (600 Ticks) auf 24 (1000 Ticks).

**Was offen bleibt:**

- **Mehr Häuser, nicht mehr Menschen.** Der Engpass hat sich verschoben — vermutlich zum
  Heiratsmarkt (Punkt 125).
- **Die Kasse.** Bei Saat 86 stehen 3932 Münzen Erschließungslohn 1941 aus Versteigerungen
  gegenüber; am Ende liegen 74 in der Kasse, und aus ihr kommt auch das Waisenbrot.
- **`BUY_MATERIAL/INVENTORY_FULL`** stand im selben Lauf 1268 Mal im Bericht. Seit 0.9.1
  nennt der Schlüssel den Inhalt der Kammer: **Sie ist voller Brot** (17 bis 20 Laibe bei 20
  Plätzen), und für Bretter ist kein Platz.

**Behoben mit 0.9.2.** Das Brot ist die Wegzehrung: Jeder Zuzügler kommt mit
`ARRIVAL_PROVISIONS` = 20 Laiben an, und ohne eigenes Haus fasst die Kammer genau 20 — seit
0.9.0 gibt es nur mehr Zuzügler, die das trifft. Die Wegzehrung bleibt (entschieden am
08.11.2026); stattdessen kennt die Entscheidung jetzt den freien Platz (`inventoryFree`):
Material, Gewand, Trank und Zutaten werden nur gekauft, wenn etwas hineinpasst, und nie mehr,
als hineinpasst. Ohne das wanderte der Fehler nur weiter — nach dem Material scheiterte
`BUY_GARMENT/INVENTORY_FULL` 1389 Mal.

| 1000 Ticks          | Saat 86, 0.9.1 | Saat 86, 0.9.2 | Saat 1, 0.9.1 | Saat 1, 0.9.2 |
| ------------------- | -------------: | -------------: | ------------: | ------------: |
| `…/INVENTORY_FULL`  |           1316 |              0 |           542 |             0 |
| Lebende             |             47 |         **60** |            37 |            37 |
| Geburten            |             12 |             17 |            11 |            11 |
| Tode (davon Hunger) |              1 |          3 (1) |             1 |             0 |
| Stadtkasse am Ende  |             74 |             25 |           760 |            40 |

**Die Kasse bleibt die offene Frage.** Bei Saat 86 gehen 4239 von 4881 eingenommenen Münzen
als Lohn hinaus, fast alles für die Erschließung; aus derselben Kasse kommt das Waisenbrot.
