<script lang="ts">
	import { game, selectTrailerSlot, triggerHint } from '$lib/game.svelte';
	import { config } from '$lib/config';
	import TrashIcon from './TrashIcon.svelte';

	interface Props {
		stageWidth: number;
		stageHeight: number;
		viewBox: { x: number; y: number; w: number; h: number };
	}

	let { stageWidth, stageHeight, viewBox }: Props = $props();

	let activeItems = $derived(game.activeTrailerItems);
	let isMirrored = $derived(game.currentMapId === 'bredbyn');

	// Project Mivo's position for his warm speech bubble and friendly "Tips" tag at his feet
	let mivoLayout = $derived.by(() => {
		const hp = config.hintPos[game.currentMapId];
		const mivoCenterPxX = ((hp.x - viewBox.x) / viewBox.w) * stageWidth;
		const mivoCenterPxY = ((hp.y - viewBox.y) / viewBox.h) * stageHeight;
		const mivoFeetPxY = ((hp.y + config.hint.height * 0.48 - viewBox.y) / viewBox.h) * stageHeight;

		const isMivoVisible =
			mivoCenterPxX >= -20 &&
			mivoCenterPxX <= stageWidth + 20 &&
			mivoCenterPxY >= -20 &&
			mivoCenterPxY <= stageHeight + 20;

		const anchorSvgX = isMirrored ? hp.x + config.hint.width * 0.44 : hp.x - config.hint.width * 0.44;
		const anchorSvgY = hp.y - config.hint.height * 0.28;

		const px = ((anchorSvgX - viewBox.x) / viewBox.w) * stageWidth;
		const py = ((anchorSvgY - viewBox.y) / viewBox.h) * stageHeight;

		const maxW = Math.min(250, Math.max(165, stageWidth * 0.58));
		const clampedTop = Math.max(14, Math.min(stageHeight - 88, py));
		const tagLeft = Math.max(46, Math.min(stageWidth - 46, mivoCenterPxX));
		const tagTop = Math.max(24, Math.min(stageHeight - 16, mivoFeetPxY));

		if (isMirrored) {
			const left = Math.max(12, Math.min(stageWidth - maxW - 12, px + 8));
			return { side: 'right' as const, x: left, y: clampedTop, maxW, isMivoVisible, tagLeft, tagTop };
		} else {
			const right = Math.max(12, Math.min(stageWidth - maxW - 12, stageWidth - px + 8));
			return { side: 'left' as const, x: right, y: clampedTop, maxW, isMivoVisible, tagLeft, tagTop };
		}
	});

	let bubbleVisible = $derived(
		game.inspectedIconIndex === null &&
			(game.showBubble && (mivoLayout.isMivoVisible || game.messageTone !== 'neutral'))
	);

	let nudgeMivo = $derived(game.wrongDropsOnCurrentItem >= 2 && !game.hintUsedForCurrentItem);
</script>

