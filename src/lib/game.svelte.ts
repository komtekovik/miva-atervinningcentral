import { allTrashItems } from './trash-items';
import { categories } from './data/categories';
import { mapIcons as maIcons } from './svg/må/map-icons';
import { mapIcons as bjastaIcons } from './svg/bjästa/map-icons';
import { mapIcons as bjornaIcons } from './svg/björna/map-icons';
import { mapIcons as husumIcons } from './svg/husum/map-icons';
import { mapIcons as bredbynIcons } from './svg/bredbyn/map-icons';
import { config, stationMap } from './config';
import { playCorrect, playHint, playTargetSelect, playToss, playVictory, playWrong } from './sound';
import type { DropFeedback, MapItem, MessageTone, StationId, TrashItem } from './types';

export const mapRegistry: Record<StationId, MapItem[]> = {
	må: maIcons,
	bjästa: bjastaIcons,
	björna: bjornaIcons,
	husum: husumIcons,
	bredbyn: bredbynIcons
};

const categoryLookup = new Map(categories.map((c) => [c.id, c]));

export function getCategoryById(id: string) {
	return categoryLookup.get(id);
}

function safeGetStorage(key: string): string | null {
	if (typeof window === 'undefined') return null;
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function safeSetStorage(key: string, value: string) {
	if (typeof window === 'undefined') return;
	try {
		localStorage.setItem(key, value);
	} catch {
		// Ignore storage errors in restricted contexts
	}
}

function readBestTime(id: StationId): number | null {
	const raw = safeGetStorage(`best_time_${id}`);
	if (!raw) return null;
	const parsed = parseInt(raw, 10);
	return Number.isFinite(parsed) ? parsed : null;
}

function readSoundPreference(): boolean {
	const raw = safeGetStorage('miva_sound_enabled');
	return raw === null ? true : raw === 'true';
}

export const game = $state({
	status: 'start' as 'start' | 'playing' | 'end',
	currentMapId: 'må' as StationId,
	currentIndex: 0,
	timeElapsed: 0,
	message: 'Hej! Tryck på rätt container så kör vi dit! 🚗',
	messageTone: 'neutral' as MessageTone,
	showBubble: true,
	trashItems: [] as TrashItem[],
	trailerSlots: [null, null] as [TrashItem | null, TrashItem | null],
	slotSeq: [0, 0] as [number, number],
	selectedSlotIndex: 0 as 0 | 1,
	hintUsedForSlots: [false, false] as [boolean, boolean],
	hintedSlotIndex: null as number | null,
	tossingSlotIndex: null as number | null,
	nextQueueIndex: 0,
	isWrongDrop: false,
	wrongDropsOnCurrentItem: 0,
	extraItemPulseSeq: 0,
	mivoBounceSeq: 0,
	infoMode: false,
	pendingContainerIndex: null as number | null,
	isTossing: false,
	highlightedContainerIndices: [] as number[],
	hoveredIconIndex: null as number | null,
	activeTooltipIndex: null as number | null,
	inspectedIconIndex: null as number | null,
	correctContainerIndex: null as number | null,
	wrongDrops: 0,
	hintsUsed: 0,
	isNewBest: false,
	soundEnabled: readSoundPreference(),
	dropFeedback: null as DropFeedback | null,
	cameraFocusSeq: 0,
	cameraFocusTarget: null as { x: number; y: number } | null,
	bestTimes: {
		må: readBestTime('må'),
		bjästa: readBestTime('bjästa'),
		björna: readBestTime('björna'),
		husum: readBestTime('husum'),
		bredbyn: readBestTime('bredbyn')
	} as Record<StationId, number | null>,

	get stationMeta() {
		return stationMap[this.currentMapId];
	},
	get activeTrailerItems(): Array<{ slotIndex: 0 | 1; item: TrashItem }> {
		const list: Array<{ slotIndex: 0 | 1; item: TrashItem }> = [];
		if (this.trailerSlots[0]) list.push({ slotIndex: 0, item: this.trailerSlots[0] });
		if (this.trailerSlots[1]) list.push({ slotIndex: 1, item: this.trailerSlots[1] });
		return list;
	},
	get currentItem(): TrashItem | undefined {
		return (
			this.trailerSlots[this.selectedSlotIndex] ??
			this.trailerSlots[0] ??
			this.trailerSlots[1] ??
			undefined
		);
	},
	get hintUsedForCurrentItem(): boolean {
		return this.hintUsedForSlots[this.selectedSlotIndex];
	},
	get mapIcons(): MapItem[] {
		return mapRegistry[this.currentMapId];
	},
	get sortedMapIcons() {
		return this.mapIcons
			.map((icon, originalIndex) => ({ icon, originalIndex }))
			.sort((a, b) => {
				const score = (idx: number) => {
					if (this.pendingContainerIndex === idx) return 4;
					if (this.highlightedContainerIndices.includes(idx)) return 3;
					if (this.correctContainerIndex === idx) return 3;
					if (this.inspectedIconIndex === idx) return 2;
					if (this.hoveredIconIndex === idx) return 1;
					return 0;
				};
				return score(a.originalIndex) - score(b.originalIndex);
			});
	}
});

let timerInterval: ReturnType<typeof setInterval> | null = null;
let hintClearHighlightTimer: ReturnType<typeof setTimeout> | null = null;
let correctDropTimer: ReturnType<typeof setTimeout> | null = null;
let wrongDropTimer: ReturnType<typeof setTimeout> | null = null;
let feedbackTimer: ReturnType<typeof setTimeout> | null = null;
let messageResetTimer: ReturnType<typeof setTimeout> | null = null;
let feedbackSeq = 0;
let availableStationItems: TrashItem[] = [];
let reserveItems: TrashItem[] = [];

function clearAllTimers() {
	if (timerInterval) {
		clearInterval(timerInterval);
		timerInterval = null;
	}
	if (hintClearHighlightTimer) {
		clearTimeout(hintClearHighlightTimer);
		hintClearHighlightTimer = null;
	}
	if (correctDropTimer) {
		clearTimeout(correctDropTimer);
		correctDropTimer = null;
	}
	if (wrongDropTimer) {
		clearTimeout(wrongDropTimer);
		wrongDropTimer = null;
	}
	if (feedbackTimer) {
		clearTimeout(feedbackTimer);
		feedbackTimer = null;
	}
	if (messageResetTimer) {
		clearTimeout(messageResetTimer);
		messageResetTimer = null;
	}
}

export function toggleSound() {
	game.soundEnabled = !game.soundEnabled;
	safeSetStorage('miva_sound_enabled', String(game.soundEnabled));
}

export function toggleInfoMode() {
	game.infoMode = !game.infoMode;
	if (!game.infoMode) {
		game.inspectedIconIndex = null;
	} else {
		setMessage('Tryck på en container för att läsa om den!', 'neutral', 2600);
	}
}

function setMessage(text: string, tone: MessageTone = 'neutral', autoResetMs?: number) {
	if (messageResetTimer) {
		clearTimeout(messageResetTimer);
		messageResetTimer = null;
	}
	game.message = text;
	game.messageTone = tone;
	game.showBubble = true;

	if (autoResetMs) {
		messageResetTimer = setTimeout(() => {
			if (game.status === 'playing' && game.messageTone !== 'hint') {
				game.message = 'Tryck på rätt container så kör vi dit!';
				game.messageTone = 'neutral';
				game.showBubble = false;
			}
			messageResetTimer = null;
		}, autoResetMs);
	}
}

function pickBalancedItems(availableItems: TrashItem[], count: number): TrashItem[] {
	const pool = [...availableItems];
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[pool[i], pool[j]] = [pool[j], pool[i]];
	}

	const picked: TrashItem[] = [];
	const categoryCounts = new Map<string, number>();

	for (const item of pool) {
		if (picked.length >= count) break;
		const used = categoryCounts.get(item.targetId) ?? 0;
		const prev = picked[picked.length - 1];
		if (used >= 2) continue;
		if (prev && prev.targetId === item.targetId) continue;
		picked.push(item);
		categoryCounts.set(item.targetId, used + 1);
	}

	for (const item of pool) {
		if (picked.length >= count) break;
		if (!picked.includes(item)) {
			picked.push(item);
		}
	}

	return picked;
}

