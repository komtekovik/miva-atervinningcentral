<script lang="ts">
	import { game, goToStart, toggleInfoMode, toggleSound } from '$lib/game.svelte';
	import { formatTime } from '$lib/config';

	let progressPercent = $derived(
		game.trashItems.length > 0 ? Math.min(100, (game.currentIndex / game.trashItems.length) * 100) : 0
	);
</script>

<header class="top-bar">
	<button
		type="button"
		class="icon-btn back-btn"
		onclick={goToStart}
		aria-label="Tillbaka till stationsval"
	>
		<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<path d="M15 18l-6-6 6-6" />
		</svg>
		<span class="back-label">Stationer</span>
	</button>

	<div class="center-info">
		<div class="station-row">
			<span class="station-dot" style="background: {game.stationMeta.color};"></span>
			<span class="station-name">{game.stationMeta.name}</span>
			<span class="divider">•</span>
			{#key game.extraItemPulseSeq}
				<span class="item-count {game.extraItemPulseSeq > 0 ? 'extra-pulse' : ''}" aria-label="Framsteg">
					{Math.min(game.currentIndex + 1, game.trashItems.length)} / {game.trashItems.length}
				</span>
			{/key}
		</div>
		<div class="progress-track" role="progressbar" aria-valuenow={game.currentIndex} aria-valuemin={0} aria-valuemax={game.trashItems.length}>
			<div class="progress-fill" style="width: {progressPercent}%; background: {game.stationMeta.color};"></div>
		</div>
	</div>

	<div class="right-controls">
		<div class="timer-pill" aria-label="Tid">
			<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<circle cx="12" cy="13" r="8" />
				<path d="M12 9v4l2.5 2.5" />
				<path d="M9 2h6" />
			</svg>
			<span>{formatTime(game.timeElapsed)}</span>
		</div>

		<button
			type="button"
			class="icon-btn square-btn {game.infoMode ? 'is-active' : ''}"
			onclick={toggleInfoMode}
			aria-pressed={game.infoMode}
			aria-label={game.infoMode ? 'Avsluta infoläge' : 'Läs om containrar'}
			title="Läs om containrar"
		>
			<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<circle cx="12" cy="12" r="9" />
				<path d="M12 16v-4" />
				<path d="M12 8h.01" />
			</svg>
		</button>

		<button
			type="button"
			class="icon-btn square-btn"
			onclick={toggleSound}
			aria-label={game.soundEnabled ? 'Stäng av ljud' : 'Slå på ljud'}
			title={game.soundEnabled ? 'Stäng av ljud' : 'Slå på ljud'}
		>
			{#if game.soundEnabled}
				<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
					<path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
					<path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
				</svg>
			{:else}
				<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
					<line x1="23" y1="9" x2="17" y2="15" />
					<line x1="17" y1="9" x2="23" y2="15" />
				</svg>
			{/if}
		</button>
	</div>
</header>

<style>
	.top-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) 8px max(10px, env(safe-area-inset-left));
		background: #ffffff;
		border-bottom: 1px solid #e2e8f0;
		box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
		z-index: 30;
		flex-shrink: 0;
		user-select: none;
	}

	.icon-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		min-width: 40px;
		min-height: 40px;
		padding: 0 10px;
		border: 1.5px solid #e2e8f0;
		border-radius: 12px;
		background: #f8fafc;
		color: #1e293b;
		font-family: inherit;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.15s ease, transform 0.1s ease, border-color 0.15s ease, color 0.15s ease;
		-webkit-tap-highlight-color: transparent;
	}

	.icon-btn:hover {
		background: #f1f5f9;
		border-color: #cbd5e1;
	}

	.icon-btn:active {
		transform: scale(0.95);
		background: #e2e8f0;
	}

	.icon-btn.is-active {
		background: #2563eb;
		border-color: #2563eb;
		color: #ffffff;
	}

	.square-btn {
		padding: 0;
		width: 40px;
	}

	.back-label {
		display: none;
	}

	@media (min-width: 520px) {
		.back-label {
			display: inline;
		}
	}

	.center-info {
		flex: 1;
		min-width: 0;
		max-width: 280px;
		display: flex;
		flex-direction: column;
		gap: 5px;
		align-items: center;
	}

	.station-row {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 14px;
		font-weight: 700;
		color: #1e293b;
		white-space: nowrap;
	}

	.station-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.divider {
		color: #94a3b8;
		font-weight: 400;
	}

	.item-count {
		color: #475569;
		font-variant-numeric: tabular-nums;
		padding: 1px 5px;
		border-radius: 6px;
	}

	.item-count.extra-pulse {
		animation: count-bump 0.65s ease-out;
	}

	@keyframes count-bump {
		0% {
			background: #e0f2fe;
			color: #0369a1;
			transform: scale(1.12);
		}
		100% {
			background: transparent;
			color: #475569;
			transform: scale(1);
		}
	}

	.progress-track {
		width: 100%;
		height: 6px;
		background: #e2e8f0;
		border-radius: 999px;
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		border-radius: 999px;
		transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.right-controls {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-shrink: 0;
	}

	.timer-pill {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		height: 40px;
		padding: 0 10px;
		border-radius: 12px;
		background: #f1f5f9;
		color: #0f172a;
		font-size: 14px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
</style>
