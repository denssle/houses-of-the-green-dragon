<script lang="ts">
	import { base } from '$app/paths';
	import { enhance } from '$app/forms';
	import type { officeData } from '$lib/server/pages/officeData';
	import { RENOVATION_ACTION_POINT_COST } from '$lib/game/building.logic';

	/**
	 * Die Amtsgeschäfte einer Stadt — auf der Seite ihres Rathauses (5.57).
	 *
	 * **Warum als Komponente.** Bis 5.57 war das eine eigene Seite (`/council`), und die
	 * Übersicht führte zweimal „Rathaus": einmal dorthin, einmal auf das Gebäude. Zwei
	 * Adressen für ein Haus sind keine Ordnung, sondern eine Falle — beide Links sahen
	 * gleich aus und führten auseinander.
	 *
	 * Jetzt steht alles auf der Seite des Hauses. Die Amtsgeschäfte bleiben trotzdem ein
	 * eigener Baustein: Sie sind zweihundert Zeilen, sie betreffen die **Stadt** und nicht
	 * dieses eine Gebäude, und wenn der Richter dazukommt (Punkt 32), bekommt er seinen
	 * eigenen daneben.
	 *
	 * Zwei Formulare heißen hier anders als auf der Gebäudeseite: `publicRenovate` und
	 * `publicDismiss`. Das Haus braucht `renovate` und `dismiss` für sich selbst — dieselben
	 * Wörter, andere Kasse.
	 */
	// **Der Typ kommt von der Quelle** und wird nicht abgeschrieben: Was `officeData`
	// zusammenstellt, ist genau das, was diese Komponente zeigt. Eine eigene Schnittstelle
	// daneben liefe beim nächsten Feld auseinander.
	let { amt, hier }: { amt: Awaited<ReturnType<typeof officeData>>; hier: string } = $props();
</script>

