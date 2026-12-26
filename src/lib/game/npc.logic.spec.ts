import { describe, expect, it } from 'vitest';
import {
	decideNpcAction,
	desiredReserve,
	eatingThreshold,
	type NpcState,
	idleReason,
	savingsGoal,
	savingsTarget
} from '$lib/game/npc.logic';
import { PERSONALITY_AXES, type Personality } from '$lib/game/personality.logic';
import { SATIETY_MAX, SATIETY_WEAKENED } from '$lib/game/need.logic';

function anlagen(werte: Partial<Personality> = {}): Personality {
	const voll = {} as Personality;
	for (const achse of PERSONALITY_AXES) voll[achse] = 0;
	return { ...voll, ...werte };
}

/** Ein satter, wohnender, verheirateter NPC mit Geld — der tut von sich aus nichts. */
function zufrieden(werte: Partial<NpcState> = {}): NpcState {
	return {
		personality: anlagen(),
		actionPoints: 10,
		money: 1000,
		satiety: SATIETY_MAX,
		food: 5,
		hasHome: true,
		homeAvailable: true,
		isMarried: true,
		isAdult: true,
		workAvailable: true,
		childHungry: false,
		hasJob: false,
		betterJobAvailable: false,
		scarceJobAvailable: false,
		matchAvailable: true,
		foodPrice: 4,
		// Der Zufriedene hat alles: Er trägt ein Gewand und hat einen Trank im Inventar,
		// damit die neuen Stufen aus 4.12 nicht ungewollt zuschlagen.
		wearsGarment: true,
		garmentInStock: 0,
		tonicInStock: 1,
		garmentPrice: 14,
		tonicPrice: 10,
		// Der Zufriedene unternimmt nichts: kein Grundstück, kein Anlass, keine Neigung.
		ownsWorkshop: false,
		hasFreePlot: false,
		hasLease: false,
		leaseAvailable: false,
		surveyAvailable: false,
		inventoryFree: 100,
		ownStockToSell: 0,
		workshopStockToSell: 0,
		emptyPlots: 0,
		plotTaxDueSoon: 0,
		landReserve: Number.POSITIVE_INFINITY,
		materialMissingItem: null,
		workshopMaterialMissingItem: null,
		workshopGapName: null,
		ownConstruction: false,
		upgradeMaterialMissing: false,
		upgradeMaterialPrice: null,
		upgradeMaterialCost: null,
		secondWorkshop: false,
		canCraft: false,
		inputPrice: null,
		craftBeforeHarvest: false,
		plotPrice: null,
		workshopPrice: null,
		workshopMaterialMissing: false,
		workshopMaterialPrice: null,
		leaseFee: 20,
		// Der Zufriedene wohnt im Eigenen, hat Platz und alles instand.
		homeHasRoom: true,
		ownsHome: true,
		homePrice: 100,
		materialMissing: false,
		materialPrice: 20,
		repairNeeded: false,
		repairCost: 40,
		// Sein Haus ist nicht voll und seine Werkstatt gibt es nicht — der Ausbau aus 5.29
		// schlägt bei ihm nicht zu.
		homeUpgradePrice: 150,
		workshopUpgradePrice: null,
		canOfferJob: false,
		// Es läuft keine Wahl — die neue Stufe aus 4.16 schlägt nicht zu.
		canVote: false,
		campaignProgress: 0,
		...werte
	};
}

