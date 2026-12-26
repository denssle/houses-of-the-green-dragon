import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import * as buildingService from '$lib/server/service/buildingService';
import * as tradeService from '$lib/server/service/tradeService';
import { actionMessage } from '$lib/actionMessage';
import * as lawService from '$lib/server/service/lawService';
import * as regionService from '$lib/server/service/regionService';

/**
 * Der Markt einer Stadt — alle Preisschilder auf einen Blick.
 *
 * Der Preisvergleich ist der halbe Handel: Wer nicht sieht, was der Nachbar nimmt, kann
 * seinen eigenen Preis nicht setzen. Deshalb steht hier alles nebeneinander, aus den
 * Läden wie vom Marktplatz.
 */
export const load: PageServerLoad = async ({ locals }) => {
	const character = locals.currentCharacter;
	if (!character) {
		error(404, 'Not Found');
	}

	// **Der Markt dort, wo man ist** (0.18.0, Punkt 41) — nicht der am Wohnort. Wer unterwegs
	// ist, steht an keinem Markt.
	const hier: string | null = character.travel ? null : character.locationRegionId;
	if (!hier) {
		return { traveling: true as const, offers: [], money: character.money };
	}
	return {
		traveling: false as const,
		placeName: (await regionService.getRegion(hier))?.name,
		atHome: hier === character.regionId,
		offers: await tradeService.getOffersInRegion(hier, character.id),
		// **Der Weg zum Marktplatz** (5.58). Diese Seite vergleicht Preise; ausgehängt wird
		// in einem Laden oder am Marktplatz, und der ist ein Haus mit eigener Seite.
		marketId: (await buildingService.getBuildingsInRegion(hier)).find(
			(haus) => haus.optionId === tradeService.MARKET_OPTION_ID
		)?.id,
		stallFee: await lawService.rate(hier, 'STALL_FEE'),
		salesTax: await lawService.rate(hier, 'SALES_TAX'),
		money: character.money
	};
};

export const actions = {
	buy: async ({ request, locals }) => {
		if (!locals.currentCharacter) return fail(401, { message: 'Nicht angemeldet' });
		const data = await request.formData();
		const offerId = data.get('offerId')?.toString();
		const menge = Number(data.get('quantity') ?? 1);
		if (!offerId) return fail(400, { message: 'Welches Angebot?' });

		const ergebnis = await tradeService.buyFromOffer(locals.currentCharacter.id, offerId, menge);
		if (!ergebnis.ok) return fail(400, { message: actionMessage(ergebnis.reason) });
		return { message: `${menge} gekauft.` };
	},

	withdraw: async ({ request, locals }) => {
		if (!locals.currentCharacter) return fail(401, { message: 'Nicht angemeldet' });
		const offerId = (await request.formData()).get('offerId')?.toString();
		if (!offerId) return fail(400, { message: 'Welches Angebot?' });

		const ergebnis = await tradeService.withdrawOffer(locals.currentCharacter.id, offerId);
		if (!ergebnis.ok) return fail(400, { message: actionMessage(ergebnis.reason) });
		return { message: 'Das Angebot ist zurückgezogen.' };
	}
} satisfies Actions;
