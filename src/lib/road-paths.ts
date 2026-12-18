import type { Point, StationId } from './types';

export const HITCH_SPACING = 114; // Distance in SVG units from trailer center to car center

export type VehiclePose = {
	x: number;
	y: number;
	angleDeg: number;
	angleRad: number;
};

type Polyline = {
	points: Point[];
	cumDist: number[];
	length: number;
};

export type RoadCursor = {
	stationId: StationId;
	/** 'entry' = approach before entering loop; 'main' = main one-way loop; 'north' = Må's optional northern loop */
	branch: 'entry' | 'main' | 'north';
	/** Distance along the current branch polyline */
	dist: number;
	/** Current trailer lateral offset from GENOMFARTSFIL centerline (+ = right, - = left) */
	lateral: number;
	/** Current car lateral offset when mid-lane-change (defaults to `lateral` when parked straight) */
	carLateral?: number;
};

export type PlannedTrip = {
	stationId: StationId;
	/** Smooth combined road centerline polyline covering the entire trip plus trailer lead */
	path: Polyline;
	/** Distance along `path` where trailer stops */
	tripLength: number;
	/** Trailer lateral offset at the start of the trip (d = 0) */
	startLateral: number;
	/** Car lateral offset at the start of the trip (d = HITCH_SPACING) */
	startCarLateral: number;
	/** Target lateral offset at the end of the trip (0 when cruising in GENOMFARTSFIL) */
	endLateral: number;
	/** Resulting RoadCursor once trailer reaches `tripLength` */
	endCursor: RoadCursor;
};

function buildPolyline(points: Point[]): Polyline {
	const cleaned: Point[] = [];
	for (const pt of points) {
		const prev = cleaned[cleaned.length - 1];
		if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.5) {
			cleaned.push(pt);
		}
	}
	if (cleaned.length === 0) {
		return { points: [{ x: 0, y: 0 }], cumDist: [0], length: 0 };
	}
	const cumDist: number[] = [0];
	let total = 0;
	for (let i = 1; i < cleaned.length; i++) {
		total += Math.hypot(cleaned[i].x - cleaned[i - 1].x, cleaned[i].y - cleaned[i - 1].y);
		cumDist.push(total);
	}
	return { points: cleaned, cumDist, length: total };
}

function filletClosedLoop(pts: Point[], maxRadius = 68, samplesPerCorner = 6): Point[] {
	const n = pts.length;
	const out: Point[] = [];

	for (let i = 0; i < n; i++) {
		const prev = pts[(i - 1 + n) % n];
		const curr = pts[i];
		const next = pts[(i + 1) % n];

		const v1x = prev.x - curr.x;
		const v1y = prev.y - curr.y;
		const len1 = Math.hypot(v1x, v1y);
		const v2x = next.x - curr.x;
		const v2y = next.y - curr.y;
		const len2 = Math.hypot(v2x, v2y);

		if (len1 < 1 || len2 < 1) {
			out.push(curr);
			continue;
		}
		const dot = (v1x * v2x + v1y * v2y) / (len1 * len2);
		if (dot < -0.995) {
			out.push(curr);
			continue;
		}

		const r = Math.min(maxRadius, len1 * 0.42, len2 * 0.42);
		const pStart = { x: curr.x + (v1x / len1) * r, y: curr.y + (v1y / len1) * r };
		const pEnd = { x: curr.x + (v2x / len2) * r, y: curr.y + (v2y / len2) * r };

		for (let s = 0; s <= samplesPerCorner; s++) {
			const t = s / samplesPerCorner;
			const inv = 1 - t;
			out.push({
				x: inv * inv * pStart.x + 2 * inv * t * curr.x + t * t * pEnd.x,
				y: inv * inv * pStart.y + 2 * inv * t * curr.y + t * t * pEnd.y
			});
		}
	}

	return [...out, out[0]];
}

function filletOpenPolyline(pts: Point[], maxRadius = 68, samplesPerCorner = 6): Point[] {
	if (pts.length <= 2) return pts;
	const out: Point[] = [pts[0]];

	for (let i = 1; i < pts.length - 1; i++) {
		const prev = pts[i - 1];
		const curr = pts[i];
		const next = pts[i + 1];

		const v1x = prev.x - curr.x;
		const v1y = prev.y - curr.y;
		const len1 = Math.hypot(v1x, v1y);
		const v2x = next.x - curr.x;
		const v2y = next.y - curr.y;
		const len2 = Math.hypot(v2x, v2y);

		if (len1 < 1 || len2 < 1) {
			out.push(curr);
			continue;
		}
		const dot = (v1x * v2x + v1y * v2y) / (len1 * len2);
		if (dot < -0.995) {
			out.push(curr);
			continue;
		}

		const r = Math.min(maxRadius, len1 * 0.42, len2 * 0.42);
		const pStart = { x: curr.x + (v1x / len1) * r, y: curr.y + (v1y / len1) * r };
		const pEnd = { x: curr.x + (v2x / len2) * r, y: curr.y + (v2y / len2) * r };

		for (let s = 0; s <= samplesPerCorner; s++) {
			const t = s / samplesPerCorner;
			const inv = 1 - t;
			out.push({
				x: inv * inv * pStart.x + 2 * inv * t * curr.x + t * t * pEnd.x,
				y: inv * inv * pStart.y + 2 * inv * t * curr.y + t * t * pEnd.y
			});
		}
	}

	out.push(pts[pts.length - 1]);
	return out;
}

