<script lang="ts">
	import { base } from '$app/paths';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<h2>Grundstücke</h2>

<section>
	<h3>Dein Besitz</h3>
	{#if data.ownedPlots.length === 0}
		<p><i>Dir gehört noch kein Fleckchen Erde.</i></p>
	{:else}
		<ul>
			{#each data.ownedPlots as plot (plot.id)}
				<li>
					{plot.address}
					{#if plot.building}
						<!--
							Der Weg zum eigenen Haus (Punkt 80): Hier stand, dass über das Gebäude
							verkauft wird — ohne zu sagen, wo es zu finden ist.
						-->
						— bebaut mit
						<a href="{base}/building/{plot.building.id}" class="link">{plot.building.name}</a>
					{:else}
						— frei, <a href="{base}/building/new" class="link">hier lässt sich bauen</a>
						{#if plot.forSalePrice !== null}
							<b>— für {plot.forSalePrice} Münzen zu haben</b>
						{/if}
						<form method="POST" action="?/sell" use:enhance>
							<input type="hidden" name="plotId" value={plot.id} />
							<input
								type="number"
								name="price"
								min="0"
								step="1"
								value={plot.forSalePrice}
								placeholder="Preis"
							/>
							<button type="submit">Zum Verkauf stellen</button>
						</form>
						<form method="POST" action="?/giveUp" use:enhance>
							<input type="hidden" name="plotId" value={plot.id} />
							<button type="submit">Aufgeben (ohne Entschädigung)</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section>
	<h3>Auf dem Markt</h3>
	<p>
		<i>
			Was andere abgeben. Der Preis steht fest — wer ihn zahlt, bekommt es; es wird nicht geboten.
		</i>
	</p>
	{#if data.plotsForSale.length === 0 && data.buildingsForSale.length === 0}
		<p><i>Zurzeit gibt niemand etwas ab.</i></p>
	{:else}
		<ul>
			{#each data.plotsForSale as plot (plot.id)}
				<li>
					{plot.address} — {plot.forSalePrice} Münzen
					<form method="POST" action="?/buyFrom" use:enhance>
						<input type="hidden" name="plotId" value={plot.id} />
						<button type="submit">Kaufen</button>
					</form>
				</li>
			{/each}
			{#each data.buildingsForSale as gebäude (gebäude.id)}
				<li>
					<a href="{base}/building/{gebäude.id}" class="link">{gebäude.name}</a>
					— {gebäude.forSalePrice} Münzen, samt Grundstück
					<small>(Zustand {gebäude.condition})</small>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section>
	{#if data.auctions.length > 0}
		<section>
			<h3>Unter dem Hammer</h3>
			<p>
				<i>
					Neu erschlossenes Land verkauft die Stadt nicht, sie versteigert es — wer am meisten
					bietet, baut.
				</i>
			</p>
			<ul>
				{#each data.auctions as auktion (auktion.id)}
					<li>
						<b>{auktion.address}</b>
						<!--
							Was mitversteigert wird (Punkt 79): Auf einem heimgefallenen Anwesen steht
							ein Haus, auf frisch erschlossenem Bauland nicht. Wer darauf bietet, soll
							es vorher wissen und nicht danach.
						-->
						{#if auktion.buildingName}
							<small>— mit {auktion.buildingName}</small>
						{/if}
						—
						{#if auktion.highest === null}
							noch kein Gebot
						{:else}
							{auktion.highest} Münzen von {auktion.highestBidderName}{#if auktion.mine}
								<b> (du)</b>{/if}
						{/if}
						<form method="POST" action="?/bid" use:enhance>
							<input type="hidden" name="auctionId" value={auktion.id} />
							<input
								type="number"
								name="amount"
								value={auktion.nextBid}
								min={auktion.nextBid}
								aria-label="Gebot für {auktion.address}"
							/>
							<button type="submit">Bieten</button>
						</form>
					</li>
				{/each}
			</ul>
			<p>
				<small>
					Gezahlt wird erst beim Zuschlag. Wer bis dahin sein Geld ausgegeben hat, wird übergangen —
					der Nächstbietende bekommt es.
				</small>
			</p>
		</section>
	{/if}

	{#if data.developments.length > 0}
		<section>
			<h3>In Erschließung</h3>
			<p>
				<i>
					Hier legt die Stadt Wege an und lässt vermessen. Wer Hand anlegt, bekommt den Tagelohn aus
					der Stadtkasse — und wer die letzte Schicht tut, macht aus der Baustelle ein Grundstück,
					das versteigert wird — oder, draußen im Umland, eine Fläche zum Pachten.
				</i>
			</p>
			<ul>
				{#each data.developments as baustelle (baustelle.id)}
					<li>
						<b>{baustelle.address}</b>{#if baustelle.umland}<small>&nbsp;(Umland)</small>{/if}
						— {baustelle.shifts} von {baustelle.shiftsNeeded} Schichten
						<form method="POST" action="?/survey" use:enhance>
							<input type="hidden" name="plotId" value={baustelle.id} />
							<button type="submit">Hand anlegen</button>
						</form>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<h3>Freies Bauland</h3>
	<p><i>Was die Stadt noch nie vergeben hat — {data.price} Münzen je Grundstück.</i></p>
	{#if data.freeLand.length === 0}
		<p><i>Die Stadt ist voll. Wer bauen will, muss jemandem etwas abkaufen.</i></p>
	{:else}
		<ul>
			{#each data.freeLand as plot (plot.id)}
				<li>
					{plot.address}
					<form method="POST" action="?/buy" use:enhance>
						<input type="hidden" name="plotId" value={plot.id} />
						<button type="submit">Kaufen</button>
					</form>
				</li>
			{/each}
		</ul>
	{/if}
</section>