<section>
	<h3>{amt.office}</h3>
	{#if amt.holder}
		<p>
			<a href="{base}/character/{amt.holder.characterId}" class="link">{amt.holder.name}</a>
			führt die Stadt{#if amt.holder.mine}<b> — das bist du.</b>{:else}.{/if}
			{#if amt.holder.yearsLeft !== null}
				Noch {amt.holder.yearsLeft}
				{amt.holder.yearsLeft === 1 ? 'Jahr' : 'Jahre'} Amtszeit.
			{/if}
		</p>
		{#if amt.holder.movedUpBy > 0}
			<p>
				<small>
					Nachgerückt: {amt.holder.movedUpBy}
					{amt.holder.movedUpBy === 1 ? 'Kandidat' : 'Kandidaten'} vor
					{amt.holder.name} sind gestorben. Neu gewählt wird deshalb nicht — es zählt weiter das letzte
					Ergebnis.
				</small>
			</p>
		{/if}
	{:else if amt.ballot}
		<!--
			**Nicht „es muss gewählt werden", während gewählt wird** (Punkt 60). Der Satz stand
			direkt über einer laufenden Wahl und las sich wie eine Aufforderung, etwas zu tun,
			was gerade geschieht.
		-->
		<p><i>Niemand führt die Stadt — die Wahl darüber läuft.</i></p>
	{:else}
		<p><i>Niemand führt die Stadt. Es muss gewählt werden.</i></p>
	{/if}
	<p><i>Stadtkasse: {amt.treasury} Münzen</i></p>
</section>

{#if amt.ballot}
	<section>
		<h3>Wahl</h3>
		<!--
			**Wann ausgezählt wird** (Punkt 60): Der Termin steht seit der Ausrufung fest, stand
			aber nirgends. Gerechnet in Spieljahren, weil ein Tick keine Auskunft ist.
		-->
		<p>
			<small>
				Ausgezählt wird in {Math.max(0, amt.ballot.closesTick - amt.currentTick)} Stunden — das ist
				{Math.max(1, Math.round((amt.ballot.closesTick - amt.currentTick) / 24))}
				{Math.max(1, Math.round((amt.ballot.closesTick - amt.currentTick) / 24)) === 1
					? 'Tag'
					: 'Tage'} in der Wirklichkeit.
			</small>
		</p>
		{#if amt.ballot.candidates.length === 0}
			<p><i>Noch stellt sich niemand auf.</i></p>
		{:else}
			<ul>
				{#each amt.ballot.candidates as kandidat (kandidat.id)}
					<li>
						<a href="{base}/character/{kandidat.id}" class="link">{kandidat.name}</a
						>{#if kandidat.mine}
							(du){/if} — {kandidat.votes}
						{kandidat.votes === 1 ? 'Stimme' : 'Stimmen'}
						{#if !amt.ballot.iVoted}
							<form method="POST" action="?/vote" use:enhance>
								<input type="hidden" name="candidateId" value={kandidat.id} />
								<button type="submit">Wählen</button>
							</form>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}

		{#if amt.ballot.iVoted}
			<p><i>Du hast gewählt. Eine Stimme je Kopf.</i></p>
		{/if}

		{#if !amt.ballot.iStand}
			<form method="POST" action="?/stand" use:enhance>
				<button type="submit">Selbst antreten</button>
			</form>
		{/if}

		<p>
			<small>
				Es zählen Köpfe, nicht Münzen: Jeder Erwachsene der Stadt hat eine Stimme, und die Einwohner
				geben sie dem, den sie am liebsten mögen. Wer gut zahlt, viele Kinder großzieht und sich
				niemanden zum Feind macht, bekommt sie.
			</small>
		</p>
	</section>
{:else}
	<section>
		<h3>Wahl</h3>
		<p><i>Es wird gerade nicht gewählt. Die nächste Wahl kommt zum Ende der Amtszeit.</i></p>
	</section>
{/if}

<section>
	<h3>Was der Stadt gehört</h3>
	<ul>
		{#each amt.publicBuildings as haus (haus.id)}
			<li>
				<!-- Kein Link auf die Seite, auf der man schon steht (5.57). -->
				{#if haus.id === hier}
					<b>{haus.name}</b>
					<small>(hier)</small>
				{:else}
					<a href="{base}/building/{haus.id}" class="link">{haus.name}</a>
				{/if} — Zustand
				{haus.condition} von 100.
				{#if amt.holder?.mine && haus.condition < 100}
					<form method="POST" action="?/publicRenovate" use:enhance>
						<input type="hidden" name="buildingId" value={haus.id} />
						<button type="submit">Herrichten ({RENOVATION_ACTION_POINT_COST} Aktionspunkte)</button>
					</form>
				{/if}
				{#if haus.employer}
					{#if haus.offeredWage === null}
						<i>Es hängt kein Sold aus.</i>
					{:else}
						<i>Sold: {haus.offeredWage} je Aktionspunkt.</i>
					{/if}
					{#if haus.staff.length === 0}
						<!--
							Nur wenn ein Sold aushängt: Steht kein Angebot, ist „niemand im Dienst"
							keine Nachricht, sondern die Wiederholung der Zeile davor.
						-->
						{#if haus.offeredWage !== null}<i>Niemand hat sich gemeldet.</i>{/if}
					{:else}
						<ul>
							{#each haus.staff as person (person.id)}
								<li>
									<a href="{base}/character/{person.id}" class="link">{person.name}</a>
									— {person.wage} Münzen je Aktionspunkt
									{#if amt.holder?.mine}
										<form method="POST" action="?/publicDismiss" use:enhance>
											<input type="hidden" name="buildingId" value={haus.id} />
											<input type="hidden" name="employeeId" value={person.id} />
											<button type="submit" class="link">Entlassen</button>
										</form>
									{/if}
								</li>
							{/each}
						</ul>
					{/if}
					{#if amt.holder?.mine}
						<form method="POST" action="?/pay" use:enhance>
							<input type="hidden" name="buildingId" value={haus.id} />
							<input
								type="number"
								name="wage"
								value={haus.offeredWage ?? 3}
								min="1"
								aria-label="Sold für {haus.name}"
							/>
							<button type="submit">Sold aussetzen</button>
						</form>
					{/if}
				{/if}
			</li>
		{/each}
	</ul>
	<p>
		<small>
			Öffentliche Bauten verfallen wie jedes andere Haus, und ein verfallenes taugt entsprechend
			weniger — die Unterkunft nimmt weniger Leute auf, die Schmiede wirft weniger ab. Einstürzen
			können sie nicht: Ein Rathaus, das zusammenfällt, nähme der Stadt die Wahl.
		</small>
	</p>

	{#if amt.holder?.mine && amt.buildable.length > 0 && amt.freePlots.length > 0}
		<h3>Bauen lassen</h3>
		{#each amt.buildable as vorlage (vorlage.optionId)}
			<form method="POST" action="?/buildPublic" use:enhance>
				<input type="hidden" name="optionId" value={vorlage.optionId} />
				<label>
					{vorlage.name} ({vorlage.price} Münzen) —
					<select name="plotId" aria-label="Grundstück für {vorlage.name}">
						{#each amt.freePlots as flaeche (flaeche.id)}
							<option value={flaeche.id}>{flaeche.address}</option>
						{/each}
					</select>
				</label>
				<button type="submit">Errichten</button>
				<small>{vorlage.description}</small>
			</form>
		{/each}
	{/if}
</section>

{#if amt.holder?.mine}
	<section>
		<h3>Bauland erschließen</h3>
		<p>
			Ausweisen kostet die Stadt keine Münze — es kostet Arbeit: {amt.development.shiftsPerPlot} Schichten
			je Grundstück, die Vermesser und Wegebauer für den Tagelohn aus der Stadtkasse leisten. Was dabei
			fertig wird, geht unter den Hammer.
			{#if amt.development.running > 0}
				Zurzeit laufen {amt.development.running} Versteigerungen.
			{/if}
		</p>
		{#if amt.development.sites.length > 0}
			<p>
				In Arbeit:
				{#each amt.development.sites as baustelle, i (baustelle.id)}{i > 0
						? ', '
						: ''}{baustelle.address}
					({baustelle.shifts} von {baustelle.shiftsNeeded} Schichten){/each}. Solange daran
				gearbeitet wird, weist die Stadt nichts Neues aus.
			</p>
		{/if}
		<form method="POST" action="?/develop" use:enhance>
			<input
				type="number"
				name="count"
				value="1"
				min="1"
				max={amt.development.max}
				aria-label="Wie viele Grundstücke"
			/>
			<button type="submit">Ausweisen lassen</button>
		</form>
		<p>
			<small>
				Ein sicheres Geschäft ist es nicht: Sind alle satt, bleibt die Stadt auf dem Lohn sitzen,
				den sie gezahlt hat. Ist Bauland knapp, bringt die Versteigerung ein Vielfaches.
			</small>
		</p>
	</section>

	<section>
		<h3>Umland erschließen</h3>
		{#if amt.umland.length === 0}
			<p>
				Neben der Stadt ist kein Land frei, das etwas hergäbe. Neues kommt in Reichweite, sobald die
				Stadt auf eine weitere Kachel hinausbaut — dann zählen auch deren Nachbarn.
			</p>
		{:else}
			<p>
				Auf einer freien Kachel neben der Stadt entsteht ein neuer Acker, Wald oder eine Grube —
				wieder {amt.development.shiftsPerPlot} Schichten je Fläche, zum Tagelohn aus der Stadtkasse.
				Danach stehen die Flächen zur Pacht. Es läuft immer nur eine Erschließung, Bauland eingerechnet.
			</p>
			<form method="POST" action="?/developUmland" use:enhance>
				<select name="resource" aria-label="Was dort entstehen soll">
					{#each amt.umland as art (art.resource)}
						<option value={art.resource}>
							{art.name} ({art.plots}
							{art.plots === 1 ? 'Fläche' : 'Flächen'})
						</option>
					{/each}
				</select>
				<button type="submit">Erschließen lassen</button>
			</form>
		{/if}
	</section>
{/if}

<section>
	<h3>Gesetze</h3>
	<p>
		<small>
			Ein Gesetz erfindet keine Regel, es setzt eine Zahl — und zwar eine, die es im Spiel ohnehin
			schon gibt. Was der Bürgermeister erlässt, gilt ab sofort.
		</small>
	</p>
	<ul>
		{#each amt.laws as gesetz (gesetz.kind)}
			<li>
				<b>{gesetz.name}:</b>
				<!-- „1 Münzen" stand nie da, solange kein Satz auf eins stand — die
				     Aufwandsentschädigung tut es ab Werk. -->
				{gesetz.value}{gesetz.unit === 'PERCENT' ? ' %' : gesetz.value === 1 ? ' Münze' : ' Münzen'}
				— {gesetz.description}.
				{#if amt.holder?.mine}
					<form method="POST" action="?/enact" use:enhance>
						<input type="hidden" name="kind" value={gesetz.kind} />
						<input
							type="number"
							name="value"
							value={gesetz.value}
							min={gesetz.min}
							max={gesetz.max}
							aria-label="Neuer Satz für {gesetz.name}"
						/>
						<button type="submit">Erlassen</button>
						<small>höchstens {gesetz.max}</small>
					</form>
				{/if}
			</li>
		{/each}
	</ul>

	{#if amt.lawChronicle.length > 0}
		<h3>Was bisher erlassen wurde</h3>
		<ul>
			{#each amt.lawChronicle as eintrag (eintrag.kind + eintrag.enactedTick)}
				<li>
					<small>
						Jahr {eintrag.year}: {eintrag.name} auf {eintrag.value}{eintrag.unit === 'PERCENT'
							? ' %'
							: ' Münzen'}{#if eintrag.enactedBy}, erlassen von {eintrag.enactedBy}{/if}.
					</small>
				</li>
			{/each}
		</ul>
	{/if}
</section>