function samplePolylinePoint(poly: Polyline, dist: number): Point {
	const clamped = Math.max(0, Math.min(poly.length, dist));
	let lo = 0;
	let hi = poly.cumDist.length - 1;
	while (lo < hi - 1) {
		const mid = (lo + hi) >> 1;
		if (poly.cumDist[mid] <= clamped) lo = mid;
		else hi = mid;
	}
	const d0 = poly.cumDist[lo];
	const d1 = poly.cumDist[lo + 1] ?? d0;
	const t = d1 > d0 ? (clamped - d0) / (d1 - d0) : 0;
	const p0 = poly.points[lo];
	const p1 = poly.points[lo + 1] ?? p0;
	return {
		x: p0.x + (p1.x - p0.x) * t,
		y: p0.y + (p1.y - p0.y) * t
	};
}

function slicePolyline(poly: Polyline, startDist: number, endDist: number, step = 28): Point[] {
	const s = Math.max(0, Math.min(poly.length, startDist));
	const e = Math.max(s, Math.min(poly.length, endDist));
	const pts: Point[] = [samplePolylinePoint(poly, s)];
	for (let d = s + step; d < e; d += step) {
		pts.push(samplePolylinePoint(poly, d));
	}
	pts.push(samplePolylinePoint(poly, e));
	return pts;
}

function sliceClosedLoopForward(loop: Polyline, startDist: number, endDist: number, step = 28): Point[] {
	const len = loop.length;
	const s = ((startDist % len) + len) % len;
	const e = ((endDist % len) + len) % len;
	if (e >= s) {
		return slicePolyline(loop, s, e, step);
	}
	return [...slicePolyline(loop, s, len, step), ...slicePolyline(loop, 0, e, step)];
}

function findClosestDistOnPolyline(poly: Polyline, x: number, y: number): { dist: number; sq: number } {
	let bestDist = 0;
	let bestSq = Infinity;
	const step = 26;
	for (let d = 0; d <= poly.length; d += step) {
		const pt = samplePolylinePoint(poly, d);
		const sq = (pt.x - x) ** 2 + (pt.y - y) ** 2;
		if (sq < bestSq) {
			bestSq = sq;
			bestDist = d;
		}
	}
	const lo = Math.max(0, bestDist - step);
	const hi = Math.min(poly.length, bestDist + step);
	for (let d = lo; d <= hi; d += 4) {
		const pt = samplePolylinePoint(poly, d);
		const sq = (pt.x - x) ** 2 + (pt.y - y) ** 2;
		if (sq < bestSq) {
			bestSq = sq;
			bestDist = d;
		}
	}
	return { dist: bestDist, sq: bestSq };
}

// ============================================================================
// Exact SVG-measured GENOMFARTSFIL road networks for all 5 recycling stations
// ============================================================================

type StationNetwork = {
	entry: Polyline;
	main: Polyline;
	/** Optional Må northern detour branch (exits main at northSplitDist, rejoins main at northRejoinDist) */
	north?: {
		poly: Polyline;
		splitMainDist: number;
		rejoinMainDist: number;
	};
};

function buildMaNetwork(): StationNetwork {
	// Main short loop (skips northern turnaround completely when not needed!)
	// Bottom road (y=2929) -> East GENOMFARTSFIL UP (x=1479) -> Cross road LEFT (y=1354) -> West GENOMFARTSFIL DOWN (x=709) -> Bottom road
	const mainPts = filletClosedLoop(
		[
			{ x: 960, y: 2929 },
			{ x: 1479, y: 2929 },
			{ x: 1479, y: 1354 },
			{ x: 709, y: 1354 },
			{ x: 709, y: 2480 },
			{ x: 714, y: 2929 }
		],
		68,
		6
	);
	const main = buildPolyline(mainPts);
	const entry = buildPolyline(filletOpenPolyline([{ x: 400, y: 2929 }, mainPts[0]], 68, 6));

	// Optional northern detour branch (only taken for Gräs & löv, Stubbar, Sten & grus, Asfalt, Pallinsamling, Ris & grenar)
	// Leaves east GENOMFARTSFIL straight ahead at (1479, 1410) -> goes up & around above both white islands (y=487) -> rejoins cross road at (1330, 1354)
	const northPts = filletOpenPolyline(
		[
			{ x: 1479, y: 1410 },
			{ x: 1479, y: 1028 },
			{ x: 1801, y: 1028 },
			{ x: 1801, y: 487 },
			{ x: 1216, y: 487 },
			{ x: 1216, y: 1028 },
			{ x: 1425, y: 1028 },
			{ x: 1425, y: 1354 },
			{ x: 1310, y: 1354 }
		],
		64,
		6
	);
	const northPoly = buildPolyline(northPts);
	const splitMainDist = findClosestDistOnPolyline(main, 1479, 1410).dist;
	const rejoinMainDist = findClosestDistOnPolyline(main, 1310, 1354).dist;

	return {
		entry,
		main,
		north: {
			poly: northPoly,
			splitMainDist,
			rejoinMainDist
		}
	};
}