describe('Was ein NPC tut', () => {
	describe('die Rangfolge', () => {
		it('lässt den Zufriedenen in Ruhe', () => {
			expect(decideNpcAction(zufrieden())).toBe('IDLE');
		});

		it('isst zuerst', () => {
			expect(decideNpcAction(zufrieden({ satiety: 20 }))).toBe('EAT');
		});

		it('kauft, wenn das Inventar leer ist', () => {
			expect(decideNpcAction(zufrieden({ satiety: 20, food: 0 }))).toBe('BUY_FOOD');
		});

		it('arbeitet, wenn auch das Geld fehlt', () => {
			expect(decideNpcAction(zufrieden({ satiety: 20, food: 0, money: 0 }))).toBe('WORK');
		});

		/**
		 * Der Kern der Staffelung: Faulheit ist eine Eigenart, kein Todesurteil. Auch der
		 * Trägste rührt sich, wenn es ums Überleben geht.
		 */
		it('lässt auch den Trägsten für sein Essen arbeiten', () => {
			const traege = zufrieden({
				personality: anlagen({ diligence: -100 }),
				satiety: 20,
				food: 0,
				money: 0
			});

			expect(decideNpcAction(traege)).toBe('WORK');
		});

		it('sucht ein Dach, sobald der Hunger gestillt ist', () => {
			expect(decideNpcAction(zufrieden({ hasHome: false }))).toBe('MOVE_IN');
		});

		it('nimmt eine Stelle, die mehr bringt als die Tagelöhnerei', () => {
			expect(decideNpcAction(zufrieden({ betterJobAvailable: true }))).toBe('TAKE_JOB');
		});

		it('wechselt aber dorthin, wo die Stadt Hände braucht (5.99, Punkt 115)', () => {
			// Die Ausnahme vom Satz darunter: nicht zu mehr Lohn, sondern zu knapper Ware.
			expect(decideNpcAction(zufrieden({ hasJob: true, scarceJobAvailable: true }))).toBe(
				'TAKE_JOB'
			);
		});

		it('nicht, wer einen eigenen Betrieb hat — das ist eine andere Frage', () => {
			expect(
				decideNpcAction(zufrieden({ hasJob: true, scarceJobAvailable: true, ownsWorkshop: true }))
			).not.toBe('TAKE_JOB');
		});

		it('und nicht als Kind', () => {
			expect(decideNpcAction(zufrieden({ scarceJobAvailable: true, isAdult: false }))).not.toBe(
				'TAKE_JOB'
			);
		});

		it('sieht sich nicht um, wer schon eine Stelle hat', () => {
			// Ein NPC, der jede Stunde den Arbeitgeber wechselt, wäre kein Handwerker.
			const angestellt = zufrieden({ hasJob: true, betterJobAvailable: true });

			expect(decideNpcAction(angestellt)).toBe('IDLE');
		});

		it('wirbt, wenn alles andere geregelt ist', () => {
			expect(decideNpcAction(zufrieden({ isMarried: false }))).toBe('COURT');
		});

		it('wirbt nur, wer die Punkte dafür ganz hat', () => {
			// **Werben kostet zwei Punkte**, geprüft wurde auf mehr als null. Wer genau einen
			// übrig hatte, wählte also das Werben und scheiterte daran — im ersten Messlauf
			// mit Fehlschlagzählung 19 von 36 Versuchen. In der Statistik stand `COURT`, als
			// wäre geworben worden; gesehen hat es deshalb nie jemand.
			// Ohne Trank im Inventar, sonst greift bei so wenig Punkten die Erholung aus
			// der Sicherheitsstufe — richtig so, aber hier nicht die Frage.
			const knapp = zufrieden({ isMarried: false, actionPoints: 1, tonicInStock: 0 });
			const gerade = zufrieden({ isMarried: false, actionPoints: 2, tonicInStock: 0 });

			expect(decideNpcAction(knapp)).not.toBe('COURT');
			expect(decideNpcAction(gerade)).toBe('COURT');
		});

		it('wirbt nicht als Kind', () => {
			expect(decideNpcAction(zufrieden({ isMarried: false, isAdult: false }))).toBe('IDLE');
		});

		it('tut nichts ohne Kraft', () => {
			const erschoepft = zufrieden({
				isMarried: false,
				money: 0,
				actionPoints: 0,
				tonicInStock: 0
			});

			expect(decideNpcAction(erschoepft)).toBe('IDLE');
		});

		it('trinkt, wenn die Kraft fehlt und Arbeit wartet', () => {
			const erschoepft = zufrieden({ actionPoints: 0, tonicInStock: 1, workAvailable: true });

			expect(decideNpcAction(erschoepft)).toBe('DRINK_TONIC');
		});

		it('richtet nur her, wer die Punkte dafür ganz hat', () => {
			// **Herrichten kostet vier Punkte**, geprüft wurde auf mehr als null — derselbe
			// Fehler wie beim Werben, nur folgenschwerer: Ein NPC arbeitet bei jedem einzelnen
			// Punkt, solange er unter seinem Sparziel liegt, und kommt deshalb kaum je über
			// einen hinaus. In der Statistik stand `RENOVATE`, in der Welt verfiel das Haus.
			const knapp = zufrieden({ repairNeeded: true, actionPoints: 3, tonicInStock: 0 });
			const gerade = zufrieden({ repairNeeded: true, actionPoints: 4, tonicInStock: 0 });

			expect(decideNpcAction(knapp)).not.toBe('RENOVATE');
			expect(decideNpcAction(gerade)).toBe('RENOVATE');
		});

		it('besorgt Material auch ohne Kraft für die Reparatur', () => {
			// Kaufen kostet Geld, keine Punkte. Wer erst Kraft haben müsste, um Holz zu
			// bestellen, stünde mit vollen Punkten vor einem leeren Bauplatz.
			const ohneKraft = zufrieden({
				repairNeeded: true,
				materialMissing: true,
				actionPoints: 1,
				tonicInStock: 0
			});

			expect(decideNpcAction(ohneKraft)).toBe('BUY_MATERIAL');
		});

		it('trinkt nicht im Müßiggang', () => {
			// Der Trank füllt nur auf, was fehlt — ohne Arbeit wäre er verschenkt, und die
			// Punkte wachsen ohnehin von selbst nach.
			const müßig = zufrieden({
				actionPoints: 0,
				tonicInStock: 1,
				workAvailable: false,
				hasJob: false
			});

			expect(decideNpcAction(müßig)).toBe('IDLE');
		});
	});

	describe('was die Persönlichkeit ändert', () => {
		it('lässt den Fleißigen früher ans Essen denken', () => {
			const fleissig: number = eatingThreshold(anlagen({ diligence: 100 }));
			const traege: number = eatingThreshold(anlagen({ diligence: -100 }));

			expect(fleissig).toBeGreaterThan(traege);
			// Auch der Trägste rührt sich, bevor die Not weh tut.
			expect(traege).toBeGreaterThanOrEqual(SATIETY_WEAKENED);
		});

		it('lässt den Gierigen länger arbeiten', () => {
			// Fünfzig Münzen: dem Genügsamen reicht das längst, dem Gierigen nicht.
			const gierig = zufrieden({ personality: anlagen({ greed: 100 }), money: 50 });
			const genuegsam = zufrieden({ personality: anlagen({ greed: -100 }), money: 50 });

			expect(decideNpcAction(gierig)).toBe('WORK');
			expect(decideNpcAction(genuegsam)).toBe('IDLE');
		});

		it('rechnet die Rücklage in Mahlzeiten, nicht in Münzen', () => {
			// Sonst hinge die Zahl an den Preisen und ginge beim ersten Balancing daneben.
			const anlage = anlagen({ greed: 0 });

			expect(desiredReserve(anlage, 8)).toBe(desiredReserve(anlage, 4) * 2);
		});

		it('lässt selbst den Eigenbrötler irgendwann werben', () => {
			// Sonst stürbe seine Linie an seinem Wesen — und Zurückhaltung wäre keine
			// Eigenart mehr, sondern das Ende des Hauses.
			const zurueckhaltend = zufrieden({
				personality: anlagen({ sociability: -70 }),
				isMarried: false
			});

			expect(decideNpcAction(zurueckhaltend)).toBe('COURT');
		});
	});

	/**
	 * Der Sparwille (Punkt 55).
	 *
	 * Gemessen an der Seed-Welt: Nach zwei Spieljahren standen die acht Einwohner in 508
	 * von 800 Runden untätig herum — mit vollem Aktionsvorrat und zwanzig bis fünfzig
	 * Münzen in der Tasche. Sie hatten ihre Rücklage erreicht und keinen Grund mehr, zu
	 * arbeiten. Für ein Grundstück braucht es aber Rücklage **plus** Kaufpreis.
	 */
	describe('worauf einer spart', () => {
		/** Ein Unternehmungslustiger ohne Besitz — genau die Lage aus der Messung. */
		function gruender(werte: Partial<NpcState> = {}): NpcState {
			return zufrieden({
				personality: anlagen({ ambition: 40, diligence: 40 }),
				isMarried: false,
				ownsHome: false,
				money: 50,
				plotPrice: 40,
				workshopPrice: 180,
				...werte
			});
		}

		it('arbeitet über die Rücklage hinaus, wenn er etwas vorhat', () => {
			// Rücklage bei Gier 0 und Brot zu 4: neun Mahlzeiten, also 36 Münzen. Mit 50 in
			// der Tasche war er vorher fertig — jetzt fehlen ihm noch die 40 fürs Grundstück.
			expect(decideNpcAction(gruender())).toBe('WORK');
		});

		it('kauft, sobald das Ziel erreicht ist', () => {
			// **Verheiratet, denn ein Lediger wirbt.** Zugehörigkeit steht in der Hierarchie
			// vor der Entfaltung, und wer noch keinen Partner hat, kommt Tick für Tick nicht
			// weiter als bis dorthin. Das ist so gewollt — es heißt aber auch, dass ein
			// Lediger nie etwas aufbaut, solange er wirbt (siehe offene Punkte).
			const bereit = gruender({ money: 36 + 40, isMarried: true, ownsHome: true });

			expect(decideNpcAction(bereit)).toBe('BUY_PLOT');
		});

		/**
		 * **Kein Boden für eine Werkstatt, die er nicht bauen kann** (Punkt 87).
		 *
		 * Gespart und gekauft wurde das Grundstück, ohne zu fragen, ob danach etwas darauf
		 * steht. Ein Unternehmungslustiger erwarb Bauland, das er nie bebaute, und band die
		 * Parzelle für immer — und die Diagnose nannte das „Sparen", den gesunden Fall.
		 */
		describe('wenn die Werkstatt unerreichbar ist', () => {
			// Das Material fehlt, und niemand bietet es an.
			const ohneMaterial = {
				money: 36 + 40,
				isMarried: true,
				ownsHome: true,
				workshopMaterialMissing: true,
				workshopMaterialPrice: null
			};
			// Es fehlt gar keine Werkstatt mehr — alle Handwerke stehen (Punkt 89).
			const nichtsZuBauen = {
				money: 36 + 40,
				isMarried: true,
				ownsHome: true,
				workshopPrice: null
			};

			it('spart nicht auf den Boden dafür', () => {
				expect(savingsTarget(gruender(ohneMaterial))).toBeNull();
				expect(savingsTarget(gruender(nichtsZuBauen))).toBeNull();
			});

			it('kauft ihn auch nicht', () => {
				expect(decideNpcAction(gruender(ohneMaterial))).not.toBe('BUY_PLOT');
				expect(decideNpcAction(gruender(nichtsZuBauen))).not.toBe('BUY_PLOT');
			});

			it('nennt das Ziel unerreichbar statt Sparen', () => {
				expect(idleReason(gruender({ ...ohneMaterial, workAvailable: true }))).toBe(
					'GOAL_UNREACHABLE'
				);
			});

			it('und hat nichts vor, wenn es nichts zu bauen gibt', () => {
				expect(idleReason(gruender(nichtsZuBauen))).toBe('CONTENT');
			});

			it('kauft keinen Boden auf Vorrat, auch nicht, wer ihn halten könnte (0.15.0)', () => {
				// Bis 0.15.0 kaufte er hier: In Grünau lagen so 21 Plätze leer, deren Besitzer
				// nichts darauf vorhatten.
				const wohlhabend = gruender({ ...ohneMaterial, money: 36 + 40 + 40, landReserve: 40 });
				expect(decideNpcAction(wohlhabend)).not.toBe('BUY_PLOT');
				expect(savingsTarget(wohlhabend)).toBeNull();
			});

			it('kauft aber, sobald das Material am Markt ist', () => {
				const erreichbar = gruender({ ...ohneMaterial, workshopMaterialPrice: 5 });
				expect(savingsTarget(erreichbar)).toBe(40);
				expect(decideNpcAction(erreichbar)).toBe('BUY_PLOT');
			});
		});

		it('spart auf den nächsten Schritt, nicht auf das ganze Vorhaben', () => {
			// Das Grundstück ist das Ziel, solange keines da ist. **Steht es, gibt es nichts
			// mehr zu sparen** (5.76): Der Bau selbst kostet keine Münze mehr, sondern
			// Material und Arbeit — und das Material steht in diesem Zustand als vorhanden.
			expect(savingsTarget(gruender())).toBe(40);
			expect(savingsTarget(gruender({ hasFreePlot: true }))).toBeNull();
		});

		it('lässt den Genügsamen in Ruhe', () => {
			// Wer nichts vorhat, arbeitet wie bisher nur bis zur Rücklage. Sonst spart die
			// halbe Stadt auf eine Werkstatt, und niemand bliebe, der darin arbeitet.
			const ohne = gruender({ personality: anlagen({ ambition: -50, diligence: -50 }) });

			expect(savingsTarget(ohne)).toBeNull();
			expect(decideNpcAction(ohne)).toBe('COURT');
		});

		it('stellt das Dach der Familie vor das eigene Unternehmen', () => {
			// **Seit 5.76 zeigt sich der Vorrang an der Handlung statt am Sparziel.** Beide
			// Bauten kosten kein Bargeld mehr; wer Grundstück und Material hat, baut — und
			// er baut das Wohnhaus, nicht die Werkstatt.
			const verheiratet = gruender({ isMarried: true, hasFreePlot: true });

			expect(savingsTarget(verheiratet)).toBeNull();
			expect(decideNpcAction(verheiratet)).toBe('BUILD_HOME');
		});

		it('gibt das Dach nicht auf, sondern baut die Werkstatt, die es möglich macht', () => {
			// **Der Befund vom 16.08.2026** (Punkt 63): Alle acht Gründer waren verheiratet
			// und ohne Haus, für die Kate fehlten Bretter, und Bretter bot niemand an. Damit
			// war `materialPrice` null, das Vorhaben unbezifferbar — und wer nichts vorhat,
			// arbeitet nur bis zur Rücklage. Neunzig von hundert Runden Müßiggang bei vollem
			// Aktionsvorrat.
			//
			// Ein Ziel, das man nicht kaufen kann, ist kein Ziel. Also fällt er durch auf
			// das, was er selbst in der Hand hat — und die billigste fehlende Werkstatt ist
			// ausgerechnet die, die Bretter macht.
			const ohneBretter = gruender({
				isMarried: true,
				hasFreePlot: true,
				materialMissing: true,
				materialPrice: null
			});

			// Bis 5.76 stand hier die 180 des Werkstattpreises; seither kostet auch die
			// Werkstatt kein Bargeld, und das Ziel ist ihr **Material**. Der Befund
			// dahinter ist derselbe geblieben: Er gibt das Dach nicht auf, sondern wendet
			// sich dem zu, was er selbst in der Hand hat.
			// Bis 5.76 stand hier die 180 des Werkstattpreises; seither kostet auch die
			// Werkstatt kein Bargeld, sondern Material — und das hat er. Also spart er auf
			// nichts mehr, sondern **baut sie**, und das ist genau die Antwort, die der Name
			// dieses Tests seit jeher gibt.
			expect(savingsTarget(ohneBretter)).toBeNull();
			expect(decideNpcAction(ohneBretter)).toBe('BUILD');
		});

		it('spart weiter aufs Material, solange es welches zu kaufen gibt', () => {
			// Die Gegenprobe: Wo ein Preis steht, bleibt das Haus das Ziel.
			const mitAngebot = gruender({
				isMarried: true,
				hasFreePlot: true,
				materialMissing: true,
				materialPrice: 12
			});

			expect(savingsTarget(mitAngebot)).toBe(12);
		});

		it('spart auf die Pacht, wenn der Betrieb ohne Rohstoff dasteht', () => {
			// Ohne das war der erste Betrieb der Welt eine Sackgasse: Die Zimmerei stand
			// nach neunhundert Ticks noch ohne Holz da, weil ihre Besitzerin über die
			// Rücklage hinaus keinen Grund mehr zu arbeiten hatte — ihr Ziel war ja erreicht.
			const mitWerkstatt = gruender({
				isMarried: true,
				ownsHome: true,
				ownsWorkshop: true,
				hasLease: false,
				leaseAvailable: true,
				leaseFee: 20
			});

			expect(savingsTarget(mitWerkstatt)).toBe(20);
		});

		it('spart nicht auf eine Pacht, die es nicht gibt', () => {
			const alleVergeben = gruender({
				isMarried: true,
				ownsHome: true,
				ownsWorkshop: true,
				hasLease: false,
				leaseAvailable: false
			});

			expect(savingsTarget(alleVergeben)).toBeNull();
		});

		it('kauft die Zutat, die auf keinem Feld wächst', () => {
			// **Ohne das endet jede Kette nach der ersten Stufe** (5.17): Wer Getreide erntet,
			// kann mahlen — wer Mehl braucht, muss es kaufen, und dafür gab es keine
			// Handlung. Ein Bäcker stand sein Leben lang vor einem leeren Backhaus.
			const baecker = gruender({
				isMarried: true,
				ownsHome: true,
				ownsWorkshop: true,
				canCraft: false,
				inputPrice: 6
			});

			expect(decideNpcAction(baecker)).toBe('BUY_INPUT');
			expect(savingsTarget(baecker)).toBe(6);
		});

		/**
		 * **Was gespart wird, muss auch gekauft werden können** (5.62).
		 *
		 * Der Befund vom 23.08.2026, gefunden in der laufenden Welt: Zwei Einwohnerinnen
		 * kauften im Winter 97 ein Grundstück und hatten im Herbst 100 noch immer nicht
		 * darauf gebaut. Die Ursache stand in `eigenesDach`: Vor **jedem** der drei
		 * Schritte lag eine Schwelle in Höhe des ganzen Hauspreises — auch vor dem
		 * Grundstück für vierzig.
		 *
		 * Zusammen mit dem Sparwillen ergab das eine geschlossene Schleife: Er spart auf
		 * vierzig, erreicht sie, hört auf zu arbeiten (das Ziel ist ja erreicht) und darf
		 * mit den vierzig nichts anfangen. `idleReason` meldete dabei `STILL_SAVING` — es
		 * sah von außen aus wie Fleiß.
		 */
		describe('die Schwelle je Schritt', () => {
			/** Verheiratet, in der Unterkunft, Bretter sind zu haben — es fehlt der Boden. */
			function bauwillig(werte: Partial<NpcState> = {}): NpcState {
				return zufrieden({
					isMarried: true,
					ownsHome: false,
					hasFreePlot: false,
					homePrice: 100,
					plotPrice: 40,
					materialMissing: false,
					money: 0,
					...werte
				});
			}

			it('kauft das Grundstück, sobald es bezahlt ist — nicht erst das ganze Haus', () => {
				// Rücklage 36 (neun Mahlzeiten zu 4) plus die vierzig, auf die er spart.
				const amZiel = bauwillig({ money: 36 + 40 });

				expect(savingsTarget(amZiel)).toBe(40);
				expect(decideNpcAction(amZiel)).toBe('BUY_PLOT');
			});

			it('baut, sobald Boden und Material da sind — nicht erst, wenn das Haus bezahlt wäre', () => {
				// **Bis 5.76 hieß dieser Test „baut erst, wenn das Haus bezahlt ist".** Er
				// prüfte, dass ein Bauwilliger mit vierzig übrigen Münzen weiterarbeitet,
				// weil die Kate hundert kostet. Diesen Preis gibt es nicht mehr (Punkt 102):
				// Ein Haus kostet Material und Arbeit, und wer beides hat, fängt an.
				const mitBoden = bauwillig({ hasFreePlot: true, money: 36 + 40 });

				expect(savingsTarget(mitBoden)).toBeNull();
				// Sechsundsiebzig in der Tasche, das Haus kostete einmal hundert: Er baut.
				expect(decideNpcAction(mitBoden)).toBe('BUILD_HOME');
				// **Die Rücklage bleibt trotzdem**, und das ist kein Widerspruch: Wer nichts
				// zu essen hat, geht erst arbeiten. Der Bau verlangt kein Geld — das Leben
				// daneben schon.
				expect(decideNpcAction(bauwillig({ hasFreePlot: true, money: 0 }))).toBe('WORK');
			});

			it('kauft das Brett, ohne den Hauspreis in der Tasche zu haben', () => {
				const ohneBretter = bauwillig({
					hasFreePlot: true,
					materialMissing: true,
					materialPrice: 12,
					money: 36 + 12
				});

				expect(savingsTarget(ohneBretter)).toBe(12);
				expect(decideNpcAction(ohneBretter)).toBe('BUY_MATERIAL');
			});
		});

		/**
		 * **Eine Sperre ohne Schlüssel** (5.62): `workshopMaterialMissing` hielt `BUILD`
		 * auf, und keine Handlung räumte sie je aus — `BUY_MATERIAL` kauft Hausmaterial.
		 * Gespart wurde obendrein mit `materialPrice`, dem Preis der Bretter für die Kate,
		 * während es an Quadern für die Mühle fehlte.
		 *
		 * Dass überhaupt je eine Werkstatt entstand, lag an einer Ausnahme: Zimmerei,
		 * Steinmetz und Schmiede stellen ihr Baumaterial selbst her und verlangen keines.
		 */
		describe('das Material für die Werkstatt', () => {
			function bauherr(werte: Partial<NpcState> = {}): NpcState {
				return gruender({
					isMarried: true,
					ownsHome: true,
					hasFreePlot: true,
					workshopPrice: 180,
					workshopMaterialMissing: true,
					workshopMaterialPrice: 15,
					// Die Bretter fürs Wohnhaus sind eine andere Ware und ein anderer Preis.
					materialPrice: 6,
					...werte
				});
			}

			it('spart auf das Werkstattmaterial, nicht auf das Hausmaterial', () => {
				expect(savingsTarget(bauherr())).toBe(15);
			});

			it('kauft es', () => {
				expect(decideNpcAction(bauherr({ money: 36 + 15 }))).toBe('BUY_WORKSHOP_MATERIAL');
			});

			it('baut, sobald es dasteht', () => {
				const versorgt = bauherr({ workshopMaterialMissing: false, money: 36 + 180 });

				expect(decideNpcAction(versorgt)).toBe('BUILD');
			});

			it('spart auf nichts, was niemand anbietet', () => {
				// Dieselbe Regel wie beim Hausmaterial (Punkt 63): Ein Ziel, das man nicht
				// kaufen kann, ist kein Ziel.
				expect(savingsTarget(bauherr({ workshopMaterialPrice: null }))).toBeNull();
			});
		});

		it('zieht die gekaufte Zutat der Pacht vor', () => {
			// Wo es sie zu kaufen gibt, ist sie der kürzere Weg — und für die zweite Stufe
			// einer Kette der einzige.
			const beides = gruender({
				isMarried: true,
				ownsHome: true,
				ownsWorkshop: true,
				canCraft: false,
				inputPrice: 6,
				leaseAvailable: true,
				leaseFee: 20
			});

			expect(savingsTarget(beides)).toBe(6);
		});

		it('pachtet, wo die Zutat nicht zu kaufen ist', () => {
			const nurBoden = gruender({
				isMarried: true,
				ownsHome: true,
				ownsWorkshop: true,
				canCraft: false,
				inputPrice: null,
				leaseAvailable: true,
				leaseFee: 20
			});

			expect(savingsTarget(nurBoden)).toBe(20);
		});

		it('kauft kein Grundstück, wenn keines mehr zu haben ist', () => {
			// `plotPrice` ist null, sobald die Stadt kein freies Bauland mehr hat. Ohne
			// diese Rückmeldung versuchte derselbe NPC es in jedem Tick aufs Neue — im
			// Messlauf 466 Fehlversuche in sechshundert Ticks.
			const ausverkauft = gruender({ isMarried: true, ownsHome: true, plotPrice: null });

			expect(decideNpcAction(ausverkauft)).not.toBe('BUY_PLOT');
			expect(savingsTarget(ausverkauft)).toBeNull();
		});
	});

	/**
	 * Warum einer nichts tut (5.21).
	 *
	 * `IDLE` war die häufigste Handlung der Welt — 11357 von 16000 Runden in einem Messlauf
	 * — und sagte nichts. Der schwerste Befund dieser Phase kam deshalb aus dem Lesen des
	 * Codes und nicht aus dem Messen.
	 */
	describe('wer eigene Arbeit liegen hat', () => {
		/** Einer, der unter seinem Sparziel liegt und dem Tagelohn offensteht. */
		function sparsam(werte: Partial<NpcState> = {}): NpcState {
			return zufrieden({
				personality: anlagen({ ambition: 40, diligence: 40 }),
				isMarried: false,
				ownsHome: false,
				money: 50,
				plotPrice: 40,
				workshopPrice: 180,
				workAvailable: true,
				// Ohne das wirbt er: Zugehörigkeit steht vor der Entfaltung, und die Frage
				// hier ist eine andere.
				matchAvailable: false,
				...werte
			});
		}

		it('verdingt sich, solange er nichts Eigenes hat', () => {
			// Der Fall, für den das Sparziel erfunden wurde (Punkt 55): Wer nichts besitzt,
			// kommt an ein Grundstück nur über Lohn.
			expect(decideNpcAction(sparsam())).toBe('WORK');
		});

		it('geht nicht zum Tagelohn, wenn die Werkstatt voller Zutaten steht', () => {
			// **Der Messbefund aus 5.30.** Tagelohn steht in der Sicherheitsstufe, eine
			// ganze Stufe über der Entfaltung — und griff deshalb bei jedem, der ein
			// Sparziel hatte. Zwei Läufe: HARVEST um dreiundneunzig Prozent eingebrochen,
			// während Hof und Zimmerei stillstanden.
			const meisterin = sparsam({ ownsWorkshop: true, canCraft: true });

			expect(decideNpcAction(meisterin)).toBe('CRAFT');
		});

		it('erntet lieber, als sich zu verdingen', () => {
			expect(decideNpcAction(sparsam({ ownsWorkshop: true, hasLease: true }))).toBe('HARVEST');
		});

		it('kauft erst die Zutat, wenn der Stadt seine Ware fehlt — sonst erntet er', () => {
			const paechter = sparsam({
				ownsWorkshop: true,
				hasLease: true,
				inputPrice: 2,
				money: 500,
				craftBeforeHarvest: true
			});
			expect(decideNpcAction(paechter)).toBe('BUY_INPUT');
			expect(decideNpcAction({ ...paechter, craftBeforeHarvest: false })).toBe('HARVEST');
			// Ohne Geld für die Zutat bleibt die Ernte.
			expect(decideNpcAction({ ...paechter, money: 1 })).not.toBe('BUY_INPUT');
		});

		it('verkauft lieber, als sich zu verdingen', () => {
			expect(decideNpcAction(sparsam({ ownsWorkshop: true, ownStockToSell: 5 }))).toBe('SELL');
		});

		it('kehrt zum Tagelohn zurück, wenn die Zutaten ausgehen', () => {
			// Geprüft wird auf **jetzt** verfügbare Arbeit, nicht auf Besitz — sonst stünde
			// der Werkstattbesitzer ohne Rohstoff untätig da, statt sich das Geld für
			// Nachschub zu verdienen.
			const leer = sparsam({ ownsWorkshop: true, canCraft: false, inputPrice: 8, money: 38 });

			expect(decideNpcAction(leer)).toBe('WORK');
		});

		it('nimmt dem Kind den Tagelohn nicht', () => {
			// Die Entfaltung greift erst mit der Volljährigkeit. Ohne diese Prüfung stünde
			// ein Kind mit Pacht untätig da.
			const kind = sparsam({ isAdult: false, hasLease: true, money: 10 });

			expect(decideNpcAction(kind)).toBe('WORK');
		});

		it('nimmt dem Pächter ohne Werkstatt den Tagelohn nicht', () => {
			// **Der Holzberg** (5.67): Die Pacht galt für sich allein als Arbeit, die Geld
			// bringt. Sie bringt aber Holz, und Holz wird erst zu Geld, wenn es einer
			// versägt oder verkauft. Wem die Werkstatt zur Ruine fiel und wer das Standgeld
			// nicht hat, dem blieb beides — und der Tagelohn war ihm verwehrt, **weil** er
			// eine Pacht hatte. Im Messlauf: null Münzen, 3082 Stämme, 199 von 200 Runden
			// Ernte auf einen Haufen ohne Ausgang.
			const ohneWerkstatt = sparsam({
				hasLease: true,
				ownsWorkshop: false,
				canCraft: false,
				ownStockToSell: 0,
				workshopStockToSell: 0,
				emptyPlots: 0,
				plotTaxDueSoon: 0,
				landReserve: Number.POSITIVE_INFINITY,
				materialMissingItem: null,
				workshopMaterialMissingItem: null,
				workshopGapName: null,
				money: 10
			});

			expect(decideNpcAction(ohneWerkstatt)).toBe('WORK');
		});

		it('lässt den Pächter mit Werkstatt bei seiner eigenen Arbeit', () => {
			// Die Gegenprobe zu 5.30, die dieselbe Zeile schützt: Wer ernten und verarbeiten
			// kann, verdingt sich nicht für Tagelohn — sonst ließe die Bäuerin Hof und
			// Zimmerei liegen und richtete fremde Häuser her.
			const mitWerkstatt = sparsam({
				hasLease: true,
				ownsWorkshop: true,
				canCraft: false,
				ownStockToSell: 0,
				workshopStockToSell: 0,
				emptyPlots: 0,
				plotTaxDueSoon: 0,
				landReserve: Number.POSITIVE_INFINITY,
				materialMissingItem: null,
				workshopMaterialMissingItem: null,
				workshopGapName: null,
				money: 10
			});

			expect(decideNpcAction(mitWerkstatt)).toBe('HARVEST');
		});
	});

	describe('erhalten, was steht (0.12.0)', () => {
		// Norbert in Grünau, November 2026: Haus bei Zustand 1, sechsunddreißig Münzen, die
		// Rücklage genau sechsunddreißig, achtundvierzig Punkte unbenutzt. Das Brett kostete
		// sechs, und er hätte es erst über der Rücklage gekauft — auf die er nie kam.
		const baufaellig = (mehr: Partial<NpcState> = {}): NpcState =>
			zufrieden({
				repairNeeded: true,
				materialMissing: true,
				materialPrice: 6,
				money: 36,
				tonicInStock: 0,
				// Wie im Spiel (`npcService`): Herrichten kostet seit 5.78 Kraft und
				// Bretter, keine Münze. Das Gerüst oben trägt noch die vierzig von davor.
				repairCost: 0,
				...mehr
			});

		it('spart auf das Brett, statt an der Rücklage stehen zu bleiben', () => {
			expect(savingsTarget(baufaellig())).toBe(6);
			expect(decideNpcAction(baufaellig())).toBe('WORK');
		});

		it('kauft es, sobald es über die Rücklage hinaus reicht', () => {
			// Dieselbe Zahl wie das Sparziel: Sonst spart er auf etwas, das er nicht kauft.
			expect(decideNpcAction(baufaellig({ money: 42 }))).toBe('BUY_MATERIAL');
		});

		it('richtet her, wenn das Brett da ist — ohne weiteres Sparziel', () => {
			const mitBrett = baufaellig({ materialMissing: false });

			expect(savingsTarget(mitBrett)).toBeNull();
			expect(decideNpcAction(mitBrett)).toBe('RENOVATE');
		});

		it('spart nicht, wenn das Material nirgends zu haben ist', () => {
			// Ein Ziel ohne Preis ist keins — dieselbe Regel wie beim Baumaterial (Punkt 63).
			expect(savingsTarget(baufaellig({ materialPrice: null }))).toBeNull();
		});

		it('geht dem Anbau vor', () => {
			const engUndBaufaellig = baufaellig({
				homeHasRoom: false,
				homeUpgradePrice: 150,
				upgradeMaterialMissing: true,
				upgradeMaterialPrice: 24
			});

			expect(savingsGoal(engUndBaufaellig)?.art).toBe('Material für die Reparatur');
		});
	});

	describe('ausbauen, was steht', () => {
		it('baut das Haus an, wenn kein Bett mehr frei ist', () => {
			// Derselbe Beweggrund, der es hat bauen lassen: ohne Platz keine Kinder.
			const eng = zufrieden({ homeHasRoom: false, homeUpgradePrice: 150 });

			expect(decideNpcAction(eng)).toBe('UPGRADE_HOME');
		});

		it('lässt ein Haus in Ruhe, in dem noch Platz ist', () => {
			// Sonst baute jeder Verheiratete bis zum Großhaus aus, bloß weil er es kann.
			expect(decideNpcAction(zufrieden({ homeHasRoom: true }))).toBe('IDLE');
		});

		it('baut nicht aus, wenn die Höchststufe steht', () => {
			expect(decideNpcAction(zufrieden({ homeHasRoom: false, homeUpgradePrice: null }))).toBe(
				'IDLE'
			);
		});

		it('spart auf das Material des Anbaus, statt bei der Rücklage aufzuhören', () => {
			// Ohne das käme es zur Handlung nie: Wer sein Haus hat, hat sein Ziel erreicht
			// — dieselbe Falle, an der vor Punkt 55 die ganze Stadt hing. **Seit 5.80 ist
			// das Ziel das Material**, denn einen Ausbaupreis gibt es nicht mehr.
			const eng = zufrieden({
				homeHasRoom: false,
				homeUpgradePrice: 150,
				upgradeMaterialMissing: true,
				upgradeMaterialPrice: 24,
				money: 50
			});

			expect(savingsTarget(eng)).toBe(24);
			// Fünfzig in der Tasche, Rücklage sechsunddreißig: Für die Bretter reicht es
			// noch nicht, also arbeitet er darauf hin.
			expect(decideNpcAction(eng)).toBe('WORK');
			expect(decideNpcAction({ ...eng, money: 100 })).toBe('BUY_UPGRADE_MATERIAL');
		});

		it('baut an, sobald das Material im Lager liegt', () => {
			// **Kraft kostet seit 5.80 nicht mehr der Entschluss, sondern die Baustelle**:
			// Der Ausbau macht das Haus zum Rohbau, und der will zwanzig Schichten. Hier
			// steht deshalb keine Aktionspunkt-Schwelle mehr.
			const bereit = zufrieden({
				homeHasRoom: false,
				homeUpgradePrice: 150,
				actionPoints: 1,
				workAvailable: false,
				hasJob: false,
				tonicInStock: 0
			});

			expect(decideNpcAction(bereit)).toBe('UPGRADE_HOME');
		});

		/** Ein Unternehmer mit laufender Werkstatt und Geld darüber. */
		function meister(werte: Partial<NpcState> = {}): NpcState {
			return zufrieden({
				personality: anlagen({ ambition: 40, diligence: 40 }),
				ownsWorkshop: true,
				canCraft: true,
				workshopUpgradePrice: 340,
				...werte
			});
		}

		it('baut kein Haus, solange erst etwas zu reparieren ist (0.15.0)', () => {
			// Das Material, das „nicht fehlt", ist dann das Brett für die Reparatur — nicht die
			// vier Bretter fürs Haus.
			const baecker = zufrieden({
				isMarried: true,
				ownsHome: false,
				homePrice: 100,
				hasFreePlot: true,
				materialMissing: false,
				repairNeeded: true,
				// Die Reparatur kann er sich heute nicht leisten — sie fällt also durch.
				repairCost: 1_000_000
			});
			expect(decideNpcAction(baecker)).not.toBe('BUILD_HOME');
			expect(decideNpcAction({ ...baecker, repairNeeded: false })).toBe('BUILD_HOME');
		});

		describe('und gründet einen zweiten Betrieb (0.15.0)', () => {
			// Schon ausgebaut, sonst ginge der Ausbau vor.
			const gruender = (werte: Partial<NpcState> = {}): NpcState =>
				meister({
					workshopUpgradePrice: null,
					secondWorkshop: true,
					workshopPrice: 210,
					plotPrice: 40,
					...werte
				});

			it('kauft erst den Boden, dann das Material, dann baut er', () => {
				expect(decideNpcAction(gruender())).toBe('BUY_PLOT');
				expect(
					decideNpcAction(
						gruender({
							hasFreePlot: true,
							workshopMaterialMissing: true,
							workshopMaterialPrice: 6
						})
					)
				).toBe('BUY_WORKSHOP_MATERIAL');
				expect(decideNpcAction(gruender({ hasFreePlot: true }))).toBe('BUILD');
			});

			it('arbeitet weiter, wenn kein zweiter Betrieb in Frage kommt', () => {
				expect(decideNpcAction(gruender({ secondWorkshop: false }))).toBe('CRAFT');
			});

			it('und nur, wer unternehmend ist', () => {
				const gemuetlich = gruender({ personality: anlagen({ ambition: -50, diligence: -50 }) });
				expect(decideNpcAction(gemuetlich)).toBe('CRAFT');
			});
		});

		it('vergrößert die Werkstatt, ehe es in ihr weitergeht', () => {
			// Die Stelle vor `CRAFT` ist die einzige, die ein laufender Betrieb je
			// erreicht: Wer Zutaten hat, kehrt dort um.
			expect(decideNpcAction(meister())).toBe('UPGRADE_WORKSHOP');
		});

		it('lässt den Ausbau, wenn nichts zu verarbeiten da ist', () => {
			// Dem fehlt Rohstoff, nicht Platz — eine größere leere Werkstatt hilft nicht.
			expect(decideNpcAction(meister({ canCraft: false }))).not.toBe('UPGRADE_WORKSHOP');
		});

		it('baut nur aus, wen sein Wesen dazu drängt', () => {
			// Dieselbe Schwelle wie beim Bauen: Sonst stünde nach zwei Generationen in
			// jeder Gasse eine Großwerkstatt.
			const gemuetlich = meister({ personality: anlagen({ ambition: -50, diligence: -50 }) });

			expect(decideNpcAction(gemuetlich)).toBe('CRAFT');
		});

		it('legt die Werkstatt still, sobald der Baustoff da ist', () => {
			// **Die Kehrseite von 5.80, und sie soll sichtbar sein:** Ein Ausbau macht die
			// Werkstatt zur Baustelle, und die steht, bis zwanzig Schichten getan sind. Wer
			// das Material hat, tut es trotzdem — die Entscheidung liegt beim Wesen, nicht
			// beim Vorrat.
			expect(decideNpcAction(meister())).toBe('UPGRADE_WORKSHOP');
		});

		it('arbeitet auf das Material der größeren Werkstatt hin', () => {
			// Wie beim Wohnhaus: Seit 5.80 ist das Sparziel der Baustoff, nicht der Preis.
			expect(
				savingsTarget(
					meister({ money: 50, upgradeMaterialMissing: true, upgradeMaterialPrice: 30 })
				)
			).toBe(30);
		});

		it('kauft kein Stück, solange er den ganzen Ausbau nicht bezahlen kann (0.14.2)', () => {
			// Sigward aus Grünau: Bretter zu sechs gingen immer, Quader und Eisen nie — und so lagen
			// sechzehn Bretter auf unabsehbare Zeit in seiner Kammer.
			const teuer = { money: 120, upgradeMaterialMissing: true, upgradeMaterialPrice: 6 };
			expect(decideNpcAction(meister({ ...teuer, upgradeMaterialCost: 200 }))).not.toBe(
				'BUY_UPGRADE_MATERIAL'
			);
			expect(decideNpcAction(meister({ ...teuer, upgradeMaterialCost: 60 }))).toBe(
				'BUY_UPGRADE_MATERIAL'
			);
			// Und gespart wird auf den ganzen Rest.
			expect(savingsTarget(meister({ ...teuer, upgradeMaterialCost: 200 }))).toBe(200);
		});

		it('geht dafür aber nicht zum Tagelohn', () => {
			// **Der Messbefund aus 5.30.** Ohne `hatEigeneArbeit` wählte genau dieser
			// Mensch `WORK` — er lag unter seinem Sparziel, und Tagelohn steht eine Stufe
			// darüber. Zwei Läufe zeigten es: HARVEST um dreiundneunzig Prozent
			// eingebrochen, während die Werkstatt voller Zutaten stand.
			// Ihm fehlt (noch) das Material für den Ausbau, und er arbeitet weiter — aber in
			// seiner eigenen Werkstatt, nicht an fremden Häusern.
			const knapp = { money: 5, upgradeMaterialMissing: true, upgradeMaterialPrice: 30 };
			expect(decideNpcAction(meister(knapp))).toBe('CRAFT');
			expect(decideNpcAction(meister({ ...knapp, hasLease: true, canCraft: false }))).toBe(
				'HARVEST'
			);
		});
	});

	describe('warum einer nichts tut', () => {
		it('unterscheidet Zufriedenheit von Erschöpfung', () => {
			expect(idleReason(zufrieden())).toBe('CONTENT');
			expect(idleReason(zufrieden({ actionPoints: 0 }))).toBe('EXHAUSTED');
			expect(idleReason(zufrieden({ isAdult: false }))).toBe('TOO_YOUNG');
		});

		it('erkennt das Ziel, das niemand verkauft', () => {
			// **Der Fall, an dem die Welt stillstand** (Punkt 63): verheiratet, ohne Haus,
			// Baumaterial fehlt und ist nirgends zu haben. Von außen sah das aus wie
			// Zufriedenheit — und genau deshalb suchte niemand dort.
			const festgefahren = zufrieden({
				isMarried: true,
				ownsHome: false,
				materialMissing: true,
				materialPrice: null,
				plotPrice: null,
				workshopPrice: null
			});

			expect(decideNpcAction(festgefahren)).toBe('IDLE');
			expect(idleReason(festgefahren)).toBe('GOAL_UNREACHABLE');
		});

		it('nennt es Sparen, wo gespart wird', () => {
			// **Ohne Grundstück** — seit 5.76 hat einer, der Boden und Material hat, kein
			// Sparziel mehr: Der Bau kostet keine Münze. Gespart wird auf das, was noch zu
			// kaufen ist, und das ist hier der Boden.
			const sparend = zufrieden({
				personality: anlagen({ ambition: 40, diligence: 40 }),
				ownsHome: false,
				isMarried: true,
				materialMissing: false,
				hasFreePlot: false,
				plotPrice: 40,
				homePrice: 100,
				workAvailable: true
			});

			expect(idleReason(sparend)).toBe('STILL_SAVING');
		});

		it('nennt es fehlende Arbeit, wo keine zu haben ist', () => {
			// Derselbe Mensch, dieselbe Absicht — nur gibt die Stadt nichts her. Das ist ein
			// anderer Befund und gehört anders benannt.
			const ohneArbeit = zufrieden({
				personality: anlagen({ ambition: 40, diligence: 40 }),
				ownsHome: false,
				isMarried: true,
				materialMissing: false,
				hasFreePlot: false,
				plotPrice: 40,
				homePrice: 100,
				workAvailable: false
			});

			expect(idleReason(ohneArbeit)).toBe('NO_WORK');
		});
	});
});

