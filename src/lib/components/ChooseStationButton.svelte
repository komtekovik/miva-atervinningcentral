<script lang="ts">
	import { formatTime, getStars } from '$lib/config';

	interface Props {
		color: string;
		label: string;
		containerCount: number;
		bestTime: number | null;
		isHard?: boolean;
		onclick: () => void;
	}

	let { color, label, containerCount, bestTime, isHard = false, onclick }: Props = $props();

	let stars = $derived(getStars(bestTime, isHard));
</script>

<button type="button" class="station-card" style="--accent: {color};" {onclick}>
	<div class="accent-bar" aria-hidden="true"></div>

	<div class="card-main">
		<div class="title-row">
			<span class="station-title">{label}</span>
			{#if isHard}
				<span class="hard-badge">Extra svår</span>
			{/if}
		</div>
		<div class="sub-row">
			<span class="stars" aria-label={bestTime !== null ? `${stars} av 5 stjärnor` : 'Inga stjärnor ännu'}>
				{#each [1, 2, 3, 4, 5] as n (n)}
					<span class="star {n <= stars ? 'filled' : ''}">★</span>
				{/each}
			</span>
			<span class="count-pill">{containerCount} stationer</span>
		</div>
	</div>

	<div class="card-right">
		{#if bestTime !== null}
			<span class="time-label">Bästa tid</span>
			<span class="time-value">{formatTime(bestTime)}</span>
		{:else}
			<span class="play-cta">Spela</span>
		{/if}
		<svg class="chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<path d="M9 18l6-6-6-6" />
		</svg>
	</div>
</button>

<style>
	.station-card {
		position: relative;
		width: 100%;
		min-height: 68px;
		padding: 12px 14px 12px 18px;
		border: 1.5px solid #e2e8f0;
		border-radius: 16px;
		background: #ffffff;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		cursor: pointer;
		text-align: left;
		font-family: inherit;
		overflow: hidden;
		box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
		transition: transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease;
		-webkit-tap-highlight-color: transparent;
	}

	.station-card:hover {
		border-color: var(--accent);
		box-shadow: 0 6px 16px rgba(15, 23, 42, 0.1);
		transform: translateY(-1px);
	}

	.station-card:active {
		transform: scale(0.98);
		background: #f8fafc;
	}

	.accent-bar {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 7px;
		background: var(--accent);
	}

	.card-main {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.station-title {
		font-size: 18px;
		font-weight: 800;
		color: #0f172a;
		line-height: 1.2;
	}

	.hard-badge {
		display: inline-flex;
		align-items: center;
		padding: 2px 8px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--accent) 16%, white);
		color: var(--accent);
		font-size: 11.5px;
		font-weight: 700;
	}

	.sub-row {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.stars {
		display: inline-flex;
		gap: 1px;
		font-size: 15px;
		line-height: 1;
	}

	.star {
		color: #cbd5e1;
	}

	.star.filled {
		color: #eab308;
	}

	.count-pill {
		font-size: 12px;
		color: #64748b;
		font-weight: 500;
	}

	.card-right {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-shrink: 0;
	}

	.time-label {
		display: none;
	}

	.time-value {
		font-size: 14px;
		font-weight: 700;
		color: #0f172a;
		background: #f1f5f9;
		padding: 5px 10px;
		border-radius: 10px;
		font-variant-numeric: tabular-nums;
	}

	.play-cta {
		font-size: 13.5px;
		font-weight: 700;
		color: #ffffff;
		background: var(--accent);
		padding: 6px 12px;
		border-radius: 10px;
	}

	.chevron {
		color: #94a3b8;
	}

	@media (min-width: 520px) {
		.time-label {
			display: inline;
			font-size: 12px;
			color: #64748b;
		}
	}
</style>
