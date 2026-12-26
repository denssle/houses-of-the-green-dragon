<script lang="ts">
	import { enhance } from '$app/forms';
	import type { Terrain } from '$lib/db/attributes/enums';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	/** Wo man gründen kann (0.16.0) — nur für Angemeldete. */
	const plaetze = $derived(new Set((data.founding?.sites ?? []).map((p) => `${p.q},${p.r}`)));
	let gewaehlt: { q: number; r: number } | null = $state(null);
	let dorfname: string = $state('');

	function waehle(q: number, r: number): void {
		if (!plaetze.has(`${q},${r}`)) return;
		gewaehlt = gewaehlt?.q === q && gewaehlt?.r === r ? null : { q, r };
	}

	/** Spitze oben: So liegen die Reihen waagerecht, wie man eine Landkarte liest. */
	const GROESSE = 18;
	const WURZEL3: number = Math.sqrt(3);

	const ARTEN: Record<Terrain, { name: string; farbe: string }> = {
		GRASSLAND: { name: 'Grasland', farbe: '#c5dc8f' },
		FOREST: { name: 'Wald', farbe: '#5f8f4e' },
		MOUNTAIN: { name: 'Gebirge', farbe: '#b3a491' },
		SWAMP: { name: 'Sumpf', farbe: '#6f9488' },
		WATER: { name: 'Gewässer', farbe: '#7fb2d9' }
	};

	function mitte(q: number, r: number): { x: number; y: number } {
		return { x: GROESSE * WURZEL3 * (q + r / 2), y: GROESSE * 1.5 * r };
	}

	function ecken(q: number, r: number): string {
		const { x, y } = mitte(q, r);
		return Array.from({ length: 6 }, (_, i) => {
			const winkel: number = (Math.PI / 180) * (60 * i - 30);
			return `${(x + GROESSE * Math.cos(winkel)).toFixed(1)},${(y + GROESSE * Math.sin(winkel)).toFixed(1)}`;
		}).join(' ');
	}

	const rahmen = $derived.by(() => {
		const punkte = data.tiles.map((k) => mitte(k.q, k.r));
		const xs = punkte.map((p) => p.x);
		const ys = punkte.map((p) => p.y);
		const rand = GROESSE + 2;
		const x0 = Math.min(...xs) - rand;
		const y0 = Math.min(...ys) - rand;
		return `${x0} ${y0} ${Math.max(...xs) + rand - x0} ${Math.max(...ys) + rand - y0}`;
	});

	/**
	 * Der Name einer Stadt steht einmal, auf ihrer vollsten Kachel — erstreckt sie sich über
	 * mehrere (0.13.0), stünde er sonst auf jeder.
	 */
	const staedte = $derived.by(() => {
		const beste = new Map<string, (typeof data.tiles)[number]>();
		for (const k of data.tiles) {
			if (k.region?.type !== 'CITY') continue;
			const bisher = beste.get(k.region.id);
			if (!bisher || k.buildingPlots > bisher.buildingPlots) beste.set(k.region.id, k);
		}
		return [...beste.values()];
	});
</script>

<h2>Die Karte</h2>

<p>
	<small>
		Die Welt in Kacheln. Jede Stadt beginnt auf einer, ihr Umland liegt auf den Kacheln darum. Eine
		Kachel fasst hundert Bauplätze; ist sie voll, wächst die Stadt auf eine Nachbarkachel — und was
		dort wächst, gibt weniger her, je dichter gebaut wird.
	</small>
</p>

