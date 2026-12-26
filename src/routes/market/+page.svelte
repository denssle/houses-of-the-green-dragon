<script lang="ts">
	import { base } from '$app/paths';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#if data.traveling}
	<h2>Unterwegs</h2>
	<p><i>Du bist auf Reisen — auf der Landstraße gibt es keinen Markt.</i></p>
	<p><a href="{base}/map" class="link">Zur Karte</a></p>
{:else}
	<h2>Was in {data.placeName ?? 'der Stadt'} zu haben ist</h2>
	{#if !data.atHome}
		<p><small>Du bist hier zu Gast — was du kaufst, trägst du nach Hause.</small></p>
	{/if}
	<p>
		<small>
			Alles nebeneinander, aus den Läden wie vom Marktplatz — der Preisvergleich ist der halbe
			Handel. Wer selbst etwas anbieten will, tut das in seinem Laden oder
			{#if data.marketId}
				<a href="{base}/building/{data.marketId}" class="link">am Marktplatz</a>.
			{:else}
				am Marktplatz.
			{/if}
		</small>
	</p>
	<p>
		<i>
			Feste Preise, kein Feilschen — wer vorbeikommt, kauft oder lässt es. Du hast {data.money} Münzen.
		</i>
	</p>

	{#if data.offers.length === 0}
		<p><i>Niemand bietet gerade etwas an.</i></p>
	{:else}
		<ul>
			{#each data.offers as angebot (angebot.id)}
				<li>
					{angebot.quantity} × {angebot.itemName} für {angebot.pricePerUnit} Münzen das Stück
					<small>
						— bei
						<a href="{base}/character/{angebot.sellerId}" class="link">{angebot.sellerName}</a>,
						<a href="{base}/building/{angebot.buildingId}" class="link">{angebot.buildingName}</a>
					</small>
					{#if angebot.mine}
						<form method="POST" action="?/withdraw" use:enhance>
							<input type="hidden" name="offerId" value={angebot.id} />
							<button type="submit" class="link">Zurückziehen</button>
						</form>
					{:else}
						<form method="POST" action="?/buy" use:enhance>
							<input type="hidden" name="offerId" value={angebot.id} />
							<input type="number" name="quantity" min="1" max={angebot.quantity} value="1" />
							<button type="submit">Kaufen</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	<p>
		<small>
			Im eigenen Laden kostet ein Preisschild nichts. Am Marktplatz zahlt man {data.stallFee} Münzen
			Standgeld an die Stadt — wer ein Haus hat, spart sich das.
		</small>
	</p>
{/if}
