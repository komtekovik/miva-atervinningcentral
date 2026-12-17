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
	isWrongDrop: false,
	hintUsedForCurrentItem: false,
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
	get currentItem(): TrashItem | undefined {
		return this.trashItems[this.currentIndex];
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
	game.message = 'Hej! Tryck på rätt container så kör vi dit! 🚗';
	game.messageTone = 'neutral';
	game.showBubble = true;
	game.isWrongDrop = false;
	game.hintUsedForCurrentItem = false;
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
	}, 3800);

	const validTargetIds = new Set(game.mapIcons.map((icon) => icon.id));
	availableStationItems = allTrashItems.filter((item) => validTargetIds.has(item.targetId));
	const initialRound = pickBalancedItems(availableStationItems, config.roundLength);
	game.trashItems = initialRound;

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
	}
}

export function triggerHint() {
	if (game.status !== 'playing') return;
	const currentItem = game.currentItem;
	if (!currentItem) return;

	if (!game.hintUsedForCurrentItem) {
		game.hintsUsed++;
		game.hintUsedForCurrentItem = true;
		appendExtraTrashItem();
	}

	game.mivoBounceSeq++;
	game.inspectedIconIndex = null;

	setMessage(`${currentItem.name} hör hemma i ${currentItem.category}!`, 'hint');
	playHint(game.soundEnabled);

	const matches = game.mapIcons
		.map((icon, index) => (icon.id === currentItem.targetId ? index : -1))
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
		if (game.status === 'playing' && game.messageTone === 'hint') {
			game.message = 'Tryck på rätt container så kör vi dit!';
			game.messageTone = 'neutral';
			game.showBubble = false;
		}
		hintClearHighlightTimer = null;
	}, 4500);
}

/**
 * Selects a container as the car's driving destination to toss the current trash item.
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

export function notifyTossStarted() {
	game.isTossing = true;
	playToss(game.soundEnabled);
}

export function completeContainerDrop(containerIndex: number): boolean {
	game.isTossing = false;
	game.pendingContainerIndex = null;

	if (game.status !== 'playing') return false;
	const currentItem = game.currentItem;
	const targetIcon = game.mapIcons[containerIndex];
	if (!currentItem || !targetIcon) return false;

	const centerX = targetIcon.x + targetIcon.w / 2;
	const centerY = targetIcon.y + targetIcon.h / 2;
	const targetCat = getCategoryById(targetIcon.id);

	if (targetIcon.id === currentItem.targetId) {
		const usedHint = game.hintUsedForCurrentItem;

		game.highlightedContainerIndices = [];
		game.inspectedIconIndex = null;
		game.activeTooltipIndex = null;

		if (hintClearHighlightTimer) {
			clearTimeout(hintClearHighlightTimer);
			hintClearHighlightTimer = null;
		}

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
		game.hintUsedForCurrentItem = false;
		game.wrongDropsOnCurrentItem = 0;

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
			// Calmly move on to the next item without celebratory praise after asking for help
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
		if (game.wrongDropsOnCurrentItem >= 2) {
			setMessage(`Inte ${wrongName} – fråga mig gärna om du vill ha hjälp!`, 'error', 3000);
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