{#if data.tiles.length === 0}
	<p><i>Die Welt ist noch nicht vermessen.</i></p>
{:else}
	<svg viewBox={rahmen} class="my-4 h-auto w-full" role="img" aria-label="Karte der Welt">
		{#each data.tiles as kachel (`${kachel.q},${kachel.r}`)}
			<polygon
				class="kachel"
				class:platz={plaetze.has(`${kachel.q},${kachel.r}`)}
				points={ecken(kachel.q, kachel.r)}
				fill={ARTEN[kachel.terrain].farbe}
				stroke={kachel.region ? '#4a3b2a' : '#ffffff'}
				stroke-width={kachel.region ? 1.5 : 0.6}
				role="button"
				tabindex={plaetze.has(`${kachel.q},${kachel.r}`) ? 0 : -1}
				aria-disabled={!plaetze.has(`${kachel.q},${kachel.r}`)}
				onclick={() => waehle(kachel.q, kachel.r)}
				onkeydown={(ereignis) => {
					if (ereignis.key === 'Enter' || ereignis.key === ' ') {
						ereignis.preventDefault();
						waehle(kachel.q, kachel.r);
					}
				}}
			>
				<title>
					{kachel.region ? `${kachel.region.name} — ` : ''}{ARTEN[kachel.terrain]
						.name}{kachel.buildingPlots > 0 ? ` — ${kachel.buildingPlots} von 100 Bauplätzen` : ''}
				</title>
			</polygon>
			{#if kachel.buildingPlots > 0}
				<!-- Je voller, desto dunkler: Bebauung nimmt der Kachel ihren Ertrag (0.13.0). -->
				<polygon
					points={ecken(kachel.q, kachel.r)}
					fill="#4a3b2a"
					fill-opacity={Math.min(1, kachel.buildingPlots / 100) * 0.45}
					pointer-events="none"
				/>
			{/if}
		{/each}
		{#if gewaehlt}
			<polygon
				points={ecken(gewaehlt.q, gewaehlt.r)}
				fill="none"
				stroke="#7a2e1d"
				stroke-width="2.5"
				pointer-events="none"
			/>
		{/if}
		{#each staedte as stadt (stadt.region!.id)}
			{@const p = mitte(stadt.q, stadt.r)}
			<circle cx={p.x} cy={p.y} r={GROESSE / 3} fill="#7a2e1d" />
			<text
				x={p.x}
				y={p.y - GROESSE * 0.6}
				text-anchor="middle"
				font-size={GROESSE * 0.7}
				font-weight={stadt.region!.id === data.homeRegionId ? 700 : 500}
				fill="#2a1f14"
				stroke="#ffffff"
				stroke-width="3"
				paint-order="stroke">{stadt.region!.name}</text
			>
		{/each}
	</svg>

	<ul class="flex list-none flex-wrap gap-x-4 gap-y-1 pl-0 text-sm">
		{#each Object.entries(ARTEN) as [art, { name, farbe }] (art)}
			<li class="flex items-center gap-1">
				<span class="inline-block h-3 w-3 rounded-sm" style="background: {farbe}"></span>
				{name}
			</li>
		{/each}
		<li class="flex items-center gap-1">
			<span class="inline-block h-3 w-3 rounded-full" style="background: #7a2e1d"></span>
			Stadt
		</li>
		<li class="flex items-center gap-1">
			<span class="inline-block h-3 w-3 rounded-sm" style="background: #8f8475"></span>
			bebaut (je dunkler, desto voller)
		</li>
		{#if data.founding}
			<li class="flex items-center gap-1">
				<span class="inline-block h-3 w-3 rounded-sm border border-dashed border-[#7a2e1d]"></span>
				hier ließe sich ein Dorf gründen
			</li>
		{/if}
	</ul>

	{#if data.travel}
		{@const t = data.travel}
		<h3 class="mt-6">Reisen</h3>
		{#if t.on}
			<p>
				Du bist unterwegs nach <b>{t.on.to}</b> und kommst
				{t.on.in <= 1 ? 'zur nächsten Stunde' : `in ${t.on.in} Stunden`} an. Bis dahin bist du nirgends
				— kein Markt, keine Arbeit.
			</p>
		{:else}
			<p>
				Du bist in <b>{t.here}</b>.
				<small>
					Unterwegs geht nichts, was Anwesenheit verlangt; was du dabeihast, kommt mit. Je Kachel
					dauert der Weg zwei Stunden.
				</small>
			</p>
			{#if t.destinations.length === 0}
				<p><i>Von hier führt kein Weg zu einem anderen Ort.</i></p>
			{:else}
				<ul class="text-sm">
					{#each t.destinations as ziel (ziel.id)}
						<li class="flex flex-wrap items-center gap-2">
							<form method="POST" action="?/travel" use:enhance>
								<input type="hidden" name="destination" value={ziel.id} />
								<button type="submit">Nach {ziel.name}</button>
							</form>
							<span>{ziel.ticks} Stunden{ziel.isHome ? ' — nach Hause' : ''}</span>
						</li>
					{/each}
				</ul>
			{/if}
		{/if}
		{#if form?.travelMessage}
			<p class="text-red-800">{form.travelMessage}</p>
		{/if}
	{/if}

	{#if data.founding}
		{@const f = data.founding}
		<h3 class="mt-6">Ein Dorf gründen</h3>
		{#if form?.founded}
			<p><b>{form.founded} ist gegründet.</b> Du bist dort jetzt Schulze — bau dir dein Haus.</p>
		{:else}
			<p>
				<small>
					Wer gründet, legt {f.needs.money} Münzen in die Dorfkasse, nimmt {f.needs.bread} Brote Proviant
					und {f.needs.planks} Bretter fürs erste Haus mit und wird Schulze. Ehepartner und kleine Kinder
					ziehen mit, eine Anstellung in der alten Stadt endet. Dazu kommen bis zu acht Mutige aus der
					Stadt, die dort weder Haus noch Betrieb haben. Das tut man einmal im Leben.
				</small>
			</p>
			{#if f.status}
				<ul class="text-sm">
					<li>
						Münzen: {f.status.money} von {f.needs.money}{f.status.money >= f.needs.money
							? ' ✓'
							: ''}
					</li>
					<li>
						Brot: {f.status.bread} von {f.needs.bread}{f.status.bread >= f.needs.bread ? ' ✓' : ''}
					</li>
					<li>
						Bretter: {f.status.planks} von {f.needs.planks}{f.status.planks >= f.needs.planks
							? ' ✓'
							: ''}
					</li>
				</ul>
			{/if}
			{#if f.sites.length === 0}
				<p><i>Auf der Karte ist kein Platz mehr frei.</i></p>
			{:else if !gewaehlt}
				<p><i>Klick auf eine gestrichelt umrandete Kachel, um den Platz zu wählen.</i></p>
			{:else}
				<form method="POST" action="?/found" use:enhance class="flex flex-wrap items-end gap-2">
					<input type="hidden" name="q" value={gewaehlt.q} />
					<input type="hidden" name="r" value={gewaehlt.r} />
					<label class="flex flex-col text-sm">
						Name des Dorfes
						<input name="name" bind:value={dorfname} maxlength="30" required class="border px-1" />
					</label>
					<button type="submit" disabled={!!f.status?.problem}>Hier gründen</button>
				</form>
			{/if}
			{#if form?.message}
				<p class="text-red-800">{form.message}</p>
			{/if}
		{/if}
	{/if}
{/if}

<style>
	.platz {
		cursor: pointer;
		stroke: #7a2e1d;
		stroke-dasharray: 3 2;
		stroke-width: 1.2;
	}
</style>