function buildOvalNetwork(entryRaw: Point[], loopRaw: Point[]): StationNetwork {
	const mainPts = filletClosedLoop(loopRaw, 68, 6);
	const main = buildPolyline(mainPts);
	const entry = buildPolyline(filletOpenPolyline([...entryRaw, mainPts[0]], 68, 6));
	return { entry, main };
}

// Bjästa & Husum exact GENOMFARTSFIL centerlines:
// - Left upward lane (containers only on right): dashed line at x=787.3, road left edge x=686 -> GENOMFARTSFIL center x=737 (exact arrow x=736!)
// - Right downward lane (containers on both sides): dashed lines x=1487.6..1567.2 -> GENOMFARTSFIL center x=1527 (exact arrow x=1530!)
const bjastaLoop: Point[] = [
	{ x: 737, y: 2620 },
	{ x: 737, y: 1120 },
	{ x: 855, y: 955 },
	{ x: 1410, y: 955 },
	{ x: 1527, y: 1120 },
	{ x: 1527, y: 2380 },
	{ x: 1515, y: 2480 },
	{ x: 1515, y: 2780 },
	{ x: 737, y: 2780 }
];

// Bredbyn & Björna exact GENOMFARTSFIL centerlines:
// - Right upward lane (containers only on left): dashed line at x=1685.9, road right edge x=1788 -> GENOMFARTSFIL center x=1737 (exact arrow x=1738!)
// - Left downward lane (containers on both sides): dashed lines x=893.1..974.0 -> GENOMFARTSFIL center x=934 (exact arrow x=931!)
const bredbynLoop: Point[] = [
	{ x: 1737, y: 2620 },
	{ x: 1737, y: 1120 },
	{ x: 1605, y: 956 },
	{ x: 1055, y: 956 },
	{ x: 934, y: 1120 },
	{ x: 934, y: 2400 },
	{ x: 934, y: 2811 },
	{ x: 1737, y: 2811 }
];

const bjornaLoop: Point[] = [
	{ x: 1200, y: 2811 },
	{ x: 1737, y: 2811 },
	{ x: 1737, y: 1120 },
	{ x: 1605, y: 956 },
	{ x: 1055, y: 956 },
	{ x: 934, y: 1120 },
	{ x: 934, y: 2400 },
	{ x: 934, y: 2811 }
];

const networks: Record<StationId, StationNetwork> = {
	må: buildMaNetwork(),
	bjästa: buildOvalNetwork([{ x: 400, y: 2780 }, { x: 737, y: 2780 }], bjastaLoop),
	husum: buildOvalNetwork([{ x: 400, y: 2780 }, { x: 737, y: 2780 }], bjastaLoop),
	bredbyn: buildOvalNetwork([{ x: 2100, y: 2811 }, { x: 1737, y: 2811 }], bredbynLoop),
	björna: buildOvalNetwork([{ x: 400, y: 2811 }], bjornaLoop)
};

// ============================================================================
// Public Cursor & Trip Planning API
// ============================================================================

export function createInitialCursor(stationId: StationId): RoadCursor {
	return {
		stationId,
		branch: 'entry',
		dist: 0,
		lateral: 0
	};
}

/** Builds a static parked trip (length 0) so the car & trailer render cleanly at `cursor` */
export function createStationaryTrip(cursor: RoadCursor): PlannedTrip {
	const net = networks[cursor.stationId];
	const leadPoints = getForwardLeadPoints(net, cursor.branch, cursor.dist, HITCH_SPACING + 60);
	const path = buildPolyline(leadPoints);
	const carLat = cursor.carLateral ?? cursor.lateral;
	return {
		stationId: cursor.stationId,
		path,
		tripLength: 0,
		startLateral: cursor.lateral,
		startCarLateral: carLat,
		endLateral: cursor.lateral,
		endCursor: { ...cursor, carLateral: carLat }
	};
}

function getForwardLeadPoints(
	net: StationNetwork,
	branch: 'entry' | 'main' | 'north',
	dist: number,
	leadLen: number
): Point[] {
	if (branch === 'entry') {
		const remain = net.entry.length - dist;
		if (remain >= leadLen) {
			return slicePolyline(net.entry, dist, dist + leadLen, 20);
		}
		return [
			...slicePolyline(net.entry, dist, net.entry.length, 20),
			...sliceClosedLoopForward(net.main, 0, leadLen - remain, 20)
		];
	}
	if (branch === 'north' && net.north) {
		const remain = net.north.poly.length - dist;
		if (remain >= leadLen) {
			return slicePolyline(net.north.poly, dist, dist + leadLen, 20);
		}
		return [
			...slicePolyline(net.north.poly, dist, net.north.poly.length, 20),
			...sliceClosedLoopForward(
				net.main,
				net.north.rejoinMainDist,
				net.north.rejoinMainDist + (leadLen - remain),
				20
			)
		];
	}
	return sliceClosedLoopForward(net.main, dist, dist + leadLen, 20);
}

function samplePoseOnPolyline(poly: Polyline, dist: number): VehiclePose {
	const d = Math.max(0, Math.min(poly.length, dist));
	const pt = samplePolylinePoint(poly, d);
	const look = 16;
	const ahead = samplePolylinePoint(poly, Math.min(poly.length, d + look));
	const behind = samplePolylinePoint(poly, Math.max(0, d - look));
	const angleRad = Math.atan2(ahead.y - behind.y, ahead.x - behind.x);
	return {
		x: pt.x,
		y: pt.y,
		angleRad,
		angleDeg: (angleRad * 180) / Math.PI
	};
}