export function selectStation(mapId: StationId) {
	game.currentMapId = mapId;
	startGame();
}

export function startGame() {
	clearAllTimers();

	game.status = 'playing';
	game.currentIndex = 0;
	game.timeElapsed = 0;
	game.message = 'Hej! Du har två skräp på släpet – tryck på en container så kör vi dit! 🚗';
	game.messageTone = 'neutral';
	game.showBubble = true;
	game.isWrongDrop = false;
	game.selectedSlotIndex = 0;
	game.hintUsedForSlots = [false, false];
	game.hintedSlotIndex = null;
	game.tossingSlotIndex = null;
	game.wrongDropsOnCurrentItem = 0;
	game.extraItemPulseSeq = 0;
	game.infoMode = false;
	game.pendingContainerIndex = null;
	game.isTossing = false;
	game.highlightedContainerIndices = [];
	game.hoveredIconIndex = null;
	game.activeTooltipIndex = null;
	game.inspectedIconIndex = null;
	game.correctContainerIndex = null;
	game.wrongDrops = 0;
	game.hintsUsed = 0;
	game.isNewBest = false;
	game.dropFeedback = null;
	game.cameraFocusTarget = null;

	messageResetTimer = setTimeout(() => {
		if (game.status === 'playing' && game.messageTone === 'neutral') {
			game.showBubble = false;
		}
		messageResetTimer = null;
	}, 4200);

	const validTargetIds = new Set(game.mapIcons.map((icon) => icon.id));
	availableStationItems = allTrashItems.filter((item) => validTargetIds.has(item.targetId));
	const initialRound = pickBalancedItems(availableStationItems, config.roundLength);
	game.trashItems = initialRound;
	game.trailerSlots = [initialRound[0] ?? null, initialRound[1] ?? null];
	game.slotSeq = [game.slotSeq[0] + 1, game.slotSeq[1] + 1];
	game.nextQueueIndex = Math.min(2, initialRound.length);

	// Build shuffled reserve pool of unused items for +1 extra items when using hints
	const usedSet = new Set(initialRound);
	reserveItems = availableStationItems.filter((item) => !usedSet.has(item));
	for (let i = reserveItems.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[reserveItems[i], reserveItems[j]] = [reserveItems[j], reserveItems[i]];
	}

	timerInterval = setInterval(() => {
		game.timeElapsed++;
	}, 1000);
}