describe('Wer Grund braucht, hilft ihn erschließen (0.9.1, Punkt 124)', () => {
	const unternehmend = anlagen({ ambition: 100, diligence: 100 });
	/** Unternehmungslustig, ohne Werkstatt und ohne Grund — und es gibt keinen zu kaufen. */
	const gruender = (werte: Partial<NpcState> = {}): NpcState =>
		zufrieden({
			personality: unternehmend,
			ownsWorkshop: false,
			hasFreePlot: false,
			workshopPrice: 100,
			plotPrice: null,
			surveyAvailable: true,
			...werte
		});

	it('arbeitet an der Erschließung, statt untätig auf Bauland zu warten', () => {
		expect(decideNpcAction(gruender())).toBe('SURVEY');
	});

	it('wartet weiter, wenn gerade nichts erschlossen wird', () => {
		expect(decideNpcAction(gruender({ surveyAvailable: false }))).not.toBe('SURVEY');
	});

	it('kauft lieber, wenn es Grund zu kaufen gibt', () => {
		expect(decideNpcAction(gruender({ plotPrice: 40 }))).not.toBe('SURVEY');
	});

	it('lässt es ohne Kraft bleiben', () => {
		expect(decideNpcAction(gruender({ actionPoints: 0 }))).not.toBe('SURVEY');
	});

	it('hilft auch für das Haus der Familie', () => {
		const familie = zufrieden({
			isMarried: true,
			ownsHome: false,
			homePrice: 100,
			materialMissing: false,
			hasFreePlot: false,
			plotPrice: null,
			surveyAvailable: true
		});
		expect(decideNpcAction(familie)).toBe('SURVEY');
	});

	it('und lässt den, der nichts vorhat, in Ruhe', () => {
		// Nicht unternehmungslustig, eigenes Haus: braucht keinen Grund.
		expect(decideNpcAction(zufrieden({ surveyAvailable: true, plotPrice: null }))).not.toBe(
			'SURVEY'
		);
	});
});

