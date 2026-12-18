import type { Component } from 'svelte';

export type StationId = 'må' | 'bjästa' | 'björna' | 'husum' | 'bredbyn';

export type CategoryData = {
	id: string;
	title: string;
	description: string;
	note?: string;
	color: string;
};

export type TrashItem = {
	name: string;
	targetId: string;
	icon: string;
	iconId: string;
	broken?: boolean;
	category: string;
};

export type MapItem = {
	id: string;
	component: Component<Record<string, unknown>> | { default: Component<Record<string, unknown>> };
	x: number;
	y: number;
	w: number;
	h: number;
};

export type MapBounds = {
	x: number;
	y: number;
	w: number;
	h: number;
};

export type StationMeta = {
	id: StationId;
	name: string;
	color: string;
	isHard?: boolean;
	bounds: MapBounds;
};

export type Point = {
	x: number;
	y: number;
};

export type MessageTone = 'neutral' | 'success' | 'error' | 'hint';

export type DropFeedback = {
	id: number;
	x: number;
	y: number;
	type: 'correct' | 'wrong';
	label: string;
};