export function stopTimer() {
	if (timerInterval) {
		clearInterval(timerInterval);
		timerInterval = null;
	}
}

export function goToStart() {
	clearAllTimers();
	game.status = 'start';
	game.infoMode = false;
	game.pendingContainerIndex = null;
	game.isTossing = false;
	game.tossingSlotIndex = null;
	game.hintedSlotIndex = null;
	game.hoveredIconIndex = null;
	game.activeTooltipIndex = null;
	game.inspectedIconIndex = null;
	game.highlightedContainerIndices = [];
	game.dropFeedback = null;
}

function appendExtraTrashItem() {
	const lastItem = game.trashItems[game.trashItems.length - 1];
	let extra: TrashItem | undefined;

	if (reserveItems.length > 0) {
		const idx = reserveItems.findIndex((item) => !lastItem || item.targetId !== lastItem.targetId);
		const pickIdx = idx !== -1 ? idx : 0;
		[extra] = reserveItems.splice(pickIdx, 1);
	} else if (availableStationItems.length > 0) {
		const candidates = availableStationItems.filter(
			(item) => !lastItem || item.targetId !== lastItem.targetId
		);
		const pool = candidates.length > 0 ? candidates : availableStationItems;
		extra = pool[Math.floor(Math.random() * pool.length)];
	}

	if (extra) {
		game.trashItems = [...game.trashItems, extra];
		game.extraItemPulseSeq++;
		// If one trailer slot was already empty (end of round), load the newly added item into it!
		if (game.trailerSlots[0] === null && game.nextQueueIndex < game.trashItems.length) {
			game.trailerSlots[0] = game.trashItems[game.nextQueueIndex++];
			game.slotSeq[0]++;
			game.hintUsedForSlots[0] = false;
		} else if (game.trailerSlots[1] === null && game.nextQueueIndex < game.trashItems.length) {
			game.trailerSlots[1] = game.trashItems[game.nextQueueIndex++];
			game.slotSeq[1]++;
			game.hintUsedForSlots[1] = false;
		}
	}
}

