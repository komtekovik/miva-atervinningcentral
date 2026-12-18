<script lang="ts">
	import {
		closeInspection,
		completeContainerDrop,
		dispatchCarToContainer,
		game,
		inspectContainer,
		notifyTossStarted,
		resolveContainerToss,
		triggerHint
	} from '$lib/game.svelte';
	import { config } from '$lib/config';
	import {
		createInitialCursor,
		createStationaryTrip,
		HITCH_SPACING,
		planForwardTrip,
		planForwardTripIntoViewport,
		resolveCursorAtTripDist,
		sampleTripCurvature,
		sampleTripPose,
		type PlannedTrip
	} from '$lib/road-paths';
	import { getDistance } from '$lib/utils';
	import GameMenu from '$lib/components/GameMenu.svelte';
	import GameTopBar from '$lib/components/GameTopBar.svelte';
	import GameHud from '$lib/components/GameHud.svelte';
	import Tooltip from '$lib/components/Tooltip.svelte';
	import TrashIcon from '$lib/components/TrashIcon.svelte';
	import mivoIdle from '$lib/assets/mivo_idle.png';
	import mivoTalk from '$lib/assets/mivo_talk.png';
	import mivoTummenupp from '$lib/assets/mivo_tummenupp.png';
	import { onMount, untrack, type Component } from 'svelte';

	import MapBaseMa from '$lib/svg/må/map-base.svelte';
	import MapContainersMa from '$lib/svg/må/map-containers.svelte';
	import MapLabelsMa from '$lib/svg/må/map-labels.svelte';

	import MapBaseBjasta from '$lib/svg/bjästa/map-base.svelte';
	import MapContainersBjasta from '$lib/svg/bjästa/map-containers.svelte';
	import MapLabelsBjasta from '$lib/svg/bjästa/map-labels.svelte';

	import MapBaseBjorna from '$lib/svg/björna/map-base.svelte';
	import MapContainersBjorna from '$lib/svg/björna/map-containers.svelte';
	import MapLabelsBjorna from '$lib/svg/björna/map-labels.svelte';

	import MapBaseHusum from '$lib/svg/husum/map-base.svelte';
	import MapContainersHusum from '$lib/svg/husum/map-containers.svelte';
	import MapLabelsHusum from '$lib/svg/husum/map-labels.svelte';

	import MapBaseBredbyn from '$lib/svg/bredbyn/map-base.svelte';
	import MapContainersBredbyn from '$lib/svg/bredbyn/map-containers.svelte';
	import MapLabelsBredbyn from '$lib/svg/bredbyn/map-labels.svelte';

	const mapComponents = {
		må: { base: MapBaseMa, containers: MapContainersMa, labels: MapLabelsMa },
		bjästa: { base: MapBaseBjasta, containers: MapContainersBjasta, labels: MapLabelsBjasta },
		björna: { base: MapBaseBjorna, containers: MapContainersBjorna, labels: MapLabelsBjorna },
		husum: { base: MapBaseHusum, containers: MapContainersHusum, labels: MapLabelsHusum },
		bredbyn: { base: MapBaseBredbyn, containers: MapContainersBredbyn, labels: MapLabelsBredbyn }
	};

	// Natural driving physics constants (SVG units / second)
	const CAR_ACCEL = 1150;
	const CAR_DECEL = 1750;
	const CAR_MAX_SPEED = 1650;
	const CAR_CORNER_SPEED = 680;
	const LONG_PRESS_MS = 420;

	let stageEl = $state<HTMLElement | null>(null);
	let mapCanvasEl = $state<HTMLDivElement | null>(null);

	let stageWidth = $state(390);
	let stageHeight = $state(740);

	// Camera state
	let zoom = $state(1);
	let panX = $state(0);
	let panY = $state(0);
	let isUserPanning = $state(false);

	let currentMap = $derived(mapComponents[game.currentMapId]);
	let MapBase = $derived(currentMap.base);
	let MapContainers = $derived(currentMap.containers);
	let MapLabels = $derived(currentMap.labels);

	let mivoSprite = $derived(
		game.messageTone === 'success'
			? mivoTummenupp
			: game.messageTone === 'hint' || game.messageTone === 'error'
				? mivoTalk
				: mivoIdle
	);

	let currentHintPos = $derived(config.hintPos[game.currentMapId]);

	// Strictly-forward articulated car & trailer state along planned station trips
	let activeTrip = $state<PlannedTrip>(createStationaryTrip(createInitialCursor('må')));
	let tripDist = $state(0);
	let carSpeed = 0;

	let trailerPose = $derived(sampleTripPose(activeTrip, tripDist));
	let carPose = $derived(sampleTripPose(activeTrip, tripDist + HITCH_SPACING));

	let hitchLine = $derived({
		x1: trailerPose.x + Math.cos(trailerPose.angleRad) * 54,
		y1: trailerPose.y + Math.sin(trailerPose.angleRad) * 54,
		x2: carPose.x - Math.cos(carPose.angleRad) * 45,
		y2: carPose.y - Math.sin(carPose.angleRad) * 45
	});

	// Parabolic trash toss animation state (from trailer into container, or bounce back on wrong drop)
	let tossVisual = $state<{
		iconId: string;
		broken?: boolean;
		x: number;
		y: number;
		scale: number;
		rotateDeg: number;
	} | null>(null);

	let activeTossRaf: number | null = null;
	let activeDriveRaf: number | null = null;

	let baseView = $derived.by(() => {
		const bounds = game.stationMeta.bounds;
		const safeW = Math.max(1, stageWidth);
		const safeH = Math.max(1, stageHeight);
		const stageAspect = safeW / safeH;
		const boundsAspect = bounds.w / bounds.h;

		if (stageAspect > boundsAspect) {
			const h = bounds.h;
			const w = h * stageAspect;
			return { w, h };
		} else {
			const w = bounds.w;
			const h = w / stageAspect;
			return { w, h };
		}
	});

	let viewBox = $derived.by(() => {
		const bounds = game.stationMeta.bounds;
		const w = baseView.w / zoom;
		const h = baseView.h / zoom;
		const x = bounds.x + bounds.w / 2 - w / 2 + panX;
		const y = bounds.y + bounds.h / 2 - h / 2 + panY;
		return { x, y, w, h };
	});

	let viewBoxString = $derived(`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`);

	let feedbackScreenPos = $derived.by(() => {
		if (!game.dropFeedback || stageWidth <= 0 || stageHeight <= 0) return null;
		const left = ((game.dropFeedback.x - viewBox.x) / viewBox.w) * stageWidth;
		const top = ((game.dropFeedback.y - viewBox.y) / viewBox.h) * stageHeight;
		return {
			left: Math.max(56, Math.min(stageWidth - 56, left)),
			top: Math.max(36, Math.min(stageHeight - 36, top))
		};
	});

	function resolveIconComponent(raw: unknown): Component<Record<string, unknown>> {
		const mod = raw as { default?: Component<Record<string, unknown>> };
		return (mod?.default ?? raw) as Component<Record<string, unknown>>;
	}

	function cancelActiveAnimations() {
		if (activeTossRaf !== null) {
			cancelAnimationFrame(activeTossRaf);
			activeTossRaf = null;
		}
		if (activeDriveRaf !== null) {
			cancelAnimationFrame(activeDriveRaf);
			activeDriveRaf = null;
		}
		tossVisual = null;
		carSpeed = 0;
	}

	function clampPan(nextPanX: number, nextPanY: number, nextZoom: number) {
		if (nextZoom <= 1.01) {
			return { x: 0, y: 0 };
		}
		const bounds = game.stationMeta.bounds;
		const vbW = baseView.w / nextZoom;
		const vbH = baseView.h / nextZoom;
		const maxX = Math.max(160, (bounds.w - vbW) / 2 + 240);
		const maxY = Math.max(160, (bounds.h - vbH) / 2 + 240);
		return {
			x: Math.max(-maxX, Math.min(maxX, nextPanX)),
			y: Math.max(-maxY, Math.min(maxY, nextPanY))
		};
	}

	function setCamera(nextZoom: number, nextPanX: number, nextPanY: number) {
		const clampedZ = Math.max(config.zoom.min, Math.min(config.zoom.max, nextZoom));
		const clamped = clampPan(nextPanX, nextPanY, clampedZ);
		zoom = clampedZ;
		panX = clamped.x;
		panY = clamped.y;
	}

	function zoomAroundClientPoint(targetZoom: number, clientX: number, clientY: number) {
		if (!stageEl) {
			setCamera(targetZoom, panX, panY);
			return;
		}
		const rect = stageEl.getBoundingClientRect();
		const relX = (clientX - rect.left) / Math.max(1, rect.width);
		const relY = (clientY - rect.top) / Math.max(1, rect.height);

		const svgBeforeX = viewBox.x + relX * viewBox.w;
		const svgBeforeY = viewBox.y + relY * viewBox.h;

		const clampedZ = Math.max(config.zoom.min, Math.min(config.zoom.max, targetZoom));
		const bounds = game.stationMeta.bounds;
		const nextW = baseView.w / clampedZ;
		const nextH = baseView.h / clampedZ;

		const nextVbX = svgBeforeX - relX * nextW;
		const nextVbY = svgBeforeY - relY * nextH;

		const nextPanX = nextVbX - (bounds.x + bounds.w / 2 - nextW / 2);
		const nextPanY = nextVbY - (bounds.y + bounds.h / 2 - nextH / 2);

		setCamera(clampedZ, nextPanX, nextPanY);
	}

	function zoomIn() {
		setCamera(zoom + config.zoom.step, panX, panY);
	}

	function zoomOut() {
		setCamera(zoom - config.zoom.step, panX, panY);
	}

	function resetZoom() {
		setCamera(1, 0, 0);
	}

	function clientToSvg(clientX: number, clientY: number) {
		if (!stageEl) return { x: 0, y: 0, isOverMap: false };
		const rect = stageEl.getBoundingClientRect();
		const isOverMap =
			clientX >= rect.left &&
			clientX <= rect.right &&
			clientY >= rect.top &&
			clientY <= rect.bottom;
		const x = viewBox.x + ((clientX - rect.left) / Math.max(1, rect.width)) * viewBox.w;
		const y = viewBox.y + ((clientY - rect.top) / Math.max(1, rect.height)) * viewBox.h;
		return { x, y, isOverMap };
	}

	function isSvgPointOverMivo(svgX: number, svgY: number): boolean {
		const hp = config.hintPos[game.currentMapId];
		const halfW = config.hint.width * 0.52;
		const halfH = config.hint.height * 0.5;
		return (
			svgX >= hp.x - halfW &&
			svgX <= hp.x + halfW &&
			svgY >= hp.y - halfH &&
			svgY <= hp.y + halfH
		);
	}

	// Launch parabolic toss animation from the matching trailer slot into the chosen container
	function startTossIntoContainer(containerIndex: number) {
		const targetIcon = game.mapIcons[containerIndex];
		const resolved = resolveContainerToss(containerIndex);
		if (!targetIcon || !resolved) {
			completeContainerDrop(containerIndex);
			return;
		}

		const { slotIndex, item } = resolved;
		const bothOccupied = Boolean(game.trailerSlots[0] && game.trailerSlots[1]);
		const slotLocalX = bothOccupied ? (slotIndex === 0 ? -22 : 22) : 0;

		notifyTossStarted(slotIndex);
		const fromX = trailerPose.x + Math.cos(trailerPose.angleRad) * slotLocalX;
		const fromY = trailerPose.y + Math.sin(trailerPose.angleRad) * slotLocalX;
		const toX = targetIcon.x + targetIcon.w / 2;
		const toY = targetIcon.y + targetIcon.h / 2;
		const itemIconId = item.iconId;
		const itemBroken = item.broken;

		const dist = Math.hypot(toX - fromX, toY - fromY);
		const arcHeight = Math.min(220, Math.max(95, dist * 0.42));
		const duration = Math.min(480, Math.max(320, 260 + dist * 0.45));
		const startTs = performance.now();

		if (activeTossRaf !== null) cancelAnimationFrame(activeTossRaf);

		const animateForward = (now: number) => {
			if (game.status !== 'playing') {
				tossVisual = null;
				activeTossRaf = null;
				return;
			}
			const t = Math.min(1, (now - startTs) / duration);
			// Ease in-out horizontally, parabolic lift vertically
			const easeT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
			const x = fromX + (toX - fromX) * easeT;
			const y = fromY + (toY - fromY) * easeT - Math.sin(t * Math.PI) * arcHeight;
			const scale = 1 + Math.sin(t * Math.PI) * 0.55;
			const rotateDeg = t * 340;

			tossVisual = { iconId: itemIconId, broken: itemBroken, x, y, scale, rotateDeg };

			if (t < 1) {
				activeTossRaf = requestAnimationFrame(animateForward);
			} else {
				const wasCorrect = completeContainerDrop(containerIndex, slotIndex);
				if (wasCorrect) {
					tossVisual = null;
					activeTossRaf = null;
				} else {
					// Playful bounce back from wrong container into the trailer
					const bounceStart = performance.now();
					const bounceDuration = 280;
					const animateBounceBack = (bNow: number) => {
						if (game.status !== 'playing') {
							tossVisual = null;
							activeTossRaf = null;
							return;
						}
						const bt = Math.min(1, (bNow - bounceStart) / bounceDuration);
						const bx = toX + (fromX - toX) * bt;
						const by = toY + (fromY - toY) * bt - Math.sin(bt * Math.PI) * (arcHeight * 0.65);
						tossVisual = {
							iconId: itemIconId,
							broken: itemBroken,
							x: bx,
							y: by,
							scale: 1 + Math.sin(bt * Math.PI) * 0.25,
							rotateDeg: (1 - bt) * -180
						};
						if (bt < 1) {
							activeTossRaf = requestAnimationFrame(animateBounceBack);
						} else {
							tossVisual = null;
							activeTossRaf = null;
						}
					};
					activeTossRaf = requestAnimationFrame(animateBounceBack);
				}
			}
		};

		activeTossRaf = requestAnimationFrame(animateForward);
	}

	// Sync dynamic cropped/zoomed viewBox to all stacked map SVGs
	$effect(() => {
		const vb = viewBoxString;
		const _mapId = game.currentMapId;
		if (!mapCanvasEl) return;
		const svgs = mapCanvasEl.querySelectorAll(':scope > svg');
		svgs.forEach((svg) => {
			svg.setAttribute('viewBox', vb);
			svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
		});
	});

	// Reset camera & park car at entrance when switching station or starting a new game
	$effect(() => {
		const id = game.currentMapId;
		const _status = game.status;
		cancelActiveAnimations();
		zoom = 1;
		panX = 0;
		panY = 0;
		activeTrip = createStationaryTrip(createInitialCursor(id));
		tripDist = 0;
	});

	// Plan next strictly-forward trip:
	// Priority 1: Drive in GENOMFARTSFIL to the tapped container (taking Må's short loop unless
	//             the container is up in the northern bay!), then pull cleanly into the container's side bay!
	// Priority 2: When zoomed in and exploring without a drop target, cruise in GENOMFARTSFIL toward the view center.
	$effect(() => {
		const status = game.status;
		const isTossing = game.isTossing;
		const pendingIdx = game.pendingContainerIndex;
		const currentZoom = zoom;
		const vb = viewBox;

		if (status !== 'playing' || isTossing) return;

		if (pendingIdx !== null) {
			const targetIcon = game.mapIcons[pendingIdx];
			if (targetIcon) {
				const iconCx = targetIcon.x + targetIcon.w / 2;
				const iconCy = targetIcon.y + targetIcon.h / 2;
				const curTrip = untrack(() => activeTrip);
				const curD = untrack(() => tripDist);
				const cursor = resolveCursorAtTripDist(curTrip, curD);
				activeTrip = planForwardTrip(cursor, iconCx, iconCy, {
					pullIn: true,
					tolerance: 85,
					allowCarryBack: carSpeed < 240
				});
				tripDist = 0;
			}
			return;
		}

		if (currentZoom > 1.15 && !isUserPanning) {
			const curTrip = untrack(() => activeTrip);
			const curD = untrack(() => tripDist);
			const curTrailer = untrack(() => trailerPose);
			const curCar = untrack(() => carPose);

			// Check if the car & trailer are still visible on screen — if so, stay put!
			const isPointVisible = (p: { x: number; y: number }) =>
				p.x >= vb.x + 16 &&
				p.x <= vb.x + vb.w - 16 &&
				p.y >= vb.y + 16 &&
				p.y <= vb.y + vb.h - 16;

			if (isPointVisible(curTrailer) || isPointVisible(curCar)) {
				return;
			}

			// Also don't replan if our current trip's destination is already inside the viewport
			const endTrailer = sampleTripPose(curTrip, curTrip.tripLength);
			if (curD < curTrip.tripLength - 4 && isPointVisible(endTrailer)) {
				return;
			}

			// Car is off-screen: drive forward in GENOMFARTSFIL just far enough to enter the viewport!
			const cursor = resolveCursorAtTripDist(curTrip, curD);
			const planned = planForwardTripIntoViewport(cursor, vb);
			if (planned && planned.tripLength > 20) {
				activeTrip = planned;
				tripDist = 0;
			}
		}
	});

	// Natural acceleration, cornering slowdown, and smooth braking loop along activeTrip
	$effect(() => {
		const trip = activeTrip;
		const pendingIdx = game.pendingContainerIndex;
		if (game.status !== 'playing' || game.isTossing) return;

		const initialRemaining = trip.tripLength - untrack(() => tripDist);
		if (initialRemaining <= 3) {
			carSpeed = 0;
			if (pendingIdx !== null) {
				startTossIntoContainer(pendingIdx);
			}
			return;
		}

		let lastTs = performance.now();

		const step = (now: number) => {
			if (game.status !== 'playing' || game.isTossing) {
				activeDriveRaf = null;
				return;
			}

			const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
			lastTs = now;

			const curD = untrack(() => tripDist);
			const remaining = trip.tripLength - curD;
			if (remaining <= 1.5) {
				tripDist = trip.tripLength;
				carSpeed = 0;
				activeDriveRaf = null;
				if (game.pendingContainerIndex !== null) {
					startTossIntoContainer(game.pendingContainerIndex);
				}
				return;
			}

			const curvature = sampleTripCurvature(trip, curD + HITCH_SPACING);
			const roadSpeedCap = CAR_MAX_SPEED - curvature * (CAR_MAX_SPEED - CAR_CORNER_SPEED);
			const brakingSpeedCap = Math.sqrt(2 * CAR_DECEL * remaining);
			const desiredSpeed = Math.min(roadSpeedCap, brakingSpeedCap);

			if (carSpeed < desiredSpeed) {
				carSpeed = Math.min(desiredSpeed, carSpeed + CAR_ACCEL * dt);
			} else {
				carSpeed = Math.max(desiredSpeed, carSpeed - CAR_DECEL * dt);
			}

			// Accelerate smoothly from 0 on departure; only use a gentle crawl floor during final braking settle
			const crawlFloor = remaining < 24 ? Math.min(45, remaining / dt) : 0;
			const effectiveSpeed = Math.max(carSpeed, crawlFloor);
			const advance = Math.min(remaining, effectiveSpeed * dt);
			tripDist = curD + advance;

			activeDriveRaf = requestAnimationFrame(step);
		};

		activeDriveRaf = requestAnimationFrame(step);
		return () => {
			if (activeDriveRaf !== null) {
				cancelAnimationFrame(activeDriveRaf);
				activeDriveRaf = null;
			}
		};
	});

	// Ensure hinted container is visible ONLY once at the moment a hint is triggered
	// (untracking zoom & viewBox so panning later NEVER snaps the camera back!)
	let lastHandledFocusSeq = 0;
	$effect(() => {
		const seq = game.cameraFocusSeq;
		const target = game.cameraFocusTarget;
		if (seq === 0 || seq === lastHandledFocusSeq || !target) return;
		lastHandledFocusSeq = seq;

		untrack(() => {
			if (zoom <= 1.05) return;
			const vb = viewBox;
			const marginX = vb.w * 0.14;
			const marginY = vb.h * 0.14;
			const isVisible =
				target.x >= vb.x + marginX &&
				target.x <= vb.x + vb.w - marginX &&
				target.y >= vb.y + marginY &&
				target.y <= vb.y + vb.h - marginY;

			if (!isVisible) {
				const bounds = game.stationMeta.bounds;
				const nextPanX = target.x - (bounds.x + bounds.w / 2);
				const nextPanY = target.y - (bounds.y + bounds.h / 2);
				setCamera(zoom, nextPanX, nextPanY);
			}
		});
	});

	// Observe stage size responsively
	onMount(() => {
		if (!stageEl) return;
		const updateSize = () => {
			if (!stageEl) return;
			const rect = stageEl.getBoundingClientRect();
			if (rect.width > 0 && rect.height > 0) {
				stageWidth = rect.width;
				stageHeight = rect.height;
			}
		};
		updateSize();
		const ro = new ResizeObserver(updateSize);
		ro.observe(stageEl);
		window.addEventListener('resize', updateSize);
		return () => {
			cancelActiveAnimations();
			ro.disconnect();
			window.removeEventListener('resize', updateSize);
		};
	});

	// --- Map Stage Gestures (Tap Container to Drive & Toss, Long-Press for Info, Pinch-Zoom, Pan, Double-Tap) ---
	const stagePointers = new Map<number, { x: number; y: number }>();
	let singleDownPos: { x: number; y: number } | null = null;
	let singleMoved = false;
	let longPressTriggered = false;
	let longPressTimer: ReturnType<typeof setTimeout> | null = null;
	let lastPanPos: { x: number; y: number } | null = null;
	let pinchState: { dist: number; midX: number; midY: number } | null = null;
	let lastEmptyTapTime = 0;
	let lastEmptyTapPos = { x: 0, y: 0 };
	let hoverTimeout: ReturnType<typeof setTimeout> | null = null;

	function clearLongPressTimer() {
		if (longPressTimer) {
			clearTimeout(longPressTimer);
			longPressTimer = null;
		}
	}

	function findNearestIconAtClient(clientX: number, clientY: number, radiusPx: number): number | null {
		const svgPos = clientToSvg(clientX, clientY);
		if (!svgPos.isOverMap) return null;
		const unitsPerPx = viewBox.w / Math.max(1, stageWidth);
		const maxDistSvg = Math.max(54, radiusPx * unitsPerPx);

		let closest: number | null = null;
		let bestDist = maxDistSvg;

		for (let i = 0; i < game.mapIcons.length; i++) {
			const icon = game.mapIcons[i];
			const dist = getDistance(svgPos, { x: icon.x + icon.w / 2, y: icon.y + icon.h / 2 });
			if (dist < bestDist) {
				bestDist = dist;
				closest = i;
			}
		}
		return closest;
	}

	function getPinchMetrics() {
		const pts = Array.from(stagePointers.values());
		if (pts.length < 2) return null;
		const dx = pts[1].x - pts[0].x;
		const dy = pts[1].y - pts[0].y;
		return {
			dist: Math.max(1, Math.hypot(dx, dy)),
			midX: (pts[0].x + pts[1].x) / 2,
			midY: (pts[0].y + pts[1].y) / 2
		};
	}

	function onStagePointerDown(event: PointerEvent) {
		if (game.status !== 'playing') return;
		if (event.button !== 0 && event.pointerType === 'mouse') return;

		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		stagePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		isUserPanning = true;

		if (stagePointers.size === 1) {
			singleDownPos = { x: event.clientX, y: event.clientY };
			lastPanPos = { x: event.clientX, y: event.clientY };
			singleMoved = false;
			longPressTriggered = false;
			pinchState = null;

			// Long-press on any container opens its info sheet without dispatching the car
			clearLongPressTimer();
			const radius = event.pointerType === 'touch' ? 34 : 24;
			const pressIcon = findNearestIconAtClient(event.clientX, event.clientY, radius);
			if (pressIcon !== null) {
				longPressTimer = setTimeout(() => {
					if (!singleMoved && stagePointers.size === 1 && game.status === 'playing') {
						longPressTriggered = true;
						inspectContainer(pressIcon);
					}
					longPressTimer = null;
				}, LONG_PRESS_MS);
			}
		} else if (stagePointers.size === 2) {
			clearLongPressTimer();
			singleMoved = true;
			pinchState = getPinchMetrics();
			closeInspection();
		}
	}

	function onStagePointerMove(event: PointerEvent) {
		if (game.status !== 'playing') return;
		if (!stagePointers.has(event.pointerId)) return;

		stagePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

		if (stagePointers.size === 2) {
			const next = getPinchMetrics();
			if (next && pinchState && stageEl) {
				const scaleFactor = next.dist / pinchState.dist;
				const unitsPerPx = viewBox.w / Math.max(1, stageWidth);
				const panDeltaX = -(next.midX - pinchState.midX) * unitsPerPx;
				const panDeltaY = -(next.midY - pinchState.midY) * unitsPerPx;

				setCamera(zoom, panX + panDeltaX, panY + panDeltaY);
				zoomAroundClientPoint(zoom * scaleFactor, next.midX, next.midY);
				pinchState = next;
			}
			return;
		}

		if (stagePointers.size === 1 && singleDownPos && lastPanPos) {
			const totalMove = Math.hypot(event.clientX - singleDownPos.x, event.clientY - singleDownPos.y);
			if (totalMove > 8) {
				singleMoved = true;
				clearLongPressTimer();
			}
			if (singleMoved && zoom > 1.02) {
				const unitsPerPx = viewBox.w / Math.max(1, stageWidth);
				const dx = -(event.clientX - lastPanPos.x) * unitsPerPx;
				const dy = -(event.clientY - lastPanPos.y) * unitsPerPx;
				setCamera(zoom, panX + dx, panY + dy);
			}
			lastPanPos = { x: event.clientX, y: event.clientY };
		}
	}

	function onStagePointerUp(event: PointerEvent) {
		if (!stagePointers.has(event.pointerId)) return;
		stagePointers.delete(event.pointerId);
		clearLongPressTimer();

		if (stagePointers.size < 2) {
			pinchState = null;
		}

		// Seamlessly re-anchor single-finger pan when lifting one finger out of a 2-finger pinch
		if (stagePointers.size === 1) {
			const remainingPt = stagePointers.values().next().value;
			if (remainingPt) {
				lastPanPos = { x: remainingPt.x, y: remainingPt.y };
				singleDownPos = { x: remainingPt.x, y: remainingPt.y };
				singleMoved = true;
			}
		}

		if (
			stagePointers.size === 0 &&
			singleDownPos &&
			!singleMoved &&
			!longPressTriggered &&
			game.status === 'playing'
		) {
			const svgPos = clientToSvg(event.clientX, event.clientY);

			// Check if user tapped Mivo on the map for a hint
			if (svgPos.isOverMap && isSvgPointOverMivo(svgPos.x, svgPos.y)) {
				triggerHint();
			} else {
				const tapRadius = event.pointerType === 'touch' ? 34 : 24;
				const tappedIcon = findNearestIconAtClient(event.clientX, event.clientY, tapRadius);

				if (tappedIcon !== null) {
					if (game.infoMode) {
						inspectContainer(tappedIcon);
					} else {
						// Tap container -> drive car forward around the station & toss trash!
						dispatchCarToContainer(tappedIcon);
					}
				} else {
					const now = Date.now();
					const distFromLast = Math.hypot(
						event.clientX - lastEmptyTapPos.x,
						event.clientY - lastEmptyTapPos.y
					);
					if (now - lastEmptyTapTime < 300 && distFromLast < 38) {
						lastEmptyTapTime = 0;
						if (zoom > 1.3) {
							resetZoom();
						} else {
							zoomAroundClientPoint(2.1, event.clientX, event.clientY);
						}
					} else {
						lastEmptyTapTime = now;
						lastEmptyTapPos = { x: event.clientX, y: event.clientY };
						closeInspection();
					}
				}
			}
		}

		if (stagePointers.size === 0) {
			isUserPanning = false;
			singleDownPos = null;
			lastPanPos = null;
			singleMoved = false;
			longPressTriggered = false;
		}
	}

	function onStageWheel(event: WheelEvent) {
		if (game.status !== 'playing') return;
		event.preventDefault();
		const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15;
		zoomAroundClientPoint(zoom * factor, event.clientX, event.clientY);
	}

	// Desktop mouse hover tooltip handlers
	function handleTooltipEnter(event: PointerEvent, index: number) {
		if (game.status !== 'playing' || game.inspectedIconIndex !== null) return;
		if (event.pointerType !== 'mouse' || event.buttons > 0) return;

		game.hoveredIconIndex = index;
		if (hoverTimeout) clearTimeout(hoverTimeout);

		if (game.activeTooltipIndex !== null && game.activeTooltipIndex !== index) {
			game.activeTooltipIndex = index;
		} else if (game.activeTooltipIndex === null) {
			hoverTimeout = setTimeout(() => {
				if (game.inspectedIconIndex === null) {
					game.activeTooltipIndex = index;
				}
				hoverTimeout = null;
			}, config.timeouts.tooltip);
		}
	}

	function handleTooltipLeave(event: PointerEvent, index: number) {
		if (event.pointerType !== 'mouse') return;
		if (game.hoveredIconIndex === index) {
			game.hoveredIconIndex = null;
		}
		if (hoverTimeout) {
			clearTimeout(hoverTimeout);
			hoverTimeout = null;
		}
		if (game.activeTooltipIndex === index) {
			game.activeTooltipIndex = null;
		}
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape' && game.inspectedIconIndex !== null) {
			closeInspection();
		}
	}