// Guard band slightly larger than `look = 14` in sampleTripPose so tangent headings are C¹/C² continuous
const LATERAL_LOOK_PAD = 18;

/** C² quintic smootherstep: zero 1st AND 2nd derivative at both ends for buttery steering transitions */
function smootherstep(t: number): number {
	const c = Math.max(0, Math.min(1, t));
	return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Evaluates lateral offset from the GENOMFARTSFIL centerline at distance `d` along a PlannedTrip.
 * Preserves the EXACT starting trailer (d = 0) and car (d = HITCH_SPACING) lateral positions and
 * headings so there is ZERO jump or jerk when departing a side bay, pulling in, or redirecting mid-drive!
 */
export function evaluateTripLateral(trip: PlannedTrip, d: number): number {
	const tripLen = trip.tripLength;
	const latT = trip.startLateral;
	const latC = trip.startCarLateral;
	const endL = trip.endLateral;

	// Stationary trip: preserve exact vehicle body lateral profile
	if (tripLen < 4) {
		if (d <= 0) return latT;
		if (d >= HITCH_SPACING) return latC;
		return latT + (latC - latT) * smootherstep(d / HITCH_SPACING);
	}

	// Segment 1 [0, HITCH_SPACING]: exact starting body from trailer (0) to car (HITCH_SPACING)
	if (d <= 0) return latT;
	if (d <= HITCH_SPACING) {
		if (Math.abs(latC - latT) < 0.01) return latT;
		return latT + (latC - latT) * smootherstep(d / HITCH_SPACING);
	}

	// Segment 2 [HITCH_SPACING, startMerge]: tangent guard band right ahead of the car nose
	// Guarantees 0.000 px position jump and 0.000° heading jump at departure (tripDist = 0)
	const startMerge = HITCH_SPACING + LATERAL_LOOK_PAD;
	if (d <= startMerge) return latC;

	const finishPull = tripLen - LATERAL_LOOK_PAD;

	// Short hop along the SAME side bay: glide smoothly inside the bay without darting out & back
	if (
		tripLen < 520 &&
		Math.abs(latC) > 1 &&
		Math.sign(latC) === Math.sign(endL)
	) {
		if (Math.abs(endL - latC) < 0.5) return latC;
		const rampEnd = Math.max(startMerge + 120, finishPull);
		if (d >= rampEnd) return endL;
		return latC + (endL - latC) * smootherstep((d - startMerge) / (rampEnd - startMerge));
	}

	// Standard trip with room to merge cleanly out into GENOMFARTSFIL and/or pull into destination bay
	const span = finishPull - startMerge;
	if (span > 40) {
		if (d >= finishPull) return endL;

		const hasStartOffset = Math.abs(latC) > 1;
		const hasEndOffset = Math.abs(endL) > 1;

		if (hasStartOffset && !hasEndOffset) {
			const mergeLen = Math.min(300, span);
			if (d < startMerge + mergeLen) {
				return latC * (1 - smootherstep((d - startMerge) / mergeLen));
			}
			return 0;
		}

		if (!hasStartOffset && hasEndOffset) {
			const pullLen = Math.min(300, span);
			const pullStart = finishPull - pullLen;
			if (d > pullStart) {
				return endL * smootherstep((d - pullStart) / pullLen);
			}
			return 0;
		}

		if (hasStartOffset && hasEndOffset) {
			// Moderate forward lane-cross directly from one side bay to the opposite bay:
			// use one continuous diagonal S-curve over the full span instead of two pinched half-ramps
			if (Math.sign(latC) !== Math.sign(endL) && span < 340) {
				return latC + (endL - latC) * smootherstep((d - startMerge) / span);
			}
			const mergeLen = Math.min(280, span * 0.48);
			const pullLen = Math.min(280, span * 0.48);
			const pullStart = finishPull - pullLen;
			if (d < startMerge + mergeLen) {
				return latC * (1 - smootherstep((d - startMerge) / mergeLen));
			}
			if (d > pullStart) {
				return endL * smootherstep((d - pullStart) / pullLen);
			}
			return 0;
		}

		return 0;
	}

	// Ultra-short trip (tripLen <= startMerge + 40): smoothly steer over a gentle ramp without snapping
	if (Math.abs(endL - latC) < 0.5) return latC;
	const gentleLen = 180;
	if (d >= startMerge + gentleLen) return endL;
	return latC + (endL - latC) * smootherstep((d - startMerge) / gentleLen);
}

export function sampleTripPose(trip: PlannedTrip, d: number): VehiclePose {
	const clamped = Math.max(0, Math.min(trip.path.length, d));
	const base = samplePoseOnPolyline(trip.path, clamped);
	const lat = evaluateTripLateral(trip, clamped);

	const nx = -Math.sin(base.angleRad);
	const ny = Math.cos(base.angleRad);
	const x = base.x + nx * lat;
	const y = base.y + ny * lat;

	const look = 14;
	const dAhead = Math.min(trip.path.length, clamped + look);
	const dBehind = Math.max(0, clamped - look);
	const bAhead = samplePoseOnPolyline(trip.path, dAhead);
	const bBehind = samplePoseOnPolyline(trip.path, dBehind);
	const latAhead = evaluateTripLateral(trip, dAhead);
	const latBehind = evaluateTripLateral(trip, dBehind);

	const ax = bAhead.x + -Math.sin(bAhead.angleRad) * latAhead;
	const ay = bAhead.y + Math.cos(bAhead.angleRad) * latAhead;
	const bx = bBehind.x + -Math.sin(bBehind.angleRad) * latBehind;
	const by = bBehind.y + Math.cos(bBehind.angleRad) * latBehind;

	const angleRad = Math.atan2(ay - by, ax - bx);

	return {
		x,
		y,
		angleRad,
		angleDeg: (angleRad * 180) / Math.PI
	};
}

export function sampleTripCurvature(trip: PlannedTrip, carDist: number): number {
	const a = samplePoseOnPolyline(trip.path, carDist);
	const b = samplePoseOnPolyline(trip.path, Math.min(trip.path.length, carDist + 110));
	let diff = Math.abs(b.angleRad - a.angleRad);
	if (diff > Math.PI) diff = 2 * Math.PI - diff;
	return Math.min(1, diff / (Math.PI * 0.45));
}

/**
 * Computes safe pull-in offset off GENOMFARTSFIL into the side bay beside (targetX, targetY).
 * Positive = right of travel direction, negative = left of travel direction.
 */
function computePullInLateral(
	stationId: StationId,
	stopPose: VehiclePose,
	curvature: number,
	targetX: number,
	targetY: number
): number {
	if (curvature > 0.35) return 0;

	const nx = -Math.sin(stopPose.angleRad);
	const ny = Math.cos(stopPose.angleRad);
	const signedSide = (targetX - stopPose.x) * nx + (targetY - stopPose.y) * ny;
	if (Math.abs(signedSide) < 25) return 0;

	const wantRight = signedSide > 0;
	const { x, y } = stopPose;

	if (stationId === 'må') {
		// East GENOMFARTSFIL going UP (x=1479): pull-in bay on RIGHT (toward east containers)
		if (Math.abs(x - 1479) < 30 && y >= 1340 && y <= 2620) {
			return wantRight ? 124 : 0;
		}
		// West GENOMFARTSFIL going DOWN (x=709): bays on BOTH sides!
		if (Math.abs(x - 709) < 30 && y >= 1520 && y <= 2530) {
			return wantRight ? 102 : -84;
		}
		// North east bay going UP (x=1801)
		if (Math.abs(x - 1801) < 30 && y >= 560 && y <= 980) {
			return wantRight ? 54 : 0;
		}
		// North west bay going DOWN (x=1216)
		if (Math.abs(x - 1216) < 30 && y >= 560 && y <= 980) {
			return wantRight ? 54 : 0;
		}
		// East-west cross road going LEFT (y=1354)
		if (Math.abs(y - 1354) < 30 && x >= 800 && x <= 1310) {
			return wantRight ? 26 : 0;
		}
		return 0;
	}

	if (stationId === 'bjästa' || stationId === 'husum') {
		// Left lane going UP (GENOMFARTSFIL x=737, dashed line x=787.3, road right edge x=875)
		// Pull cleanly into the RIGHT bay (x=831 -> +94!)
		if (Math.abs(x - 737) < 32 && y >= 1340 && y <= 2380) {
			return wantRight ? 92 : 0;
		}
		// Right lane going DOWN (GENOMFARTSFIL x=1527, dashed lines 1487.6..1567.2)
		if (Math.abs(x - 1527) < 32 && y >= 1340 && y <= 2320) {
			return wantRight ? 54 : -94;
		}
		return 0;
	}

	if (stationId === 'bredbyn' || stationId === 'björna') {
		// Right lane going UP (GENOMFARTSFIL x=1737, dashed line x=1685.9, road left edge x=1596.8)
		// Pull cleanly into the LEFT bay (x=1643 -> -94!)
		if (Math.abs(x - 1737) < 32 && y >= 1340 && y <= 2380) {
			return wantRight ? 0 : -92;
		}
		// Left lane going DOWN (GENOMFARTSFIL x=934, dashed lines 893.1..974.0)
		if (Math.abs(x - 934) < 32 && y >= 1340 && y <= 2320) {
			return wantRight ? 96 : -54;
		}
		return 0;
	}

	return 0;
}

/**
 * Plans a strictly-forward trip from `cursor` to the road spot nearest `(targetX, targetY)`.
 * On Må, it automatically takes the short main loop (turning left at the cross road) and
 * ONLY detours into the northern loop when the target is actually in the northern section!
 */
export function planForwardTrip(
	cursor: RoadCursor,
	targetX: number,
	targetY: number,
	options: { pullIn: boolean; tolerance?: number; allowCarryBack?: boolean }
): PlannedTrip {
	const net = networks[cursor.stationId];
	const tolerance = options.tolerance ?? 85;
	const allowCarryBack = options.allowCarryBack ?? options.pullIn;

	// Decide which branch the destination belongs to
	const mainMatch = findClosestDistOnPolyline(net.main, targetX, targetY);
	let destBranch: 'main' | 'north' = 'main';
	let destDist = mainMatch.dist;

	// Only enter Må's northern loop if the target is genuinely in the northern section (y < 1100)
	// AND strictly closer to the northern branch than the main loop
	if (net.north && targetY < 1100) {
		const northMatch = findClosestDistOnPolyline(net.north.poly, targetX, targetY);
		if (northMatch.sq < mainMatch.sq) {
			destBranch = 'north';
			destDist = northMatch.dist;
		}
	}

	// Compute desired stop pose & pull-in lateral at destination
	const destPoly = destBranch === 'north' && net.north ? net.north.poly : net.main;
	const stopPose = samplePoseOnPolyline(destPoly, destDist);
	const stopCurv = (() => {
		const a = samplePoseOnPolyline(destPoly, destDist);
		const b = samplePoseOnPolyline(destPoly, Math.min(destPoly.length, destDist + 100));
		let diff = Math.abs(b.angleRad - a.angleRad);
		if (diff > Math.PI) diff = 2 * Math.PI - diff;
		return Math.min(1, diff / (Math.PI * 0.45));
	})();

	const endLateral = options.pullIn
		? computePullInLateral(cursor.stationId, stopPose, stopCurv, targetX, targetY)
		: 0;

	// Check if already parked right at the destination on the SAME side
	const sameBranch = cursor.branch === destBranch;
	let signedAhead = Infinity;
	if (sameBranch) {
		if (destBranch === 'main') {
			const len = net.main.length;
			let diff = destDist - cursor.dist;
			if (diff > len / 2) diff -= len;
			if (diff < -len / 2) diff += len;
			signedAhead = diff;
		} else {
			signedAhead = destDist - cursor.dist;
		}
	}

	const startCarLat = cursor.carLateral ?? cursor.lateral;
	const sameSide = Math.abs(endLateral - startCarLat) <= 40;
	const oppositeBay =
		Math.abs(endLateral) > 20 &&
		Math.abs(startCarLat) > 20 &&
		Math.sign(endLateral) !== Math.sign(startCarLat);

	// Real-world carrying range from the parked trailer (~2-3 containers behind, or right across the same lane)
	const curPoly =
		cursor.branch === 'entry'
			? net.entry
			: cursor.branch === 'north' && net.north
				? net.north.poly
				: net.main;
	const curPose = samplePoseOnPolyline(curPoly, cursor.dist);
	const curTrailerX = curPose.x + -Math.sin(curPose.angleRad) * cursor.lateral;
	const curTrailerY = curPose.y + Math.cos(curPose.angleRad) * cursor.lateral;
	const carryDist = Math.hypot(targetX - curTrailerX, targetY - curTrailerY);

	if (sameBranch) {
		// Already parked right beside the target on the same side (tiny ahead or behind)
		if (Math.abs(signedAhead) <= tolerance && sameSide) {
			return createStationaryTrip({ ...cursor });
		}

		// Target is close enough behind (or right across the same lane) to walk/carry from the trailer
		// instead of driving a whole extra lap around the recycling center!
		if (allowCarryBack) {
			const canCarryBehindSameSide = sameSide && signedAhead <= 10 && signedAhead >= -390 && carryDist <= 420;
			const canCarryAcrossLane =
				!sameSide && signedAhead >= -280 && signedAhead <= 165 && carryDist <= 380;

			if (canCarryBehindSameSide || canCarryAcrossLane) {
				return createStationaryTrip({ ...cursor });
			}
		}
	}

	// Build strictly-forward point sequence from `cursor` to `(destBranch, destDist)`
	const routePts: Point[] = [];
	const pushPts = (pts: Point[]) => {
		for (const p of pts) routePts.push(p);
	};

	let workBranch: 'entry' | 'main' | 'north' = cursor.branch;
	let workDist = cursor.dist;

	// Step A: If on entry approach, drive onto main loop at dist 0
	if (workBranch === 'entry') {
		pushPts(slicePolyline(net.entry, workDist, net.entry.length, 26));
		workBranch = 'main';
		workDist = 0;
	}

	// Step B: If currently inside Må's northern loop
	if (workBranch === 'north' && net.north) {
		if (destBranch === 'north' && destDist > workDist + 4) {
			// Target is ahead of us inside the northern loop -> drive straight there!
			pushPts(slicePolyline(net.north.poly, workDist, destDist, 26));
			workDist = destDist;
		} else {
			// Exit northern loop forward onto main loop at rejoinMainDist
			pushPts(slicePolyline(net.north.poly, workDist, net.north.poly.length, 26));
			workBranch = 'main';
			workDist = net.north.rejoinMainDist;
		}
	}

	// Step C: Now on `main` (unless already arrived on `north`)
	if (workBranch === 'main') {
		if (destBranch === 'main') {
			// Drive strictly forward along the short main loop (NEVER enters north!)
			// Only force a full forward lap when the destination is behind us on the opposite side;
			// if it is AHEAD of us on the same lane, drive directly forward across into it!
			if (sameBranch && signedAhead <= 6 && !sameSide) {
				const mid = (workDist + net.main.length * 0.5) % net.main.length;
				pushPts(sliceClosedLoopForward(net.main, workDist, mid, 26));
				pushPts(sliceClosedLoopForward(net.main, mid, destDist, 26));
			} else {
				pushPts(sliceClosedLoopForward(net.main, workDist, destDist, 26));
			}
			workDist = destDist;
		} else if (destBranch === 'north' && net.north) {
			// Drive forward on main to the northern split, then up into north to destDist
			pushPts(sliceClosedLoopForward(net.main, workDist, net.north.splitMainDist, 26));
			pushPts(slicePolyline(net.north.poly, 0, destDist, 26));
			workBranch = 'north';
			workDist = destDist;
		}
	}

	const tripBody = buildPolyline(routePts);
	const tripLength = tripBody.length;

	// If the target is only a very short distance ahead (< 242 units) on a different lateral side,
	// stop cleanly in GENOMFARTSFIL beside it rather than making an overly sharp sideways maneuver
	const finalEndLateral =
		(Math.abs(startCarLat) <= 1 || oppositeBay) &&
		Math.abs(endLateral) > 1 &&
		tripLength < HITCH_SPACING + LATERAL_LOOK_PAD + 110
			? 0
			: endLateral;

	// Append forward lead beyond the stop point so the car (HITCH_SPACING ahead of trailer) has smooth geometry
	const leadPts = getForwardLeadPoints(net, destBranch, destDist, HITCH_SPACING + 60);
	const fullPath = buildPolyline([...routePts, ...leadPts]);

	const trip: PlannedTrip = {
		stationId: cursor.stationId,
		path: fullPath,
		tripLength,
		startLateral: cursor.lateral,
		startCarLateral: startCarLat,
		endLateral: finalEndLateral,
		endCursor: {
			stationId: cursor.stationId,
			branch: destBranch,
			dist: destDist,
			lateral: finalEndLateral,
			carLateral: finalEndLateral
		}
	};
	trip.endCursor.lateral = evaluateTripLateral(trip, tripLength);
	trip.endCursor.carLateral = evaluateTripLateral(trip, tripLength + HITCH_SPACING);
	return trip;
}

/**
 * Resolves the exact RoadCursor at any intermediate distance `d` along an active PlannedTrip
 * so the player can seamlessly redirect the car mid-drive without any jump.
 */
export function resolveCursorAtTripDist(trip: PlannedTrip, d: number): RoadCursor {
	const clampedD = Math.max(0, Math.min(trip.tripLength, d));
	const lat = evaluateTripLateral(trip, clampedD);
	const carLat = evaluateTripLateral(trip, clampedD + HITCH_SPACING);

	if (clampedD >= trip.tripLength - 2) {
		return {
			...trip.endCursor,
			lateral: lat,
			carLateral: carLat
		};
	}
	const net = networks[trip.stationId];
	const basePt = samplePolylinePoint(trip.path, clampedD);

	const mainMatch = findClosestDistOnPolyline(net.main, basePt.x, basePt.y);
	const entryMatch = findClosestDistOnPolyline(net.entry, basePt.x, basePt.y);
	let bestBranch: 'entry' | 'main' | 'north' = 'main';
	let bestDist = mainMatch.dist;
	let bestSq = mainMatch.sq;

	if (entryMatch.sq + 1 < bestSq && clampedD < net.entry.length) {
		bestBranch = 'entry';
		bestDist = entryMatch.dist;
		bestSq = entryMatch.sq;
	}

	if (net.north && basePt.y < 1300) {
		const northMatch = findClosestDistOnPolyline(net.north.poly, basePt.x, basePt.y);
		if (northMatch.sq < bestSq) {
			bestBranch = 'north';
			bestDist = northMatch.dist;
		}
	}

	return {
		stationId: trip.stationId,
		branch: bestBranch,
		dist: bestDist,
		lateral: lat,
		carLateral: carLat
	};
}

export type ViewportRect = {
	x: number;
	y: number;
	w: number;
	h: number;
};

/**
 * Plans a strictly-forward trip along GENOMFARTSFIL that drives the car+trailer ONLY as far
 * as needed to just enter the visible zoomed viewport (stopping cleanly just inside the edge
 * rather than driving all the way to the center). Returns null if no road passes through the viewport.
 */
export function planForwardTripIntoViewport(
	cursor: RoadCursor,
	viewport: ViewportRect
): PlannedTrip | null {
	const net = networks[cursor.stationId];

	// Inner margin so the whole car + trailer sit comfortably just inside the screen edge
	const padX = Math.min(viewport.w * 0.14, 120);
	const padY = Math.min(viewport.h * 0.14, 130);
	const minX = viewport.x + padX;
	const maxX = viewport.x + viewport.w - padX;
	const minY = viewport.y + padY;
	const maxY = viewport.y + viewport.h - padY;

	const isInside = (p: Point) => p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY;

	// Helper: build a candidate full forward loop starting at `cursor` and find the FIRST
	// distance along it where both trailer (d) and car (d + HITCH_SPACING) are inside the viewport.
	const findFirstEntryOnRoute = (
		routePts: Point[],
		mapDistToCursor: (d: number) => RoadCursor
	): PlannedTrip | null => {
		const poly = buildPolyline(routePts);
		if (poly.length <= HITCH_SPACING + 20) return null;

		const maxSearch = poly.length - HITCH_SPACING;
		const step = 18;
		let foundDist: number | null = null;

		for (let d = 24; d <= maxSearch; d += step) {
			const trailerPt = samplePolylinePoint(poly, d);
			const carPt = samplePolylinePoint(poly, d + HITCH_SPACING);
			if (isInside(trailerPt) && isInside(carPt)) {
				// Refine slightly backwards so we stop right as we fully enter
				let refined = d;
				for (let rd = Math.max(24, d - step); rd < d; rd += 4) {
					if (
						isInside(samplePolylinePoint(poly, rd)) &&
						isInside(samplePolylinePoint(poly, rd + HITCH_SPACING))
					) {
						refined = rd;
						break;
					}
				}
				foundDist = refined;
				break;
			}
		}

		if (foundDist === null) return null;

		const endCursor = mapDistToCursor(foundDist);
		const tripPts = slicePolyline(poly, 0, foundDist, 24);
		const leadPts = getForwardLeadPoints(net, endCursor.branch, endCursor.dist, HITCH_SPACING + 60);
		const fullPath = buildPolyline([...tripPts, ...leadPts]);

		const startCarLat = cursor.carLateral ?? cursor.lateral;
		const trip: PlannedTrip = {
			stationId: cursor.stationId,
			path: fullPath,
			tripLength: foundDist,
			startLateral: cursor.lateral,
			startCarLateral: startCarLat,
			endLateral: 0,
			endCursor: { ...endCursor, lateral: 0, carLateral: 0 }
		};
		trip.endCursor.lateral = evaluateTripLateral(trip, foundDist);
		trip.endCursor.carLateral = evaluateTripLateral(trip, foundDist + HITCH_SPACING);
		return trip;
	};

	// Candidate 1: Strictly forward along the main loop (never enters Må's northern detour unnecessarily)
	const buildMainLap = () => {
		const segments: Array<{ branch: 'entry' | 'main' | 'north'; poly: Polyline; start: number; end: number }> = [];
		let b = cursor.branch;
		let d = cursor.dist;

		if (b === 'entry') {
			segments.push({ branch: 'entry', poly: net.entry, start: d, end: net.entry.length });
			b = 'main';
			d = 0;
		}
		if (b === 'north' && net.north) {
			segments.push({ branch: 'north', poly: net.north.poly, start: d, end: net.north.poly.length });
			b = 'main';
			d = net.north.rejoinMainDist;
		}
		// One full lap + lead around main
		segments.push({ branch: 'main', poly: net.main, start: d, end: net.main.length });
		segments.push({ branch: 'main', poly: net.main, start: 0, end: Math.min(net.main.length, d + HITCH_SPACING + 40) });
		return segments;
	};

	// Candidate 2 (Må only): Forward into the northern detour if the viewport is focused up there
	const buildNorthLap = () => {
		if (!net.north) return null;
		const segments: Array<{ branch: 'entry' | 'main' | 'north'; poly: Polyline; start: number; end: number }> = [];
		let b = cursor.branch;
		let d = cursor.dist;

		if (b === 'entry') {
			segments.push({ branch: 'entry', poly: net.entry, start: d, end: net.entry.length });
			b = 'main';
			d = 0;
		}
		if (b === 'north') {
			segments.push({ branch: 'north', poly: net.north.poly, start: d, end: net.north.poly.length });
			b = 'main';
			d = net.north.rejoinMainDist;
		}
		// Drive main to north split, then through north, then rejoin main
		if (d <= net.north.splitMainDist) {
			segments.push({ branch: 'main', poly: net.main, start: d, end: net.north.splitMainDist });
		} else {
			segments.push({ branch: 'main', poly: net.main, start: d, end: net.main.length });
			segments.push({ branch: 'main', poly: net.main, start: 0, end: net.north.splitMainDist });
		}
		segments.push({ branch: 'north', poly: net.north.poly, start: 0, end: net.north.poly.length });
		segments.push({
			branch: 'main',
			poly: net.main,
			start: net.north.rejoinMainDist,
			end: Math.min(net.main.length, net.north.rejoinMainDist + HITCH_SPACING + 40)
		});
		return segments;
	};

	const evalSegments = (
		segments: Array<{ branch: 'entry' | 'main' | 'north'; poly: Polyline; start: number; end: number }>
	): PlannedTrip | null => {
		const pts: Point[] = [];
		const ranges: Array<{ branch: 'entry' | 'main' | 'north'; segStart: number; cumStart: number; cumEnd: number }> = [];
		let acc = 0;

		for (const seg of segments) {
			if (seg.end <= seg.start + 0.5) continue;
			const sliced = slicePolyline(seg.poly, seg.start, seg.end, 24);
			const segLen = buildPolyline(sliced).length;
			ranges.push({ branch: seg.branch, segStart: seg.start, cumStart: acc, cumEnd: acc + segLen });
			for (const p of sliced) pts.push(p);
			acc += segLen;
		}

		return findFirstEntryOnRoute(pts, (dist) => {
			for (const r of ranges) {
				if (dist <= r.cumEnd + 0.5) {
					return {
						stationId: cursor.stationId,
						branch: r.branch,
						dist: r.segStart + Math.max(0, dist - r.cumStart),
						lateral: 0
					};
				}
			}
			const last = ranges[ranges.length - 1];
			return {
				stationId: cursor.stationId,
				branch: last?.branch ?? 'main',
				dist: last ? last.segStart + (last.cumEnd - last.cumStart) : 0,
				lateral: 0
			};
		});
	};

	// Prefer the short main loop; only check Må's northern loop if main doesn't pass through the viewport
	const mainResult = evalSegments(buildMainLap());
	if (mainResult) return mainResult;

	const northSegs = buildNorthLap();
	if (northSegs) {
		return evalSegments(northSegs);
	}

	return null;
}