export function selectTrailerSlot(slotIndex: 0 | 1) {
	if (game.status !== 'playing') return;
	if (game.trailerSlots[slotIndex]) {
		game.selectedSlotIndex = slotIndex;
	}
}

export function triggerHint(preferredSlot?: 0 | 1) {
	if (game.status !== 'playing') return;

	// Choose which trailer slot to help with:
	// 1. Explicit slot if provided
	// 2. Currently selected slot if not yet hinted
	// 3. The other slot if not yet hinted (so asking Mivo twice helps with the second item too!)
	// 4. Otherwise repeat the selected (or remaining) slot
	const sel = game.selectedSlotIndex;
	const other: 0 | 1 = sel === 0 ? 1 : 0;
	let targetSlot: 0 | 1 | null = null;

	if (preferredSlot !== undefined && game.trailerSlots[preferredSlot]) {
		targetSlot = preferredSlot;
	} else if (game.trailerSlots[sel] && !game.hintUsedForSlots[sel]) {
		targetSlot = sel;
	} else if (game.trailerSlots[other] && !game.hintUsedForSlots[other]) {
		targetSlot = other;
	} else if (game.trailerSlots[sel]) {
		targetSlot = sel;
	} else if (game.trailerSlots[other]) {
		targetSlot = other;
	}

	if (targetSlot === null) return;
	const targetItem = game.trailerSlots[targetSlot];
	if (!targetItem) return;

	game.selectedSlotIndex = targetSlot;
	game.hintedSlotIndex = targetSlot;

	if (!game.hintUsedForSlots[targetSlot]) {
		game.hintsUsed++;
		game.hintUsedForSlots[targetSlot] = true;
		appendExtraTrashItem();
	}

	game.mivoBounceSeq++;
	game.inspectedIconIndex = null;

	setMessage(`${targetItem.name} hör hemma i ${targetItem.category}!`, 'hint');
	playHint(game.soundEnabled);

	const matches = game.mapIcons
		.map((icon, index) => (icon.id === targetItem.targetId ? index : -1))
		.filter((index) => index !== -1);

	game.highlightedContainerIndices = matches;

	if (matches.length > 0) {
		const first = game.mapIcons[matches[0]];
		game.cameraFocusTarget = { x: first.x + first.w / 2, y: first.y + first.h / 2 };
		game.cameraFocusSeq++;
	}

	if (hintClearHighlightTimer) clearTimeout(hintClearHighlightTimer);

	hintClearHighlightTimer = setTimeout(() => {
		game.highlightedContainerIndices = [];
		game.hintedSlotIndex = null;
		if (game.status === 'playing' && game.messageTone === 'hint') {
			game.message = 'Tryck på rätt container så kör vi dit!';
			game.messageTone = 'neutral';
			game.showBubble = false;
		}
		hintClearHighlightTimer = null;
	}, 4500);
}

/**
 * Resolves which of the 2 items on the trailer should be tossed into `containerIndex`.
 * Automatically picks whichever trailer item matches the container (zero extra taps needed!).
 */