<div class="hud-overlay" aria-label="Aktuellt skräp och Mivo">
	<!-- Clean 2-item cargo card pinned in the open bottom corner opposite Mivo so containers are never covered -->
	{#if activeItems.length > 0}
		<div
			class="cargo-badge {isMirrored ? 'corner-right' : 'corner-left'} {game.isWrongDrop ? 'is-wrong' : ''}"
			role="group"
			aria-label="I släpvagnen"
			onpointerdown={(e) => e.stopPropagation()}
		>
			<div class="cargo-header">
				<span class="cargo-caption">I släpvagnen</span>
			</div>
			<div class="cargo-list">
				{#each activeItems as { slotIndex, item } (slotIndex)}
					{#key game.slotSeq[slotIndex]}
						<button
							type="button"
							class="cargo-row {game.hintedSlotIndex === slotIndex ? 'is-hinted' : ''} {game.tossingSlotIndex === slotIndex ? 'is-tossing' : ''}"
							onclick={() => selectTrailerSlot(slotIndex)}
							aria-label="{item.name} på släpvagnen"
						>
							<span class="trash-icon-wrap" aria-hidden="true">
								<TrashIcon iconId={item.iconId} broken={item.broken} size={32} />
							</span>
							<span class="trash-name">{item.name}</span>
						</button>
					{/key}
				{/each}
			</div>
		</div>
	{/if}

	<!-- Info-mode reminder banner when toggled on -->
	{#if game.infoMode && game.inspectedIconIndex === null}
		<div class="mode-pill" role="status">
			<span>ℹ️ Tryck på en container för att läsa mer</span>
		</div>
	{/if}

	<!-- Friendly interactive "Fråga Mivo" pill right by Mivo's feet (or docked when zoomed away) -->
	{#if mivoLayout.isMivoVisible}
		<button
			type="button"
			class="mivo-feet-pill {nudgeMivo ? 'is-nudging' : ''} {game.messageTone === 'hint' ? 'is-active' : ''}"
			style="left: {mivoLayout.tagLeft}px; top: {mivoLayout.tagTop}px;"
			onclick={() => triggerHint()}
			onpointerdown={(e) => e.stopPropagation()}
			aria-label="Fråga Mivo om tips"
		>
			💬 Fråga Mivo
		</button>
	{:else}
		<button
			type="button"
			class="floating-hint-btn {isMirrored ? 'corner-left' : 'corner-right'} {nudgeMivo ? 'is-nudging' : ''}"
			onclick={() => triggerHint()}
			onpointerdown={(e) => e.stopPropagation()}
			aria-label="Fråga Mivo om tips"
		>
			💬 Fråga Mivo
		</button>
	{/if}

	<!-- Warm, friendly Mivo speech bubble -->
	{#if bubbleVisible}
		{#key game.message}
			<div
				class="mivo-bubble side-{mivoLayout.side} tone-{game.messageTone}"
				style="{mivoLayout.side === 'left' ? `right: ${mivoLayout.x}px;` : `left: ${mivoLayout.x}px;`} top: {mivoLayout.y}px; max-width: {mivoLayout.maxW}px;"
				role="status"
				aria-live="polite"
			>
				<span class="bubble-text">{game.message}</span>
				{#if mivoLayout.isMivoVisible}
					<span class="bubble-tail" aria-hidden="true"></span>
				{/if}
			</div>
		{/key}
	{/if}
</div>

<style>
	.hud-overlay {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 22;
	}

	.cargo-badge {
		position: absolute;
		bottom: max(12px, env(safe-area-inset-bottom));
		pointer-events: auto;
		display: flex;
		flex-direction: column;
		gap: 5px;
		max-width: min(238px, calc(100% - 142px));
		padding: 8px 10px;
		background: rgba(255, 255, 255, 0.96);
		border: 2px solid #cbd5e1;
		border-radius: 16px;
		box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);
		user-select: none;
		transition: border-color 0.14s ease, box-shadow 0.14s ease;
	}

	.cargo-badge.corner-left {
		left: max(10px, env(safe-area-inset-left));
	}

	.cargo-badge.corner-right {
		right: max(10px, env(safe-area-inset-right));
	}

	.cargo-badge.is-wrong {
		border-color: #f87171;
		box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.25);
		animation: badge-shake 0.45s ease-in-out;
	}

	.cargo-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 2px;
	}

	.cargo-list {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.cargo-row {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
		padding: 4px 8px 4px 4px;
		border: 1.5px solid transparent;
		border-radius: 12px;
		background: #f8fafc;
		text-align: left;
		font-family: inherit;
		cursor: pointer;
		transition: background-color 0.14s ease, border-color 0.14s ease, opacity 0.14s ease;
		animation: badge-pop 0.26s cubic-bezier(0.22, 1, 0.36, 1);
		-webkit-tap-highlight-color: transparent;
	}

	.cargo-row:hover {
		background: #f1f5f9;
	}

	.cargo-row.is-hinted {
		background: #f0f9ff;
		border-color: #38bdf8;
		box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
	}

	.cargo-row.is-tossing {
		opacity: 0.35;
	}

	.trash-icon-wrap {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		border-radius: 9px;
		background: #ffffff;
		border: 1px solid #e2e8f0;
		flex-shrink: 0;
	}

	.cargo-caption {
		font-size: 10px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #64748b;
		line-height: 1.1;
	}

	.trash-name {
		font-size: clamp(13px, 3.4vw, 15px);
		font-weight: 800;
		color: #1e293b;
		line-height: 1.15;
		word-break: break-word;
	}

	@keyframes badge-pop {
		0% {
			opacity: 0;
			transform: translateY(8px) scale(0.92);
		}
		100% {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@keyframes badge-shake {
		0%, 100% { transform: translateX(0); }
		20% { transform: translateX(-7px); }
		40% { transform: translateX(7px); }
		60% { transform: translateX(-5px); }
		80% { transform: translateX(5px); }
	}

	.mode-pill {
		position: absolute;
		top: 10px;
		left: 50%;
		transform: translateX(-50%);
		padding: 7px 14px;
		border-radius: 999px;
		background: rgba(37, 99, 235, 0.94);
		color: #ffffff;
		font-size: 13px;
		font-weight: 700;
		white-space: nowrap;
		max-width: calc(100% - 110px);
		overflow: hidden;
		text-overflow: ellipsis;
		box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
	}

	.mivo-feet-pill {
		position: absolute;
		transform: translate(-50%, -40%);
		pointer-events: auto;
		padding: 5px 12px;
		border-radius: 999px;
		border: 1.5px solid #bae6fd;
		background: rgba(240, 249, 255, 0.96);
		color: #0369a1;
		font-family: inherit;
		font-size: 12px;
		font-weight: 800;
		white-space: nowrap;
		cursor: pointer;
		box-shadow: 0 4px 12px rgba(14, 165, 233, 0.16);
		transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
		-webkit-tap-highlight-color: transparent;
	}

	.mivo-feet-pill:hover,
	.mivo-feet-pill.is-active {
		background: #e0f2fe;
		border-color: #38bdf8;
		color: #0c4a6e;
	}

	.mivo-feet-pill:active {
		transform: translate(-50%, -40%) scale(0.94);
	}

	.mivo-feet-pill.is-nudging,
	.floating-hint-btn.is-nudging {
		background: #e0f2fe;
		border-color: #38bdf8;
		color: #0c4a6e;
		animation: gentle-nudge 1.2s ease-in-out infinite;
	}

	@keyframes gentle-nudge {
		0%, 100% { box-shadow: 0 4px 12px rgba(56, 189, 248, 0.22); }
		50% { box-shadow: 0 0 0 6px rgba(56, 189, 248, 0.25), 0 6px 16px rgba(14, 165, 233, 0.3); }
	}

	.floating-hint-btn {
		position: absolute;
		bottom: max(12px, env(safe-area-inset-bottom));
		pointer-events: auto;
		min-height: 44px;
		padding: 0 14px;
		border-radius: 999px;
		border: 1.5px solid #7dd3fc;
		background: #f0f9ff;
		color: #0369a1;
		font-family: inherit;
		font-size: 13.5px;
		font-weight: 800;
		cursor: pointer;
		box-shadow: 0 6px 16px rgba(14, 165, 233, 0.18);
		-webkit-tap-highlight-color: transparent;
	}

	.floating-hint-btn.corner-right {
		right: max(12px, env(safe-area-inset-right));
	}

	.floating-hint-btn.corner-left {
		left: max(12px, env(safe-area-inset-left));
	}

	/* Warm, soft, storybook-style Mivo speech bubble */
	.mivo-bubble {
		position: absolute;
		transform: translateY(-50%);
		padding: 10px 15px;
		border-radius: 18px;
		border: 2px solid #cbd5e1;
		background: rgba(255, 255, 255, 0.98);
		color: #1e293b;
		font-size: 13.5px;
		font-weight: 700;
		line-height: 1.35;
		box-shadow: 0 10px 26px rgba(15, 23, 42, 0.14);
		pointer-events: none;
		z-index: 24;
		animation: bubble-in 0.24s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.mivo-bubble.tone-success {
		background: #ecfdf5;
		border-color: #34d399;
		color: #065f46;
	}

	.mivo-bubble.tone-error {
		background: #f8fafc;
		border-color: #cbd5e1;
		color: #334155;
	}

	.mivo-bubble.tone-hint {
		background: #f0f9ff;
		border-color: #7dd3fc;
		color: #0c4a6e;
	}

	.bubble-text {
		display: block;
	}

	.bubble-tail {
		position: absolute;
		top: 50%;
		width: 12px;
		height: 12px;
		background: inherit;
		border-color: inherit;
	}

	.mivo-bubble.side-left .bubble-tail {
		right: -7px;
		border-right: 2px solid;
		border-top: 2px solid;
		transform: translateY(-50%) rotate(45deg);
	}

	.mivo-bubble.side-right .bubble-tail {
		left: -7px;
		border-left: 2px solid;
		border-bottom: 2px solid;
		transform: translateY(-50%) rotate(45deg);
	}

	@keyframes bubble-in {
		from {
			opacity: 0;
			transform: translateY(-42%) scale(0.9);
		}
		to {
			opacity: 1;
			transform: translateY(-50%) scale(1);
		}
	}
</style>
