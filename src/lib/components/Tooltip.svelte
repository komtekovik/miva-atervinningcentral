<script lang="ts">
	import {
		closeInspection,
		dispatchCarToContainer,
		game,
		getCategoryById
	} from '$lib/game.svelte';
	import type { Component } from 'svelte';
	import TrashIcon from './TrashIcon.svelte';

	interface Props {
		stageWidth: number;
		stageHeight: number;
		viewBox: { x: number; y: number; w: number; h: number };
	}

	let { stageWidth, stageHeight, viewBox }: Props = $props();

	function resolveIconComponent(raw: unknown): Component<Record<string, unknown>> {
		const mod = raw as { default?: Component<Record<string, unknown>> };
		return (mod?.default ?? raw) as Component<Record<string, unknown>>;
	}

	function getTooltipData(iconId: string) {
		const category = getCategoryById(iconId);
		return {
			title: category?.title || 'Okänd',
			description: category?.description || '',
			note: category?.note || '',
			color: category?.color || '#1e3c72'
		};
	}

	// Desktop hover tooltip coordinates, safely clamped inside stage bounds
	let hoverInfo = $derived.by(() => {
		if (
			game.activeTooltipIndex === null ||
			game.inspectedIconIndex !== null ||
			stageWidth <= 0 ||
			stageHeight <= 0
		) {
			return null;
		}
		const icon = game.mapIcons[game.activeTooltipIndex];
		if (!icon) return null;

		const cx = ((icon.x + icon.w / 2 - viewBox.x) / viewBox.w) * stageWidth;
		const cy = ((icon.y + icon.h / 2 - viewBox.y) / viewBox.h) * stageHeight;

		const cardWidth = Math.min(310, stageWidth - 24);
		const halfW = cardWidth / 2;
		const clampedLeft = Math.max(halfW + 12, Math.min(stageWidth - halfW - 12, cx));
		const showAbove = cy > stageHeight * 0.52;
		const topPx = showAbove ? Math.max(12, cy - 26) : Math.min(stageHeight - 12, cy + 26);

		return {
			icon,
			data: getTooltipData(icon.id),
			IconComponent: resolveIconComponent(icon.component),
			left: clampedLeft,
			top: topPx,
			width: cardWidth,
			showAbove
		};
	});

	// Interactive container info sheet (opened via Info mode, long-press, or tapping WC)
	let inspectInfo = $derived.by(() => {
		if (game.inspectedIconIndex === null) return null;
		const icon = game.mapIcons[game.inspectedIconIndex];
		if (!icon) return null;

		const cy = stageHeight > 0 ? ((icon.y + icon.h / 2 - viewBox.y) / viewBox.h) * stageHeight : 0;
		const placeAtTop = cy > stageHeight * 0.52;

		return {
			index: game.inspectedIconIndex,
			icon,
			data: getTooltipData(icon.id),
			IconComponent: resolveIconComponent(icon.component),
			placeAtTop,
			canDropHere: icon.id !== 'wc' && Boolean(game.currentItem)
		};
	});
</script>