export function resolveContainerToss(
	containerIndex: number
): { slotIndex: 0 | 1; item: TrashItem; isMatch: boolean } | null {
	const targetIcon = game.mapIcons[containerIndex];
	if (!targetIcon) return null;

	const sel = game.selectedSlotIndex;
	const other: 0 | 1 = sel === 0 ? 1 : 0;

	const selItem = game.trailerSlots[sel];
	const otherItem = game.trailerSlots[other];

	if (selItem && targetIcon.id === selItem.targetId) {
		return { slotIndex: sel, item: selItem, isMatch: true };
	}
	if (otherItem && targetIcon.id === otherItem.targetId) {
		return { slotIndex: other, item: otherItem, isMatch: true };
	}
	if (selItem) {
		return { slotIndex: sel, item: selItem, isMatch: false };
	}
	if (otherItem) {
		return { slotIndex: other, item: otherItem, isMatch: false };
	}
	return null;
}

/**
 * Selects a container as the car's driving destination to toss a matching trailer item.
 */
export function dispatchCarToContainer(containerIndex: number) {
	if (game.status !== 'playing' || game.isWrongDrop || game.isTossing) return;
	const targetIcon = game.mapIcons[containerIndex];
	if (!targetIcon) return;

	// Kund-WC is informational only — open its info sheet instead of tossing trash in the restroom
	if (targetIcon.id === 'wc') {
		inspectContainer(containerIndex);
		return;
	}

	game.inspectedIconIndex = null;
	game.activeTooltipIndex = null;
	game.infoMode = false;
	game.pendingContainerIndex = containerIndex;
	playTargetSelect(game.soundEnabled);
}

export function notifyTossStarted(slotIndex: 0 | 1) {
	game.isTossing = true;
	game.tossingSlotIndex = slotIndex;
	playToss(game.soundEnabled);
}

