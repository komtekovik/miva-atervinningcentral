<script lang="ts">
	import { game, goToStart, mapRegistry, selectStation, startGame } from '$lib/game.svelte';
	import { config, formatTime, getNextStarTarget, getStars, stations } from '$lib/config';
	import ChooseStationButton from './ChooseStationButton.svelte';
	import mivoIdle from '$lib/assets/mivo_idle.png';
	import mivoTummenupp from '$lib/assets/mivo_tummenupp.png';

	let earnedStars = $derived(getStars(game.timeElapsed, Boolean(game.stationMeta.isHard)));
	let nextStarTarget = $derived(getNextStarTarget(game.timeElapsed, Boolean(game.stationMeta.isHard)));
	let accuracy = $derived.by(() => {
		const totalAttempts = game.trashItems.length + game.wrongDrops;
		if (totalAttempts === 0) return 100;
		return Math.round((game.trashItems.length / totalAttempts) * 100);
	});
</script>

<div class="menu-backdrop" role="dialog" aria-modal="true" aria-label={game.status === 'start' ? 'Välj återvinningscentral' : 'Resultat'}>
	<div class="menu-card {game.status === 'end' ? 'end-card' : 'start-card'}">
		{#if game.status === 'start'}
			<div class="start-header">
				<img src={mivoIdle} alt="Mivo" class="hero-mivo" />
				<div class="header-text">
					<span class="eyebrow">Miva Återvinningsspel</span>
					<h1>Återvinningscentralen</h1>
					<p class="subtitle">Välj din lokala station och sortera {config.roundLength} föremål så snabbt du kan!</p>
				</div>
			</div>

			<div class="start-grid">
				<div class="stations-col">
					<h2 class="section-heading">Välj återvinningscentral</h2>
					<div class="station-list">
						{#each stations as station (station.id)}
							<ChooseStationButton
								color={station.color}
								label={station.name}
								containerCount={mapRegistry[station.id].length}
								bestTime={game.bestTimes[station.id]}
								isHard={station.isHard}
								onclick={() => selectStation(station.id)}
							/>
						{/each}
					</div>
				</div>

				<aside class="rules-col" aria-label="Så spelar du">
					<h2 class="section-heading">Så spelar du</h2>
					<ul class="rules-list">
						<li>
							<span class="rule-icon" aria-hidden="true">🚗</span>
							<div>
								<strong>Tryck där skräpet ska slängas</strong>
								<p>Du har två skräp på släpvagnen samtidigt så du kan planera din rutt! Tryck på rätt container – då kör bilen dit och slänger det som passar.</p>
							</div>
						</li>
						<li>
							<span class="rule-icon" aria-hidden="true">🔍</span>
							<div>
								<strong>Zooma & läs om containrar</strong>
								<p>Nyp eller använd + / − för att zooma in. Håll inne på en container (eller tryck på ℹ️) för att läsa vad som hör hemma där.</p>
							</div>
						</li>
						<li>
							<span class="rule-icon" aria-hidden="true">💬</span>
							<div>
								<strong>Fråga Mivo om hjälp</strong>
								<p>Tryck på Mivo när du undrar – då visar han dig rätt container så du kan öva på en extra pryl!</p>
							</div>
						</li>
						<li>
							<span class="rule-icon" aria-hidden="true">⏱️</span>
							<div>
								<strong>Slå ditt rekord</strong>
								<p>Varje sekund räknas. Din bästa tid och dina stjärnor sparas för varje ort.</p>
							</div>
						</li>
					</ul>
				</aside>
			</div>
		{:else if game.status === 'end'}
			<div class="end-content">
				<div class="end-hero">
					<img src={mivoTummenupp} alt="Mivo gör tummen upp" class="end-mivo" />
					{#if game.isNewBest}
						<span class="record-badge">🏆 Nytt rekord!</span>
					{/if}
				</div>

				<h1 class="end-title">Bra jobbat!</h1>
				<p class="end-station">Du klarade <strong>{game.stationMeta.name}</strong></p>

				<div class="end-stars" aria-label="{earnedStars} av 5 stjärnor">
					{#each [1, 2, 3, 4, 5] as n (n)}
						<span class="end-star {n <= earnedStars ? 'filled' : ''}" style="animation-delay: {n * 70}ms;">★</span>
					{/each}
				</div>

				{#if nextStarTarget}
					<p class="next-star-hint">
						Klara på max <strong>{formatTime(nextStarTarget.maxTime)}</strong> för {nextStarTarget.stars} stjärnor!
					</p>
				{:else}
					<p class="next-star-hint perfect">Full pott – riktig återvinningsmästare! 🌟</p>
				{/if}

				<div class="stats-grid">
					<div class="stat-box">
						<span class="stat-label">Din tid</span>
						<span class="stat-value">{formatTime(game.timeElapsed)}</span>
					</div>
					<div class="stat-box">
						<span class="stat-label">Bästa tid</span>
						<span class="stat-value">
							{game.bestTimes[game.currentMapId] !== null ? formatTime(game.bestTimes[game.currentMapId]!) : formatTime(game.timeElapsed)}
						</span>
					</div>
					<div class="stat-box">
						<span class="stat-label">Träffsäkerhet</span>
						<span class="stat-value">{accuracy}%</span>
					</div>
					<div class="stat-box">
						<span class="stat-label">Tips använda</span>
						<span class="stat-value">{game.hintsUsed}</span>
					</div>
				</div>

				<div class="end-actions">
					<button type="button" class="action-btn primary" onclick={startGame}>
						Spela igen
					</button>
					<button type="button" class="action-btn secondary" onclick={goToStart}>
						Välj ny station
					</button>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.menu-backdrop {
		position: fixed;
		inset: 0;
		z-index: 60;
		background: rgba(15, 23, 42, 0.56);
		backdrop-filter: blur(6px);
		-webkit-backdrop-filter: blur(6px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
		box-sizing: border-box;
		overflow-y: auto;
	}

	.menu-card {
		width: 100%;
		max-height: 100%;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
		background: #f8fafc;
		border-radius: 24px;
		box-shadow: 0 24px 60px rgba(15, 23, 42, 0.32);
		border: 1px solid rgba(255, 255, 255, 0.7);
		padding: 20px;
		box-sizing: border-box;
		animation: pop-in 0.2s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.start-card {
		max-width: 860px;
	}

	.end-card {
		max-width: 460px;
		background: #ffffff;
	}

	@keyframes pop-in {
		from {
			opacity: 0;
			transform: translateY(10px) scale(0.97);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.start-header {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-bottom: 18px;
		padding-bottom: 16px;
		border-bottom: 1px solid #e2e8f0;
	}

	.hero-mivo {
		width: 64px;
		height: 64px;
		object-fit: contain;
		flex-shrink: 0;
	}

	.header-text {
		min-width: 0;
	}

	.eyebrow {
		display: inline-block;
		font-size: 11.5px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #16a34a;
		margin-bottom: 2px;
	}

	h1 {
		margin: 0;
		font-size: clamp(22px, 5vw, 30px);
		font-weight: 800;
		color: #0f172a;
		line-height: 1.15;
	}

	.subtitle {
		margin: 4px 0 0;
		font-size: 14px;
		color: #475569;
		line-height: 1.4;
	}

	.start-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 18px;
	}

	@media (min-width: 760px) {
		.menu-card {
			padding: 26px;
		}
		.hero-mivo {
			width: 80px;
			height: 80px;
		}
		.start-grid {
			grid-template-columns: 1.2fr 0.95fr;
			gap: 24px;
			align-items: start;
		}
	}

	.section-heading {
		margin: 0 0 10px;
		font-size: 13px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #64748b;
	}

	.station-list {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.rules-col {
		background: #ffffff;
		border: 1.5px solid #e2e8f0;
		border-radius: 18px;
		padding: 16px;
	}

	.rules-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.rules-list li {
		display: flex;
		align-items: flex-start;
		gap: 12px;
	}

	.rule-icon {
		width: 34px;
		height: 34px;
		border-radius: 10px;
		background: #f1f5f9;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 18px;
		flex-shrink: 0;
	}

	.rules-list strong {
		display: block;
		font-size: 14px;
		color: #0f172a;
		margin-bottom: 2px;
	}

	.rules-list p {
		margin: 0;
		font-size: 13px;
		line-height: 1.4;
		color: #475569;
	}

	/* End Screen */
	.end-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.end-hero {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 8px;
	}

	.end-mivo {
		width: 112px;
		height: 112px;
		object-fit: contain;
	}

	.record-badge {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		margin-top: 4px;
		padding: 5px 12px;
		border-radius: 999px;
		background: #fef3c7;
		color: #92400e;
		font-size: 13px;
		font-weight: 800;
		border: 1px solid #fcd34d;
	}

	.end-title {
		color: #16a34a;
		font-size: 30px;
		margin-top: 4px;
	}

	.end-station {
		margin: 4px 0 12px;
		font-size: 15px;
		color: #475569;
	}

	.end-stars {
		display: flex;
		gap: 6px;
		font-size: 34px;
		line-height: 1;
		margin-bottom: 8px;
	}

	.next-star-hint {
		margin: 0 0 16px;
		font-size: 13.5px;
		color: #64748b;
		line-height: 1.35;
	}

	.next-star-hint strong {
		color: #0f172a;
	}

	.next-star-hint.perfect {
		color: #15803d;
		font-weight: 700;
	}

	.end-star {
		color: #e2e8f0;
	}

	.end-star.filled {
		color: #eab308;
		animation: star-pop 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	@keyframes star-pop {
		from {
			opacity: 0;
			transform: scale(0.4);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	.stats-grid {
		width: 100%;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 10px;
		margin-bottom: 20px;
	}

	.stat-box {
		background: #f8fafc;
		border: 1px solid #e2e8f0;
		border-radius: 14px;
		padding: 12px 10px;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}

	.stat-label {
		font-size: 12px;
		font-weight: 600;
		color: #64748b;
	}

	.stat-value {
		font-size: 20px;
		font-weight: 800;
		color: #0f172a;
		font-variant-numeric: tabular-nums;
	}

	.end-actions {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	@media (min-width: 440px) {
		.end-actions {
			flex-direction: row;
		}
	}

	.action-btn {
		flex: 1;
		min-height: 52px;
		padding: 12px 18px;
		border-radius: 14px;
		border: none;
		font-family: inherit;
		font-size: 16px;
		font-weight: 700;
		cursor: pointer;
		transition: transform 0.1s ease, filter 0.15s ease;
		-webkit-tap-highlight-color: transparent;
	}

	.action-btn:active {
		transform: scale(0.97);
	}

	.action-btn.primary {
		background: #2563eb;
		color: #ffffff;
		box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
	}

	.action-btn.primary:hover {
		filter: brightness(1.06);
	}

	.action-btn.secondary {
		background: #e2e8f0;
		color: #1e293b;
	}

	.action-btn.secondary:hover {
		background: #cbd5e1;
	}
</style>
