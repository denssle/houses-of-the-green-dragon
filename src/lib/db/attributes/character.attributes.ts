import type { Optional } from 'sequelize';
import type { CharacterRole, Gender } from '$lib/db/attributes/enums';
import type { Character } from '$lib/model/character';

/**
 * Das sterbliche Gegenstück zur Dynastie.
 *
 * Zu den Feldern, die nicht selbsterklärend sind:
 *
 * - `DynastyId` ist nullbar, weil die Fremd-NPCs, die die Welt zum Start bevölkern, zu
 *   keinem Haus gehören. Bei ihnen entfällt die mittlere Schicht der Zuneigung.
 * - `deathTick` bleibt leer, solange der Charakter lebt — daran und nicht an einem
 *   `isAlive`-Kennzeichen hängt die Unterscheidung, damit es keine zwei Wahrheiten gibt.
 * - `actionPoints` und `lastTickProcessed` gehören zusammen: Das Kontingent wächst pro
 *   Tick nach und wird beim Zugriff nachgerechnet, nicht in einem Durchlauf über alle
 *   Charaktere.
 * - Die Anstellung steht bewusst NICHT hier, sondern kommt ab Phase 4.6 als eigene
 *   Tabelle mit Lohn und Laufzeit. Nur das Wohnen hängt direkt am Charakter.
 */
export interface CharacterAttributes {
	id: string;
	firstName: string;
	title: string;
	role: CharacterRole;
	gender: Gender;
	actionPoints: number;
	lastTickProcessed: number;
	money: number;
	birthTick: number;
	deathTick: number | null;
	RegionId: string;
	DynastyId: string | null;
	motherId: string | null;
	fatherId: string | null;
	spouseId: string | null;
	heirId: string | null;
	guardianId: string | null;
	pregnantSinceTick: number | null;
	pregnantByFatherId: string | null;
	proposedToId: string | null;
	courage: number;
	diligence: number;
	greed: number;
	sociability: number;
	ambition: number;
	agreeableness: number;
	satiety: number;
	lastNeedTick: number;
	/**
	 * Seit wann das Gewand getragen wird — oder null, wenn keines.
	 *
	 * Ob es noch heil ist, ergibt sich daraus (siehe `attire.logic.ts`): dieselbe träge
	 * Rechnung wie beim Gebäudezustand und beim Hunger, statt eines Wertes, den jemand
	 * herunterzählen müsste.
	 */
	wornSinceTick: number | null;
	/** Wann zuletzt ein Mensch hereingeschaut hat — nur er selbst setzt es. */
	lastSeenTick: number | null;
	/**
	 * Wann jemand von auswärts ankam — `null` heißt: hier geboren (5.24).
	 *
	 * Daran hängt das Wahlrecht: Wer zuzieht, stimmt erst nach einer Wahlperiode mit.
	 * Ohne diese Frist gewänne eine Wahl, wer Leute ansiedelt.
	 */
	arrivedTick: number | null;
	HomeBuildingId: string | null;
	/**
	 * **Wo jemand gerade ist** (0.11.11). `RegionId` ist der Wohnsitz — dort wählt und zahlt man;
	 * hier steht, wo man handelt. Zu Hause sind beide gleich. Beim Anlegen setzt das Modell
	 * den Wohnsitz ein, wenn nichts anderes übergeben wird.
	 */
	LocationRegionId: string | null;
	/** Wohin jemand unterwegs ist — leer, wenn er nicht reist. */
	TravelDestinationId: string | null;
	/** Wann er dort ankommt. Gehört zu `TravelDestinationId`: beide oder keines. */
	travelArrivalTick: number | null;
	/** Wo jemand zur Welt kam — leer bei Zugezogenen, die von hinter dem Kartenrand kamen. */
	BirthRegionId: string | null;
	/** Wo jemand starb. */
	DeathRegionId: string | null;
}

export type CharacterCreationAttributes = Optional<
	CharacterAttributes,
	| 'title'
	| 'actionPoints'
	| 'money'
	| 'deathTick'
	| 'DynastyId'
	| 'motherId'
	| 'fatherId'
	| 'spouseId'
	| 'heirId'
	| 'guardianId'
	| 'pregnantSinceTick'
	| 'pregnantByFatherId'
	| 'proposedToId'
	| 'courage'
	| 'diligence'
	| 'greed'
	| 'sociability'
	| 'ambition'
	| 'agreeableness'
	| 'satiety'
	| 'lastNeedTick'
	| 'wornSinceTick'
	| 'lastSeenTick'
	| 'arrivedTick'
	| 'HomeBuildingId'
	| 'LocationRegionId'
	| 'TravelDestinationId'
	| 'travelArrivalTick'
	| 'BirthRegionId'
	| 'DeathRegionId'
>;

export function convertToCharacter(attributes: CharacterAttributes): Character {
	return {
		id: attributes.id,
		firstName: attributes.firstName,
		title: attributes.title,
		role: attributes.role,
		gender: attributes.gender,
		actionPoints: attributes.actionPoints,
		money: attributes.money,
		wornSinceTick: attributes.wornSinceTick,
		lastSeenTick: attributes.lastSeenTick,
		arrivedTick: attributes.arrivedTick,
		birthTick: attributes.birthTick,
		deathTick: attributes.deathTick,
		regionId: attributes.RegionId,
		locationRegionId: attributes.LocationRegionId ?? attributes.RegionId,
		travel:
			attributes.TravelDestinationId !== null && attributes.travelArrivalTick !== null
				? {
						destinationId: attributes.TravelDestinationId,
						arrivalTick: attributes.travelArrivalTick
					}
				: null,
		birthRegionId: attributes.BirthRegionId,
		deathRegionId: attributes.DeathRegionId,
		dynastyId: attributes.DynastyId,
		homeBuildingId: attributes.HomeBuildingId,
		spouseId: attributes.spouseId,
		pregnantSinceTick: attributes.pregnantSinceTick,
		personality: {
			courage: attributes.courage,
			diligence: attributes.diligence,
			greed: attributes.greed,
			sociability: attributes.sociability,
			ambition: attributes.ambition,
			agreeableness: attributes.agreeableness
		}
	};
}