export function completeContainerDrop(containerIndex: number, tossedSlotIndex?: 0 | 1): boolean {
	game.isTossing = false;
	game.tossingSlotIndex = null;
	game.pendingContainerIndex = null;

	if (game.status !== 'playing') return false;
	const targetIcon = game.mapIcons[containerIndex];
	if (!targetIcon) return false;

	const resolved =
		tossedSlotIndex !== undefined && game.trailerSlots[tossedSlotIndex]
			? {
					slotIndex: tossedSlotIndex,
					item: game.trailerSlots[tossedSlotIndex]!,
					isMatch: targetIcon.id === game.trailerSlots[tossedSlotIndex]!.targetId
				}
			: resolveContainerToss(containerIndex);

	if (!resolved) return false;

	const { slotIndex, isMatch } = resolved;
	const centerX = targetIcon.x + targetIcon.w / 2;
	const centerY = targetIcon.y + targetIcon.h / 2;
	const targetCat = getCategoryById(targetIcon.id);

	if (isMatch) {
		const usedHint = game.hintUsedForSlots[slotIndex];

		// Clear highlight if it belonged to this slot (or if the other slot isn't hinted)
		if (game.hintedSlotIndex === slotIndex || game.hintedSlotIndex === null) {
			game.highlightedContainerIndices = [];
			game.hintedSlotIndex = null;
			if (hintClearHighlightTimer) {
				clearTimeout(hintClearHighlightTimer);
				hintClearHighlightTimer = null;
			}
		}

		game.inspectedIconIndex = null;
		game.activeTooltipIndex = null;

		// Only show celebratory container pulse & floating feedback when solved without hint
		if (!usedHint) {
			game.correctContainerIndex = containerIndex;
			game.dropFeedback = {
				id: ++feedbackSeq,
				x: centerX,
				y: centerY,
				type: 'correct',
				label: 'Snyggt! ✓'
			};

			if (feedbackTimer) clearTimeout(feedbackTimer);
			feedbackTimer = setTimeout(() => {
				game.dropFeedback = null;
				feedbackTimer = null;
			}, config.timeouts.feedbackDuration);

			if (correctDropTimer) clearTimeout(correctDropTimer);
			correctDropTimer = setTimeout(() => {
				game.correctContainerIndex = null;
				correctDropTimer = null;
			}, config.timeouts.correctDrop);
		}

		game.currentIndex++;
		game.wrongDropsOnCurrentItem = 0;

		// Replace the solved slot in-place with the next item in the queue (keeping the other item stable!)
		const nextItem =
			game.nextQueueIndex < game.trashItems.length
				? game.trashItems[game.nextQueueIndex++]
				: null;
		game.trailerSlots[slotIndex] = nextItem;
		game.slotSeq[slotIndex]++;
		game.hintUsedForSlots[slotIndex] = false;

		// Keep selectedSlotIndex pointing to an occupied slot
		if (!game.trailerSlots[game.selectedSlotIndex]) {
			const other: 0 | 1 = game.selectedSlotIndex === 0 ? 1 : 0;
			if (game.trailerSlots[other]) {
				game.selectedSlotIndex = other;
			}
		}

		if (game.currentIndex >= game.trashItems.length) {
			game.status = 'end';
			stopTimer();
			playVictory(game.soundEnabled);
			setMessage('Bra jobbat!', 'success');

			const currentBest = game.bestTimes[game.currentMapId];
			if (currentBest === null || game.timeElapsed < currentBest) {
				game.bestTimes[game.currentMapId] = game.timeElapsed;
				game.isNewBest = true;
				safeSetStorage(`best_time_${game.currentMapId}`, game.timeElapsed.toString());
			}
		} else if (usedHint) {
			// Calmly move on without celebratory praise after asking for help
			if (messageResetTimer) {
				clearTimeout(messageResetTimer);
				messageResetTimer = null;
			}
			game.message = 'Tryck på rätt container så kör vi dit!';
			game.messageTone = 'neutral';
			game.showBubble = false;
		} else {
			game.mivoBounceSeq++;
			playCorrect(game.soundEnabled);
			const cheers = [
				'Snyggt jobbat! 🌟',
				'Helt rätt! Heja dig! 🎉',
				'Toppen! Bra sorterat! 👍',
				'Vilken koll du har! ♻️'
			];
			const cheer = cheers[game.currentIndex % cheers.length];
			setMessage(cheer, 'success', 2000);
		}
		return true;
	} else {
		game.wrongDrops++;
		game.wrongDropsOnCurrentItem++;
		game.isWrongDrop = true;
		game.inspectedIconIndex = null;
		game.mivoBounceSeq++;

		const wrongName = targetCat?.title ?? 'den containern';
		const hasTwo = game.activeTrailerItems.length > 1;
		if (game.wrongDropsOnCurrentItem >= 2) {
			setMessage(`Inte ${wrongName} – fråga mig gärna om du vill ha hjälp!`, 'error', 3000);
		} else if (hasTwo) {
			setMessage(`Nästan! Inget av skräpen ska till ${wrongName} – prova en annan!`, 'error', 2400);
		} else {
			setMessage(`Nästan! Inte ${wrongName} – prova en annan!`, 'error', 2300);
		}
		playWrong(game.soundEnabled);

		game.dropFeedback = {
			id: ++feedbackSeq,
			x: centerX,
			y: centerY,
			type: 'wrong',
			label: 'Fel container'
		};

		if (feedbackTimer) clearTimeout(feedbackTimer);
		feedbackTimer = setTimeout(() => {
			game.dropFeedback = null;
			feedbackTimer = null;
		}, config.timeouts.feedbackDuration);

		if (wrongDropTimer) clearTimeout(wrongDropTimer);
		wrongDropTimer = setTimeout(() => {
			game.isWrongDrop = false;
			wrongDropTimer = null;
		}, config.timeouts.wrongDrop);
		return false;
	}
}

export function inspectContainer(index: number | null) {
	if (game.status !== 'playing') return;
	game.inspectedIconIndex = game.inspectedIconIndex === index ? null : index;
	game.activeTooltipIndex = null;
}

export function closeInspection() {
	game.inspectedIconIndex = null;
}
