<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';

	// Die E-Mail-Adresse steht bewusst nicht als zusammenhängende Zeichenkette im Markup,
	// damit sie nicht direkt aus dem ausgelieferten HTML abgegriffen werden kann. Sie wird
	// erst im Browser zusammengesetzt; ohne JavaScript bleibt die umschriebene Form stehen,
	// die für Menschen und Screenreader lesbar ist.
	//
	// Bewusst `onMount` statt `$derived`: Letzteres liefe beim SSR mit und schriebe die
	// fertige Adresse doch wieder ins ausgelieferte HTML. (Derselbe Kniff wie bei Festival.)
	const mailUser: string = 'dominik.hellweg';
	const mailHost: string = 'protonmail.com';

	let mailAddress: string | undefined = $state(undefined);

	onMount(() => {
		mailAddress = `${mailUser}@${mailHost}`;
	});
</script>

<h2>Impressum</h2>

<!-- Bewusst ohne Postanschrift: Das Spiel ist ein privates Testprojekt ohne
     Gewinnabsicht und ohne Kundschaft, also kein geschäftsmäßiger Dienst nach § 5 DDG.
     Bekommt es echte Spielende, gehört eine ladungsfähige Anschrift wieder hierher –
     dann über eine c/o-Adresse, nicht die Wohnung. (Wie bei Festival, v0.7.81.) -->
<section>
	<h3>Wer dahintersteckt</h3>
	<address>
		Dominik Hellweg<br />
		E-Mail:
		{#if mailAddress}
			<a href="mailto:{mailAddress}" class="link">{mailAddress}</a>
		{:else}
			<span>{mailUser} (at) {mailHost}</span>
		{/if}
	</address>
</section>

<section>
	<h3>Was diese Seite ist</h3>
	<p>
		Ein privat betriebenes Browserspiel ohne Gewinnerzielungsabsicht. Es gibt nichts zu kaufen,
		keine Werbung und keine Weitergabe von Daten zu Werbezwecken. Was gespeichert wird, steht in der
		<a href="{base}/datenschutz" class="link">Datenschutzerklärung</a>; was im Spiel gilt, in den
		<a href="{base}/regeln" class="link">Spielregeln</a>.
	</p>
	<p>
		Noch ist das Haus eher eine Baustelle als eine Burg: Das Spiel ist im Werden, Regeln ändern
		sich, und gelegentlich bricht eine Dynastie aus Gründen zusammen, die nichts mit Erbfolge zu tun
		haben. Wer trotzdem mitspielen, mitdenken oder einfach Hallo sagen möchte, schreibt mir am
		besten eine E-Mail an die Adresse oben – ich freue mich über jede Nachricht.
	</p>
</section>

<section>
	<h3>Haftung für Inhalte</h3>
	<p>
		Die Inhalte dieser Seiten wurden mit größter Sorgfalt erstellt. Für die Richtigkeit,
		Vollständigkeit und Aktualität kann ich jedoch keine Gewähr übernehmen. Als Diensteanbieter bin
		ich gemäß § 7 Abs. 1 DDG für eigene Inhalte nach den allgemeinen Gesetzen verantwortlich. Nach
		§§ 8 bis 10 DDG bin ich jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde
		Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige
		Tätigkeit hinweisen. Bei Bekanntwerden entsprechender Rechtsverletzungen entferne ich diese
		Inhalte umgehend.
	</p>
</section>

<section>
	<h3>Nutzerinhalte</h3>
	<p>
		Die Namen von Figuren, Häusern und Gebäuden stammen von den angemeldeten Spielenden. Für diese
		fremden Inhalte bin ich als Betreiber erst ab Kenntnis einer konkreten Rechtsverletzung
		verantwortlich. Hinweise nehme ich über die oben genannte E-Mail-Adresse entgegen.
	</p>
</section>

<section>
	<h3>Streitbeilegung</h3>
	<p>
		Zur Teilnahme an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle bin ich
		nicht verpflichtet und nicht bereit.
	</p>
</section>
