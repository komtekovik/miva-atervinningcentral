let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
		if (Ctx) {
			audioCtx = new Ctx();
		}
	}
	if (audioCtx && audioCtx.state === 'suspended') {
		audioCtx.resume().catch(() => {});
	}
	return audioCtx;
}

function playTone(
	freq: number,
	duration: number,
	type: OscillatorType = 'sine',
	volume = 0.08,
	delay = 0,
	endFreq?: number
) {
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime + delay;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();

	osc.type = type;
	osc.frequency.setValueAtTime(freq, now);
	if (endFreq !== undefined) {
		osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
	}

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

	osc.connect(gain);
	gain.connect(ctx.destination);

	osc.start(now);
	osc.stop(now + duration + 0.02);
}

export function vibrate(pattern: number | number[]) {
	if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
		try {
			navigator.vibrate(pattern);
		} catch {
			// Ignore unsupported or blocked vibration
		}
	}
}

export function playToss(enabled: boolean) {
	if (enabled) playTone(310, 0.14, 'sine', 0.055, 0, 580);
	vibrate(10);
}

export function playTargetSelect(enabled: boolean) {
	if (enabled) playTone(520, 0.05, 'triangle', 0.035, 0, 640);
	vibrate(8);
}

export function playCorrect(enabled: boolean) {
	if (enabled) {
		playTone(523.25, 0.14, 'triangle', 0.09, 0);
		playTone(659.25, 0.16, 'triangle', 0.09, 0.07);
		playTone(783.99, 0.22, 'sine', 0.08, 0.14);
	}
	vibrate(18);
}

export function playWrong(enabled: boolean) {
	if (enabled) {
		playTone(230, 0.14, 'sawtooth', 0.055, 0, 175);
		playTone(175, 0.18, 'sawtooth', 0.05, 0.1, 130);
	}
	vibrate([22, 35, 22]);
}

export function playHint(enabled: boolean) {
	if (enabled) {
		playTone(440, 0.11, 'sine', 0.06, 0);
		playTone(660, 0.18, 'sine', 0.06, 0.08);
	}
	vibrate(12);
}

export function playVictory(enabled: boolean) {
	if (enabled) {
		const notes = [523.25, 659.25, 783.99, 1046.5];
		notes.forEach((n, idx) => {
			playTone(n, 0.28, 'triangle', 0.09, idx * 0.09);
		});
	}
	vibrate([20, 40, 20, 40, 40]);
}
