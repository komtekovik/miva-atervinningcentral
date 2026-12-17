import type { StationId, StationMeta } from './types';

export const stations: StationMeta[] = [
	{
		id: 'björna',
		name: 'Björna',
		color: '#8e44ad',
		bounds: { x: 200, y: 840, w: 2220, h: 2500 }
	},
	{
		id: 'bredbyn',
		name: 'Bredbyn',
		color: '#c0392b',
		bounds: { x: 60, y: 840, w: 2220, h: 2500 }
	},
	{
		id: 'bjästa',
		name: 'Bjästa',
		color: '#2980b9',
		bounds: { x: 200, y: 840, w: 2220, h: 2480 }
	},
	{
		id: 'husum',
		name: 'Husum',
		color: '#e67e22',
		bounds: { x: 200, y: 840, w: 2220, h: 2480 }
	},
	{
		id: 'må',
		name: 'Må',
		color: '#27ae60',
		isHard: true,
		bounds: { x: 115, y: 225, w: 2310, h: 3240 }
	}
];

export const stationMap: Record<StationId, StationMeta> = Object.fromEntries(
	stations.map((s) => [s.id, s])
) as Record<StationId, StationMeta>;

export const config = {
	map: {
		width: 2481,
		height: 3508
	},
	roundLength: 15,
	hint: {
		width: 600,
		height: 920
	},
	drop: {
		minRadiusSvg: 75,
		maxRadiusSvg: 135,
		touchTargetPx: 34,
		mouseTargetPx: 26,
		barrierRadius: 210
	},
	zoom: {
		min: 1,
		max: 3.5,
		step: 0.5
	},
	startPos: {
		må: { x: 400, y: 2930 },
		bjästa: { x: 400, y: 2780 },
		björna: { x: 400, y: 2810 },
		husum: { x: 400, y: 2780 },
		bredbyn: { x: 2100, y: 2811 }
	} satisfies Record<StationId, { x: number; y: number }>,
	hintPos: {
		må: { x: 2090, y: 2980 },
		bjästa: { x: 2090, y: 2830 },
		björna: { x: 2090, y: 2860 },
		husum: { x: 2090, y: 2830 },
		bredbyn: { x: 370, y: 2861 }
	} satisfies Record<StationId, { x: number; y: number }>,
	timeouts: {
		correctDrop: 650,
		wrongDrop: 550,
		tooltip: 180,
		feedbackDuration: 900
	}
};

export function getStars(time: number | null): number {
	if (time === null) return 0;
	if (time <= 20) return 5;
	if (time <= 32) return 4;
	if (time <= 45) return 3;
	if (time <= 65) return 2;
	return 1;
}

export function formatTime(seconds: number): string {
	const mins = Math.floor(seconds / 60);
	const secs = seconds % 60;
	if (mins === 0) return `${secs} s`;
	return `${mins}:${secs.toString().padStart(2, '0')}`;
}