</script>

<svelte:window onkeydown={handleKeyDown} />

<div class="app-shell">
	{#if game.status === 'playing'}
		<GameTopBar />
	{/if}

	<main
		bind:this={stageEl}
		class="map-stage {zoom > 1.02 ? 'is-zoomed' : ''}"
		aria-label="Karta över återvinningscentralen"
		onpointerdown={onStagePointerDown}
		onpointermove={onStagePointerMove}
		onpointerup={onStagePointerUp}
		onpointercancel={onStagePointerUp}
		onwheel={onStageWheel}
	>
		<div bind:this={mapCanvasEl} class="map-canvas">
			<MapBase />
			<MapContainers />
			<MapLabels />

			<svg viewBox={viewBoxString} preserveAspectRatio="xMidYMid meet" class="icons-layer">
				<!-- Articulated top-down car & trailer sized to fit cleanly inside the road lanes -->
				{#if game.status === 'playing'}
					<g class="map-vehicle" pointer-events="none">
						<!-- Articulated tow hitch connecting trailer front to car rear -->
						<line
							x1={hitchLine.x1}
							y1={hitchLine.y1}
							x2={hitchLine.x2}
							y2={hitchLine.y2}
							stroke="#2c3e50"
							stroke-width="6"
							stroke-linecap="round"
						/>

						<!-- Trailer (108 x 74, fits comfortably inside lane markings with room for 2 items) -->
						<g transform="translate({trailerPose.x}, {trailerPose.y}) rotate({trailerPose.angleDeg})">
							<rect x="-54" y="-37" width="108" height="74" rx="7" fill="#95a5a6" stroke="#2c3e50" stroke-width="4.5" />
							<rect x="-44" y="-28" width="88" height="56" rx="4" fill="#cbd5e1" />

							<!-- Up to 2 custom SVG cargo icons resting upright side-by-side inside the trailer bed -->
							{#if game.trailerSlots[0] && game.trailerSlots[1]}
								{#if game.tossingSlotIndex !== 0}
									<g transform="translate(-22, 0) rotate({-trailerPose.angleDeg})">
										<TrashIcon
											iconId={game.trailerSlots[0].iconId}
											broken={game.trailerSlots[0].broken}
											x={-21}
											y={-21}
											width={42}
											height={42}
										/>
									</g>
								{/if}
								{#if game.tossingSlotIndex !== 1}
									<g transform="translate(22, 0) rotate({-trailerPose.angleDeg})">
										<TrashIcon
											iconId={game.trailerSlots[1].iconId}
											broken={game.trailerSlots[1].broken}
											x={-21}
											y={-21}
											width={42}
											height={42}
										/>
									</g>
								{/if}
							{:else if game.activeTrailerItems.length === 1 && game.tossingSlotIndex !== game.activeTrailerItems[0].slotIndex}
								{@const soleItem = game.activeTrailerItems[0].item}
								<g transform="rotate({-trailerPose.angleDeg})">
									<TrashIcon
										iconId={soleItem.iconId}
										broken={soleItem.broken}
										x={-26}
										y={-26}
										width={52}
										height={52}
									/>
								</g>
							{/if}
						</g>

						<!-- Red top-down car (90 x 56, fits cleanly in lane) -->
						<g transform="translate({carPose.x}, {carPose.y}) rotate({carPose.angleDeg})">
							<rect x="-45" y="-28" width="90" height="56" rx="11" fill="#e74c3c" stroke="#2c3e50" stroke-width="4.5" />
							<rect x="-26" y="-21" width="46" height="42" rx="6" fill="#2c3e50" />
							<rect x="-19" y="-15" width="32" height="30" rx="3.5" fill="#475569" />
							<rect x="34" y="-21" width="7" height="12" rx="2.5" fill="#fde047" />
							<rect x="34" y="9" width="7" height="12" rx="2.5" fill="#fde047" />
						</g>
					</g>

					<!-- Original Mivo figure standing in the map corner (animated, warm, tap for hint) -->
					<g
						class="map-mivo {game.messageTone === 'hint' ? 'mivo-active' : ''} {game.messageTone === 'success' ? 'mivo-happy' : ''}"
						transform="translate({currentHintPos.x}, {currentHintPos.y})"
					>
						{#if game.messageTone === 'hint' || game.messageTone === 'success' || game.wrongDropsOnCurrentItem >= 2}
							<circle
								cx="0"
								cy="10"
								r="310"
								fill={game.messageTone === 'success' ? 'rgba(34, 197, 94, 0.16)' : 'rgba(56, 189, 248, 0.2)'}
								class="mivo-halo"
								pointer-events="none"
							/>
						{/if}
						{#key game.mivoBounceSeq}
							<g class="mivo-motion {game.mivoBounceSeq > 0 ? 'mivo-bounce' : ''}">
								<g transform={game.currentMapId === 'bredbyn' ? 'scale(-1, 1)' : ''}>
									<image
										href={mivoSprite}
										x={-config.hint.width / 2}
										y={-config.hint.height / 2}
										width={config.hint.width}
										height={config.hint.height}
										class="mivo-image"
									/>
								</g>
							</g>
						{/key}
					</g>
				{/if}

				<!-- Map container icons -->
				{#each game.sortedMapIcons as { icon, originalIndex } (originalIndex)}
					{@const IconComponent = resolveIconComponent(icon.component)}
					{@const cx = icon.x + icon.w / 2}
					{@const cy = icon.y + icon.h / 2}
					{@const isHinted = game.highlightedContainerIndices.includes(originalIndex)}
					{@const isPending = game.pendingContainerIndex === originalIndex}
					{@const isInspected = game.inspectedIconIndex === originalIndex}
					{@const isMouseHovered = game.hoveredIconIndex === originalIndex}
					{@const isCorrect = game.correctContainerIndex === originalIndex}

					{#if isHinted}
						<circle
							{cx}
							{cy}
							r={icon.w * 1.08}
							fill="rgba(56, 189, 248, 0.22)"
							stroke="#38bdf8"
							stroke-width="7"
							class="hint-glow-ring"
							pointer-events="none"
						/>
					{/if}

					{#if isPending}
						<circle
							{cx}
							{cy}
							r={icon.w * 0.98}
							fill="rgba(22, 163, 74, 0.16)"
							stroke="#16a34a"
							stroke-width="8"
							class="target-ring"
							pointer-events="none"
						/>
					{:else if isInspected}
						<circle
							{cx}
							{cy}
							r={icon.w * 0.92}
							fill="rgba(37, 99, 235, 0.14)"
							stroke="#2563eb"
							stroke-width="8"
							pointer-events="none"
						/>
					{/if}

					<g
						class="icon-wrap {isHinted ? 'highlighted-hint' : ''} {isPending || isMouseHovered || isInspected ? 'hovered-target' : ''} {isCorrect ? 'correct-drop' : ''}"
						style="transform-origin: {cx}px {cy}px;"
						role="group"
						onpointerenter={(e) => handleTooltipEnter(e, originalIndex)}
						onpointerleave={(e) => handleTooltipLeave(e, originalIndex)}
					>
						<circle {cx} {cy} r={icon.w * 0.72} fill="transparent" />
						<IconComponent x={icon.x} y={icon.y} width={icon.w} height={icon.h} />
					</g>
				{/each}

				<!-- Flying trash item tossed from the trailer into the chosen container -->
				{#if tossVisual}
					<g
						transform="translate({tossVisual.x}, {tossVisual.y}) scale({tossVisual.scale}) rotate({tossVisual.rotateDeg})"
						pointer-events="none"
					>
						<circle cx="0" cy="0" r="34" fill="rgba(255, 255, 255, 0.96)" stroke="#2c3e50" stroke-width="4" />
						<TrashIcon
							iconId={tossVisual.iconId}
							broken={tossVisual.broken}
							x={-25}
							y={-25}
							width={50}
							height={50}
						/>
					</g>
				{/if}
			</svg>
		</div>

		<!-- Clean corner cargo badge & Mivo speech bubble -->
		{#if game.status === 'playing'}
			<GameHud {stageWidth} {stageHeight} {viewBox} />
		{/if}

		<!-- Floating drop feedback burst (+1 / wrong) -->
		{#if game.dropFeedback && feedbackScreenPos}
			{#key game.dropFeedback.id}
				<div
					class="drop-feedback {game.dropFeedback.type}"
					style="left: {feedbackScreenPos.left}px; top: {feedbackScreenPos.top}px;"
					aria-hidden="true"
				>
					{game.dropFeedback.label}
				</div>
			{/key}
		{/if}

		<!-- Touch-friendly Zoom Controls in top-left open space -->
		{#if game.status === 'playing'}
			<div class="zoom-controls" onpointerdown={(e) => e.stopPropagation()} role="group" aria-label="Kartzoom">
				<button
					type="button"
					class="zoom-btn"
					onclick={zoomIn}
					disabled={zoom >= config.zoom.max - 0.01}
					aria-label="Zooma in"
					title="Zooma in"
				>
					<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
						<path d="M12 5v14M5 12h14" />
					</svg>
				</button>
				<button
					type="button"
					class="zoom-btn"
					onclick={zoomOut}
					disabled={zoom <= config.zoom.min + 0.01}
					aria-label="Zooma ut"
					title="Zooma ut"
				>
					<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
						<path d="M5 12h14" />
					</svg>
				</button>
				{#if zoom > 1.05}
					<button
						type="button"
						class="zoom-btn reset-btn"
						onclick={resetZoom}
						aria-label="Återställ zoom"
						title="Återställ zoom"
					>
						1×
					</button>
				{/if}
			</div>
		{/if}

		<!-- Clamped hover tooltip & container inspect sheet -->
		{#if game.status === 'playing'}
			<Tooltip {stageWidth} {stageHeight} {viewBox} />
		{/if}
	</main>
</div>

{#if game.status === 'start' || game.status === 'end'}
	<GameMenu />
{/if}

<style>
	:global(html),
	:global(body) {
		margin: 0;
		padding: 0;
		width: 100%;
		height: 100%;
		overflow: hidden;
		background-color: #f1f5f9;
		font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
		-webkit-font-smoothing: antialiased;
		overscroll-behavior: none;
	}

	.app-shell {
		width: 100dvw;
		height: 100dvh;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		background: #ffffff;
	}

	.map-stage {
		position: relative;
		flex: 1;
		min-height: 0;
		width: 100%;
		background: #ffffff;
		overflow: hidden;
		user-select: none;
		touch-action: none;
	}

	.map-stage.is-zoomed {
		cursor: grab;
	}

	.map-stage.is-zoomed:active {
		cursor: grabbing;
	}

	.map-canvas {
		position: absolute;
		inset: 0;
		display: grid;
		width: 100%;
		height: 100%;
	}

	.map-canvas > :global(svg) {
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.map-canvas > :global(svg.icons-layer) {
		pointer-events: auto;
	}

	.map-mivo {
		cursor: pointer;
	}

	.mivo-motion {
		transform-origin: 0px 380px;
		animation: mivo-breathe 3.6s ease-in-out infinite;
	}

	.mivo-motion.mivo-bounce {
		animation: mivo-hop 0.48s cubic-bezier(0.22, 1, 0.36, 1), mivo-breathe 3.6s ease-in-out 0.48s infinite;
	}

	@keyframes mivo-breathe {
		0%, 100% { transform: translateY(0) scaleY(1); }
		50% { transform: translateY(-10px) scaleY(1.015); }
	}

	@keyframes mivo-hop {
		0% { transform: translateY(0) scale(1); }
		38% { transform: translateY(-58px) scale(1.06); }
		70% { transform: translateY(8px) scale(0.98); }
		100% { transform: translateY(0) scale(1); }
	}

	.mivo-halo {
		animation: halo-pulse 1.5s ease-in-out infinite alternate;
	}

	@keyframes halo-pulse {
		from { opacity: 0.55; }
		to { opacity: 1; }
	}

	.mivo-image {
		transition: filter 0.18s ease;
	}

	.map-mivo.mivo-active .mivo-image {
		filter: drop-shadow(0 0 26px rgba(56, 189, 248, 0.72));
	}

	.map-mivo.mivo-happy .mivo-image {
		filter: drop-shadow(0 0 26px rgba(34, 197, 94, 0.75));
	}

	.hint-glow-ring {
		animation: ring-pulse 0.65s ease-in-out infinite alternate;
	}

	.target-ring {
		animation: ring-pulse 0.7s ease-in-out infinite alternate;
	}

	@keyframes ring-pulse {
		from { opacity: 0.45; }
		to { opacity: 0.95; }
	}

	.icon-wrap {
		transition: transform 0.18s cubic-bezier(0.175, 0.885, 0.32, 1.275), filter 0.18s ease-out;
		cursor: pointer;
	}

	.icon-wrap.hovered-target {
		transform: scale(1.48);
		filter: drop-shadow(0px 8px 14px rgba(15, 23, 42, 0.42));
	}

	.icon-wrap.correct-drop {
		animation: correct-pulse 0.6s ease-out;
	}

	.icon-wrap.highlighted-hint {
		transform: scale(1.62);
		animation: vibrate-hint 0.45s ease-in-out infinite;
		filter: drop-shadow(0px 10px 22px rgba(22, 163, 74, 0.65));
	}

	@keyframes vibrate-hint {
		0% { transform: scale(1.62) translate(0, 0) rotate(0); }
		25% { transform: scale(1.65) translate(-2px, -1px) rotate(-1.5deg); }
		50% { transform: scale(1.6) translate(2px, -2px) rotate(1.5deg); }
		75% { transform: scale(1.65) translate(-1px, 2px) rotate(-1deg); }
		100% { transform: scale(1.62) translate(0, 0) rotate(0); }
	}

	@keyframes correct-pulse {
		0% { transform: scale(1); filter: drop-shadow(0 0 0 rgba(22, 163, 74, 0.8)); }
		45% { transform: scale(1.55); filter: drop-shadow(0 0 22px rgba(22, 163, 74, 0.85)); }
		100% { transform: scale(1); filter: drop-shadow(0 0 0 rgba(22, 163, 74, 0)); }
	}

	.drop-feedback {
		position: absolute;
		z-index: 28;
		pointer-events: none;
		transform: translate(-50%, -50%);
		padding: 6px 12px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 800;
		white-space: nowrap;
		box-shadow: 0 6px 16px rgba(15, 23, 42, 0.22);
		animation: float-up 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
	}

	.drop-feedback.correct {
		background: #16a34a;
		color: #ffffff;
	}

	.drop-feedback.wrong {
		background: #dc2626;
		color: #ffffff;
	}

	@keyframes float-up {
		0% {
			opacity: 0;
			transform: translate(-50%, -20%) scale(0.8);
		}
		20% {
			opacity: 1;
			transform: translate(-50%, -85%) scale(1.05);
		}
		100% {
			opacity: 0;
			transform: translate(-50%, -180%) scale(0.98);
		}
	}

	.zoom-controls {
		position: absolute;
		left: max(10px, env(safe-area-inset-left));
		top: 10px;
		z-index: 25;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.zoom-btn {
		width: 42px;
		height: 42px;
		border-radius: 12px;
		border: 1.5px solid #cbd5e1;
		background: rgba(255, 255, 255, 0.94);
		color: #0f172a;
		font-family: inherit;
		font-size: 14px;
		font-weight: 800;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
		backdrop-filter: blur(4px);
		transition: transform 0.1s ease, background 0.15s ease;
		-webkit-tap-highlight-color: transparent;
	}

	.zoom-btn:hover:not(:disabled) {
		background: #f8fafc;
	}

	.zoom-btn:active:not(:disabled) {
		transform: scale(0.93);
		background: #e2e8f0;
	}

	.zoom-btn:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.reset-btn {
		background: #1e293b;
		border-color: #1e293b;
		color: #ffffff;
	}

	.reset-btn:hover:not(:disabled) {
		background: #334155;
	}
</style>