describe('Material nur, wenn es in die Kammer passt (0.9.2)', () => {
	// Verheiratet, ohne Haus, das Material fehlt und liegt am Markt.
	const bauherr = (inventoryFree: number): NpcState =>
		zufrieden({
			isMarried: true,
			ownsHome: false,
			homePrice: 100,
			materialMissing: true,
			materialPrice: 6,
			inventoryFree
		});

	it('kauft Bretter, solange Platz ist', () => {
		expect(decideNpcAction(bauherr(5))).toBe('BUY_MATERIAL');
	});

	it('versucht es nicht mit voller Kammer', () => {
		// Vorher: zwanzig Laibe Wegzehrung bei zwanzig Plätzen, und Tick für Tick
		// `BUY_MATERIAL/INVENTORY_FULL`.
		expect(decideNpcAction(bauherr(0))).not.toBe('BUY_MATERIAL');
	});

	it('hält Platz für Brot frei (0.14.1)', () => {
		// Fünf Plätze, kein Laib im Haus: Die gehören dem Brot, nicht den Brettern.
		expect(decideNpcAction({ ...bauherr(5), food: 0 })).not.toBe('BUY_MATERIAL');
		expect(decideNpcAction({ ...bauherr(6), food: 0 })).toBe('BUY_MATERIAL');
	});
});

describe('Auch Gewand und Trank nur mit Platz (0.9.2)', () => {
	it('kauft kein Gewand mit voller Kammer', () => {
		const nackt = (inventoryFree: number): NpcState =>
			zufrieden({ wearsGarment: false, garmentInStock: 0, garmentPrice: 5, inventoryFree });
		expect(decideNpcAction(nackt(3))).toBe('BUY_GARMENT');
		expect(decideNpcAction(nackt(0))).not.toBe('BUY_GARMENT');
	});
});