<div class="overlay-layer">
	{#if hoverInfo}
		{@const HoverIcon = hoverInfo.IconComponent}
		<div
			class="hover-tooltip {hoverInfo.showAbove ? 'above' : 'below'}"
			style="left: {hoverInfo.left}px; top: {hoverInfo.top}px; width: {hoverInfo.width}px;"
		>
			<div class="card-header">
				<div class="icon-badge" style="background: {hoverInfo.data.color};">
					<svg viewBox="0 0 {hoverInfo.icon.w} {hoverInfo.icon.h}">
						<HoverIcon x={0} y={0} width={hoverInfo.icon.w} height={hoverInfo.icon.h} />
					</svg>
				</div>
				<h3>{hoverInfo.data.title}</h3>
			</div>
			<p class="card-desc">{hoverInfo.data.description}</p>
			{#if hoverInfo.data.note}
				<p class="card-note">{hoverInfo.data.note}</p>
			{/if}
		</div>
	{/if}

	{#if inspectInfo}
		{@const InspectIcon = inspectInfo.IconComponent}
		<div
			class="inspect-sheet {inspectInfo.placeAtTop ? 'at-top' : 'at-bottom'}"
			role="dialog"
			tabindex="-1"
			aria-label={inspectInfo.data.title}
			onpointerdown={(e) => e.stopPropagation()}
		>
			<div class="sheet-top">
				<div class="card-header">
					<div class="icon-badge" style="background: {inspectInfo.data.color};">
						<svg viewBox="0 0 {inspectInfo.icon.w} {inspectInfo.icon.h}">
							<InspectIcon x={0} y={0} width={inspectInfo.icon.w} height={inspectInfo.icon.h} />
						</svg>
					</div>
					<h3>{inspectInfo.data.title}</h3>
				</div>
				<button
					type="button"
					class="close-btn"
					onclick={closeInspection}
					aria-label="Stäng information"
				>
					<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
						<path d="M18 6L6 18M6 6l12 12" />
					</svg>
				</button>
			</div>

			<div class="sheet-body">
				<p class="card-desc">{inspectInfo.data.description}</p>
				{#if inspectInfo.data.note}
					<p class="card-note">{inspectInfo.data.note}</p>
				{/if}
			</div>

			{#if inspectInfo.canDropHere && game.activeTrailerItems.length > 0}
				<button
					type="button"
					class="drop-here-btn"
					disabled={game.isWrongDrop || game.isTossing}
					onclick={() => dispatchCarToContainer(inspectInfo.index)}
				>
					<span class="btn-emoji">
						{#each game.activeTrailerItems as { slotIndex, item } (slotIndex)}
							<TrashIcon iconId={item.iconId} broken={item.broken} size={22} />
						{/each}
					</span>
					{#if game.activeTrailerItems.length === 1}
						<span>Kör hit & släng <strong>{game.activeTrailerItems[0].item.name}</strong></span>
					{:else}
						<span>Kör hit & släng passande skräp</span>
					{/if}
				</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.overlay-layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 27;
	}

	.hover-tooltip {
		position: absolute;
		pointer-events: none;
		background: rgba(255, 255, 255, 0.98);
		border: 1px solid #e2e8f0;
		border-radius: 16px;
		padding: 14px 16px;
		box-shadow: 0 12px 30px rgba(15, 23, 42, 0.18);
		display: flex;
		flex-direction: column;
		gap: 8px;
		box-sizing: border-box;
	}

	.hover-tooltip.above {
		transform: translate(-50%, -100%);
	}

	.hover-tooltip.below {
		transform: translate(-50%, 0);
	}

	.inspect-sheet {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		width: min(390px, calc(100% - 20px));
		max-height: min(56%, 320px);
		pointer-events: auto;
		background: rgba(255, 255, 255, 0.98);
		border: 1.5px solid #cbd5e1;
		border-radius: 18px;
		padding: 14px 16px;
		box-shadow: 0 16px 38px rgba(15, 23, 42, 0.24);
		display: flex;
		flex-direction: column;
		gap: 10px;
		box-sizing: border-box;
		animation: sheet-in 0.16s ease-out;
	}

	.inspect-sheet.at-top {
		top: 10px;
	}

	.inspect-sheet.at-bottom {
		bottom: 14px;
	}

	@keyframes sheet-in {
		from {
			opacity: 0;
			transform: translateX(-50%) scale(0.96);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) scale(1);
		}
	}

	.sheet-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.card-header {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.card-header h3 {
		margin: 0;
		font-size: 16px;
		font-weight: 700;
		color: #0f172a;
		line-height: 1.25;
	}

	.icon-badge {
		width: 38px;
		height: 38px;
		border-radius: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		padding: 4px;
		box-sizing: border-box;
	}

	.icon-badge svg {
		width: 100%;
		height: 100%;
	}

	.close-btn {
		width: 38px;
		height: 38px;
		border: none;
		border-radius: 10px;
		background: #f1f5f9;
		color: #334155;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		flex-shrink: 0;
		-webkit-tap-highlight-color: transparent;
	}

	.close-btn:active {
		background: #e2e8f0;
		transform: scale(0.94);
	}

	.sheet-body {
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-right: 2px;
	}

	.card-desc {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.45;
		color: #334155;
	}

	.card-note {
		margin: 0;
		font-size: 12.5px;
		line-height: 1.4;
		color: #475569;
		background: #f8fafc;
		border-left: 3px solid #cbd5e1;
		padding: 6px 10px;
		border-radius: 0 8px 8px 0;
	}

	.drop-here-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		width: 100%;
		min-height: 46px;
		padding: 10px 14px;
		border: none;
		border-radius: 12px;
		background: #16a34a;
		color: #ffffff;
		font-family: inherit;
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
		box-shadow: 0 4px 12px rgba(22, 163, 74, 0.28);
		transition: background 0.15s ease, transform 0.1s ease;
		-webkit-tap-highlight-color: transparent;
	}

	.drop-here-btn:hover:not(:disabled) {
		background: #15803d;
	}

	.drop-here-btn:active:not(:disabled) {
		transform: scale(0.98);
	}

	.drop-here-btn:disabled {
		background: #94a3b8;
		box-shadow: none;
		cursor: not-allowed;
	}

	.btn-emoji {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		line-height: 1;
	}
</style>
