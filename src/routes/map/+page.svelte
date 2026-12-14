<script lang="ts">
	import type { Terrain } from '$lib/db/attributes/enums';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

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
				points={ecken(kachel.q, kachel.r)}
				fill={ARTEN[kachel.terrain].farbe}
				stroke={kachel.region ? '#4a3b2a' : '#ffffff'}
				stroke-width={kachel.region ? 1.5 : 0.6}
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
	</ul>
{/if}
