/**
 * Namen für Neugeborene und Zugezogene.
 *
 * Bewusst im Code und nicht in der Datenbank: Das ist Weltinhalt wie die Gebäudevorlagen,
 * er wächst mit dem Spiel und niemand soll ihn zur Laufzeit ändern. Namensgleichheit ist
 * mittelalterlich der Normalfall, und Charaktere werden über ihre Herkunft unterschieden,
 * nicht über einen eindeutigen Namen.
 *
 * **Verdoppelt mit 0.11.6**, von 19 auf 38 je Geschlecht. Mit 19 hießen in Grünau bei 59
 * Lebenden sechs Leute Odilia und je vier Gisela, Hedwig, Kunigunde, Sigward und
 * Thiedrada — mehr, als ein Dorf glaubhaft trägt, und genug, dass Auswertungen der
 * Chronik zweimal den Falschen erwischten (Odilia im Messlauf, Norbert beim Verfall).
 * Ausgewertet wird trotzdem nach der Kennung, nie nach dem Namen; der größere Vorrat
 * macht das nur seltener nötig.
 *
 * **Keine Schreibvarianten nebeneinander.** Bis 0.11.5 standen Cunigunde neben Kunigunde
 * und Conrad neben Konrad: zwei Lose für denselben Namen, und in der Datenbank zwei
 * Schreibungen für eine Person. Neue Namen sollen sich deshalb auch nicht nur in einer
 * Silbe von einem alten unterscheiden (kein Thietmar neben Dietmar, keine Mathilde neben
 * Mechthild).
 *
 * Erweitern gehört zu Punkt 15 der offenen Punkte (Weltinhalte).
 */
export const NEUGEBORENE = {
	FEMALE: [
		'Adelheid',
		'Agnes',
		'Benedicta',
		'Berchta',
		'Bertrada',
		'Brunhild',
		'Clementia',
		'Dietlinde',
		'Engelburg',
		'Ermgard',
		'Frideswid',
		'Fridarun',
		'Gerberga',
		'Gertrud',
		'Gisela',
		'Hedwig',
		'Hildegard',
		'Hiltrud',
		'Ida',
		'Imma',
		'Irmintrud',
		'Jutta',
		'Kunigunde',
		'Liutgard',
		'Mechthild',
		'Nortrud',
		'Oda',
		'Odilia',
		'Reginlind',
		'Richinza',
		'Sibylla',
		'Swanhild',
		'Tetta',
		'Thiedrada',
		'Uta',
		'Walburga',
		'Wendelgard',
		'Wiborada'
	],
	MALE: [
		'Adalbert',
		'Anselm',
		'Arnold',
		'Baldemar',
		'Bernward',
		'Bruno',
		'Burchard',
		'Dankwart',
		'Dietmar',
		'Eberhard',
		'Eckhart',
		'Egino',
		'Folkmar',
		'Gerwin',
		'Gottschalk',
		'Gunther',
		'Hartmut',
		'Heribert',
		'Hugo',
		'Ingram',
		'Konrad',
		'Lambert',
		'Liudger',
		'Ludolf',
		'Meinhard',
		'Norbert',
		'Notker',
		'Ortwin',
		'Otfried',
		'Poppo',
		'Reimar',
		'Ruprecht',
		'Sigward',
		'Thankmar',
		'Ulrich',
		'Walram',
		'Wigbert',
		'Wolfram'
	]
} as const satisfies Record<'FEMALE' | 'MALE', readonly string[]>;

/**
 * Hausnamen für Zugezogene (5.24).
 *
 * **Nach der Herkunft, nicht nach dem Handwerk.** Die Gründer heißen Müller, Schmied und
 * Weber — sie sind, was sie tun. Wer von auswärts kommt, ist in Grünau zuerst einmal der
 * Fremde von irgendwoher, und genau so entstanden Herkunftsnamen. Nebenbei erkennt man
 * einen Zugezogenen dadurch am Namen, und die Chronik erzählt von selbst, wer wann kam.
 *
 * **Verdreifacht mit 0.11.7**, von 14 auf 42 Orte. Mit 14 gab es in Grünau vier
 * lebende Dynastien „von Nesselberg“, die nichts miteinander zu tun hatten — als wäre halb
 * Nesselberg ausgewandert. Gleiche Herkunft unter Fremden bleibt möglich und ist realistisch,
 * nur nicht mehr so häufig. Neue Orte sollen sich nicht bloß in der Endung von einem alten
 * unterscheiden.
 *
 * Die Orte gibt es in dieser Welt nicht — sie liegen hinter dem Rand der Karte. Sobald es
 * eine zweite Stadt gibt (Punkt 31), sollten hier deren Namen stehen.
 */
export const HERKUNFT = [
	'von Ahlen',
	'von Altenrode',
	'von Bergheim',
	'von Birkenfeld',
	'von Brachfeld',
	'von Brunnhausen',
	'von Buchenau',
	'von Dornbach',
	'von Eichstedt',
	'von Elmstein',
	'von Erlenbruch',
	'von Falkenau',
	'von Fichtenhain',
	'von Gernrode',
	'von Grafenwald',
	'von Hagen',
	'von Hirschberg',
	'von Holzhausen',
	'von Kaltenborn',
	'von Kirchdorf',
	'von Kranichfeld',
	'von Lauterstein',
	'von Lindau',
	'von Moorbach',
	'von Mühlhausen',
	'von Nesselberg',
	'von Ochsenfurt',
	'von Quellingen',
	'von Reichenbach',
	'von Rodach',
	'von Rosenthal',
	'von Schwarzach',
	'von Sonnenwinkel',
	'von Steinfurt',
	'von Talheim',
	'von Tannberg',
	'von Uhlstedt',
	'von Waldeck',
	'von Wehrbach',
	'von Weidenhof',
	'von Wolfsgrund',
	'von Zeil'
] as const;
