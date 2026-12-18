<script lang="ts">
	interface Props {
		iconId: string;
		broken?: boolean;
		size?: number;
		x?: number;
		y?: number;
		width?: number;
		height?: number;
		class?: string;
	}

	let {
		iconId,
		broken = false,
		size = 40,
		x = undefined,
		y = undefined,
		width = undefined,
		height = undefined,
		class: className = ''
	}: Props = $props();

	let w = $derived(width ?? size);
	let h = $derived(height ?? size);
</script>

<svg
	{x}
	{y}
	width={w}
	height={h}
	viewBox="0 0 64 64"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	class="trash-svg-icon {className}"
	aria-hidden="true"
>
	{#if iconId === 'wood-chair'}
		<!-- Wooden chair -->
		<rect x="19" y="10" width="26" height="19" rx="3" fill="#d99a5b" stroke="#1e293b" stroke-width="2.4" />
		<line x1="25" y1="15" x2="25" y2="24" stroke="#9a5f2b" stroke-width="2.4" />
		<line x1="32" y1="15" x2="32" y2="24" stroke="#9a5f2b" stroke-width="2.4" />
		<line x1="39" y1="15" x2="39" y2="24" stroke="#9a5f2b" stroke-width="2.4" />
		<rect x="15" y="29" width="34" height="8" rx="2.5" fill="#c07d3f" stroke="#1e293b" stroke-width="2.4" />
		<line x1="20" y1="37" x2="18" y2="55" stroke="#9a5f2b" stroke-width="4" />
		<line x1="20" y1="37" x2="18" y2="55" stroke="#1e293b" stroke-width="1.6" />
		<line x1="44" y1="37" x2={broken ? 49 : 46} y2={broken ? 53 : 55} stroke="#9a5f2b" stroke-width="4" />
		<line x1="44" y1="37" x2={broken ? 49 : 46} y2={broken ? 53 : 55} stroke="#1e293b" stroke-width="1.6" />
		<line x1="20" y1="46" x2="44" y2="46" stroke="#9a5f2b" stroke-width="2.6" />

	{:else if iconId === 'bike'}
		<!-- Bicycle -->
		<circle cx="17" cy="43" r="10.5" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.6" />
		<circle cx="17" cy="43" r="3" fill="#64748b" />
		<ellipse cx="47" cy="43" rx={broken ? 8.5 : 10.5} ry="10.5" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.6" />
		<circle cx="47" cy="43" r="3" fill="#64748b" />
		<path d="M17 43 L29 26 L44 26 L31 43 Z" stroke="#0284c7" stroke-width="3.2" fill="none" />
		<path d="M47 43 L41 19 L47 19" stroke="#1e293b" stroke-width="2.8" fill="none" />
		<line x1="29" y1="26" x2="26" y2="20" stroke="#1e293b" stroke-width="2.8" />
		<line x1="22" y1="20" x2="31" y2="20" stroke="#1e293b" stroke-width="3.5" />

	{:else if iconId === 'vase'}
		<!-- Decorative ceramic vase -->
		<path d="M25 11 H39 L37 18 C44 24 46 34 42 46 C40 51 37 54 32 54 C27 54 24 51 22 46 C18 34 20 24 27 18 Z" fill="#38bdf8" stroke="#1e293b" stroke-width="2.4" />
		<path d="M21 31 Q32 36 43 31" stroke="#fef08a" stroke-width="3" fill="none" />
		<path d="M21 39 Q32 44 43 39" stroke="#e0f2fe" stroke-width="2.4" fill="none" />
		<rect x="23" y="9" width="18" height="4.5" rx="2" fill="#0284c7" stroke="#1e293b" stroke-width="2.2" />

	{:else if iconId === 'cutlery'}
		<!-- Fork & knife -->
		<path d="M21 11 V23 C21 27 25 29 25 29 V53" stroke="#94a3b8" stroke-width="4.5" />
		<path d="M17 11 V22 C17 26 21 28 21 28 M25 11 V22 C25 26 21 28 21 28 M21 11 V28 V53" stroke="#1e293b" stroke-width="2.2" />
		<path d="M41 10 C47 12 48 22 46 31 H41 V53" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<line x1="41" y1="10" x2="41" y2="53" stroke="#1e293b" stroke-width="2.4" />
		<rect x="38.5" y="33" width="5" height="20" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'pot'}
		<!-- Stainless steel cooking pot -->
		<rect x="8" y="29" width="7" height="5" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="2.2" />
		<rect x="49" y="29" width="7" height="5" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="2.2" />
		<path d="M15 24 H49 V45 C49 50 45 53 40 53 H24 C19 53 15 50 15 45 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<rect x="19" y="29" width="6" height="18" rx="2" fill="#f8fafc" opacity="0.7" />
		<path d="M13 24 C13 18 20 15 32 15 C44 15 51 18 51 24 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
		<rect x="27" y="10" width="10" height="5" rx="2.5" fill="#475569" stroke="#1e293b" stroke-width="2.2" />

	{:else if iconId === 'armchair'}
		<!-- Upholstered armchair -->
		<rect x="16" y="12" width="32" height="24" rx="7" fill="#f59e0b" stroke="#1e293b" stroke-width="2.4" />
		<rect x="14" y="32" width="36" height="14" rx="4" fill="#fbbf24" stroke="#1e293b" stroke-width="2.4" />
		<rect x="9" y="25" width="9" height="21" rx="4.5" fill="#d97706" stroke="#1e293b" stroke-width="2.4" />
		<rect x="46" y="25" width="9" height="21" rx="4.5" fill="#d97706" stroke="#1e293b" stroke-width="2.4" />
		<line x1="16" y1="46" x2="15" y2="54" stroke="#78350f" stroke-width="3.5" />
		<line x1="48" y1="46" x2="49" y2="54" stroke="#78350f" stroke-width="3.5" />

	{:else if iconId === 'sofa'}
		<!-- Plush 2-seater sofa -->
		<rect x="11" y="17" width="42" height="20" rx="6" fill="#6366f1" stroke="#1e293b" stroke-width="2.4" />
		<line x1="32" y1="18" x2="32" y2="36" stroke="#3730a3" stroke-width="2.2" />
		<rect x="10" y="33" width="44" height="14" rx="4" fill="#818cf8" stroke="#1e293b" stroke-width="2.4" />
		<rect x="6" y="27" width="8" height="20" rx="4" fill="#4f46e5" stroke="#1e293b" stroke-width="2.4" />
		<rect x="50" y="27" width="8" height="20" rx="4" fill="#4f46e5" stroke="#1e293b" stroke-width="2.4" />
		<line x1="13" y1="47" x2="12" y2="53" stroke="#1e293b" stroke-width="3.2" />
		<line x1="51" y1="47" x2="52" y2="53" stroke="#1e293b" stroke-width="3.2" />

	{:else if iconId === 'bed'}
		<!-- Bed -->
		<rect x="9" y="18" width="6" height="33" rx="2" fill="#92400e" stroke="#1e293b" stroke-width="2.2" />
		<rect x="49" y="28" width="6" height="23" rx="2" fill="#92400e" stroke="#1e293b" stroke-width="2.2" />
		<rect x="14" y="33" width="36" height="11" rx="2" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.2" />
		<rect x="15" y="24" width="13" height="9" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="2" />
		<path d="M27 28 H50 V40 H27 Z" fill="#60a5fa" stroke="#1e293b" stroke-width="2.2" />
		<rect x="11" y="42" width="42" height="5" rx="1.5" fill="#b45309" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'mattress'}
		<!-- Quilted thick mattress -->
		<path d="M8 31 L24 19 L56 26 L40 42 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" />
		<path d="M8 31 V40 L40 50 V42 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<path d="M40 42 V50 L56 35 V26 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
		<circle cx="24" cy="29" r="2" fill="#64748b" />
		<circle cx="34" cy="32" r="2" fill="#64748b" />
		<circle cx="43" cy="29" r="2" fill="#64748b" />

	{:else if iconId === 'dresser'}
		<!-- Wooden chest of drawers -->
		<rect x="13" y="13" width="38" height="39" rx="3" fill="#c07d3f" stroke="#1e293b" stroke-width="2.4" />
		<rect x="17" y="17" width="30" height="9" rx="1.5" fill="#e5b37c" stroke="#1e293b" stroke-width="2" />
		<rect x="17" y="29" width="30" height="9" rx="1.5" fill="#e5b37c" stroke="#1e293b" stroke-width="2" transform={broken ? 'rotate(4 32 33)' : ''} />
		<rect x="17" y="41" width="30" height="8" rx="1.5" fill="#e5b37c" stroke="#1e293b" stroke-width="2" />
		<circle cx="32" cy="21.5" r="1.8" fill="#1e293b" />
		<circle cx="32" cy="33.5" r="1.8" fill="#1e293b" />
		<circle cx="32" cy="45" r="1.8" fill="#1e293b" />

	{:else if iconId === 'wood-door'}
		<!-- Wooden paneled door -->
		<rect x="17" y="8" width="30" height="48" rx="2.5" fill="#b4692b" stroke="#1e293b" stroke-width="2.4" />
		<rect x="22" y="13" width="20" height="16" rx="1.5" fill="#d99a5b" stroke="#78350f" stroke-width="2" />
		<rect x="22" y="34" width="20" height="16" rx="1.5" fill="#d99a5b" stroke="#78350f" stroke-width="2" />
		<circle cx="42" cy="32" r="2.6" fill="#fbbf24" stroke="#1e293b" stroke-width="1.8" />

	{:else if iconId === 'balcony-door'}
		<!-- Glass balcony door in white frame -->
		<rect x="16" y="7" width="32" height="50" rx="2.5" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" />
		<rect x="21" y="12" width="22" height="29" rx="1.5" fill="#bae6fd" stroke="#0284c7" stroke-width="2" />
		<line x1="25" y1="18" x2="33" y2="14" stroke="#ffffff" stroke-width="2.5" />
		<line x1="25" y1="26" x2="38" y2="19" stroke="#ffffff" stroke-width="2.2" />
		<rect x="21" y="44" width="22" height="8" rx="1" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6" />
		<line x1="44" y1="30" x2="44" y2="35" stroke="#1e293b" stroke-width="2.8" />

	{:else if iconId === 'ladder'}
		<!-- Wooden ladder -->
		<line x1="22" y1="8" x2="18" y2="56" stroke="#c07d3f" stroke-width="5" />
		<line x1="22" y1="8" x2="18" y2="56" stroke="#1e293b" stroke-width="2" />
		<line x1="42" y1="8" x2="46" y2="56" stroke="#c07d3f" stroke-width="5" />
		<line x1="42" y1="8" x2="46" y2="56" stroke="#1e293b" stroke-width="2" />
		<line x1="21" y1="16" x2="43" y2="16" stroke="#d99a5b" stroke-width="4" />
		<line x1="20" y1="28" x2="44" y2="28" stroke="#d99a5b" stroke-width="4" />
		<line x1="19" y1="40" x2="45" y2="40" stroke="#d99a5b" stroke-width="4" />
		<line x1="18" y1="50" x2="46" y2="50" stroke="#d99a5b" stroke-width="4" />

	{:else if iconId === 'ski'}
		<!-- Pair of alpine skis -->
		<g transform="rotate(-24 32 32)">
			<rect x="22" y="8" width="8" height="48" rx="4" fill="#2563eb" stroke="#1e293b" stroke-width="2.2" />
			<rect x="34" y="8" width="8" height="48" rx="4" fill="#ef4444" stroke="#1e293b" stroke-width="2.2" />
			<rect x="23" y="27" width="6" height="9" rx="1" fill="#1e293b" />
			<rect x="35" y="27" width="6" height="9" rx="1" fill="#1e293b" />
			<line x1="23" y1="16" x2="29" y2="16" stroke="#fde047" stroke-width="2.2" />
			<line x1="35" y1="16" x2="41" y2="16" stroke="#fde047" stroke-width="2.2" />
		</g>

	{:else if iconId === 'skate'}
		<!-- Ice skate -->
		<path d="M18 14 H32 V31 C38 32 46 34 48 39 V44 H16 V14 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" />
		<path d="M29 20 H34 M29 25 H35" stroke="#0284c7" stroke-width="2.2" />
		<line x1="12" y1="51" x2="51" y2="51" stroke="#64748b" stroke-width="3.6" />
		<path d="M51 51 Q55 51 55 47" stroke="#64748b" stroke-width="3.2" fill="none" />
		<line x1="22" y1="44" x2="22" y2="51" stroke="#1e293b" stroke-width="2.8" />
		<line x1="42" y1="44" x2="42" y2="51" stroke="#1e293b" stroke-width="2.8" />

	{:else if iconId === 'tent'}
		<!-- Camping dome tent -->
		<path d="M8 50 L32 14 L56 50 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.4" />
		<path d="M23 50 L32 28 L41 50 Z" fill="#14532d" stroke="#1e293b" stroke-width="2.2" />
		<line x1="32" y1="10" x2="32" y2="14" stroke="#1e293b" stroke-width="2.4" />
		<line x1="7" y1="50" x2="57" y2="50" stroke="#1e293b" stroke-width="2.4" />

	{:else if iconId === 'life-vest'}
		<!-- Bright orange buoyancy life vest -->
		<path d="M20 12 H27 L32 21 L37 12 H44 L50 22 V52 H35 V26 H29 V52 H14 V22 Z" fill="#f97316" stroke="#1e293b" stroke-width="2.4" />
		<rect x="16" y="34" width="32" height="5" rx="1.5" fill="#1e293b" />
		<rect x="28" y="33" width="8" height="7" rx="1.5" fill="#fde047" stroke="#1e293b" stroke-width="1.8" />
		<line x1="17" y1="22" x2="26" y2="22" stroke="#fed7aa" stroke-width="2.4" />
		<line x1="38" y1="22" x2="47" y2="22" stroke="#fed7aa" stroke-width="2.4" />

	{:else if iconId === 'soccer-ball'}
		<!-- Football -->
		<circle cx="32" cy="32" r="21" fill="#ffffff" stroke="#1e293b" stroke-width="2.6" />
		<polygon points="32,22 40,28 37,38 27,38 24,28" fill="#1e293b" />
		<path d="M32 22 V11 M40 28 L51 24 M37 38 L45 48 M27 38 L19 48 M24 28 L13 24" stroke="#1e293b" stroke-width="2.2" />

	{:else if iconId === 'basketball'}
		<!-- Basketball -->
		<circle cx="32" cy="32" r="21" fill="#f97316" stroke="#1e293b" stroke-width="2.6" />
		<line x1="11" y1="32" x2="53" y2="32" stroke="#1e293b" stroke-width="2.2" />
		<line x1="32" y1="11" x2="32" y2="53" stroke="#1e293b" stroke-width="2.2" />
		<path d="M18 16 Q28 32 18 48" stroke="#1e293b" stroke-width="2.2" fill="none" />
		<path d="M46 16 Q36 32 46 48" stroke="#1e293b" stroke-width="2.2" fill="none" />

	{:else if iconId === 'plastic-ball'}
		<!-- Colorful beach/plastic ball -->
		<circle cx="32" cy="32" r="20" fill="#38bdf8" stroke="#1e293b" stroke-width="2.5" />
		<path d="M32 12 A20 20 0 0 1 52 32 L32 32 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2" />
		<path d="M32 52 A20 20 0 0 1 12 32 L32 32 Z" fill="#facc15" stroke="#1e293b" stroke-width="2" />
		<circle cx="32" cy="32" r="4.5" fill="#ffffff" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'tennis-racket'}
		<!-- Tennis racket + ball -->
		<g transform="rotate(-35 32 32)">
			<ellipse cx="32" cy="23" rx="13" ry="16" fill="#fef9c3" stroke="#16a34a" stroke-width="3.6" />
			<ellipse cx="32" cy="23" rx="13" ry="16" fill="none" stroke="#1e293b" stroke-width="1.6" />
			<path d="M24 14 V32 M32 9 V37 M40 14 V32 M21 18 H43 M20 24 H44 M22 30 H42" stroke="#94a3b8" stroke-width="1.4" />
			<line x1="32" y1="39" x2="32" y2="56" stroke="#1e293b" stroke-width="5" />
			<line x1="32" y1="45" x2="32" y2="55" stroke="#38bdf8" stroke-width="3" />
		</g>
		<circle cx="48" cy="46" r="7" fill="#bef264" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'hockey-stick'}
		<!-- Ice hockey stick & puck -->
		<path d="M46 10 L26 45 L12 48 C9 49 9 54 13 54 L29 53 C32 53 34 51 35 49 L52 14 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4" />
		<path d="M12 48 L26 45 L29 53 L13 54 Z" fill="#1e293b" />
		<ellipse cx="47" cy="49" rx="8" ry="4" fill="#1e293b" />

	{:else if iconId === 'bike-helmet'}
		<!-- Aerodynamic bicycle helmet (NOT an army helmet!) -->
		<path d="M10 38 C10 21 22 14 36 15 C48 16 55 24 55 34 L50 38 Z" fill="#0ea5e9" stroke="#1e293b" stroke-width="2.5" />
		<path d="M9 38 H53 L50 43 H14 Z" fill="#0f172a" stroke="#1e293b" stroke-width="2" />
		<path d="M20 24 L29 21 M34 21 L44 24 M26 30 L38 30" stroke="#e0f2fe" stroke-width="3" />
		<path d="M22 43 L28 53 L37 43" stroke="#475569" stroke-width="2.4" fill="none" />

	{:else if iconId === 'shirt'}
		<!-- T-shirt -->
		<path d="M22 13 L10 21 L15 31 L21 27 V52 H43 V27 L49 31 L54 21 L42 13 C39 18 25 18 22 13 Z" fill="#3b82f6" stroke="#1e293b" stroke-width="2.4" />
		<path d="M24 14 Q32 21 40 14" stroke="#1e293b" stroke-width="2" fill="none" />

	{:else if iconId === 'pants'}
		<!-- Jeans -->
		<path d="M18 11 H46 L49 53 H36 L32 28 L28 53 H15 Z" fill="#2563eb" stroke="#1e293b" stroke-width="2.4" />
		<line x1="18" y1="17" x2="46" y2="17" stroke="#93c5fd" stroke-width="2" />
		<line x1="32" y1="12" x2="32" y2="25" stroke="#1e3a8a" stroke-width="2" />

	{:else if iconId === 'shoe'}
		<!-- Sneaker / shoe -->
		<path d="M11 36 L17 21 L27 25 C31 29 38 31 48 33 C53 34 55 38 54 43 H11 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.4" />
		<rect x="10" y="42" width="45" height="6" rx="2.5" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2" />
		<line x1="28" y1="27" x2="32" y2="24" stroke="#ffffff" stroke-width="2.4" />
		<line x1="33" y1="30" x2="37" y2="27" stroke="#ffffff" stroke-width="2.4" />

	{:else if iconId === 'dress'}
		<!-- Pretty dress -->
		<path d="M23 11 L19 25 L13 52 H51 L45 25 L41 11 C38 16 26 16 23 11 Z" fill="#ec4899" stroke="#1e293b" stroke-width="2.4" />
		<line x1="20" y1="26" x2="44" y2="26" stroke="#fbcfe8" stroke-width="2.8" />

	{:else if iconId === 'curtain'}
		<!-- Draped curtains on rod -->
		<line x1="8" y1="12" x2="56" y2="12" stroke="#78350f" stroke-width="3.5" />
		<circle cx="8" cy="12" r="2.8" fill="#92400e" />
		<circle cx="56" cy="12" r="2.8" fill="#92400e" />
		<path d="M13 13 H29 C28 28 24 41 16 53 H11 Z" fill="#f59e0b" stroke="#1e293b" stroke-width="2.2" />
		<path d="M35 13 H51 L53 53 H48 C40 41 36 28 35 13 Z" fill="#f59e0b" stroke="#1e293b" stroke-width="2.2" />
		<line x1="18" y1="15" x2="15" y2="48" stroke="#b45309" stroke-width="1.8" />
		<line x1="46" y1="15" x2="49" y2="48" stroke="#b45309" stroke-width="1.8" />

	{:else if iconId === 'socks'}
		<!-- Pair of worn socks -->
		<path d="M16 12 H28 V33 L36 39 C39 42 38 48 33 49 L20 44 C17 42 16 39 16 35 Z" fill="#a78bfa" stroke="#1e293b" stroke-width="2.4" />
		<line x1="17" y1="18" x2="27" y2="18" stroke="#fde047" stroke-width="2.6" />
		<path d="M32 16 H44 V37 L51 43 C54 46 52 52 47 52 L35 47 C32 45 32 42 32 39 Z" fill="#8b5cf6" stroke="#1e293b" stroke-width="2.4" />
		<line x1="33" y1="22" x2="43" y2="22" stroke="#fde047" stroke-width="2.6" />

	{:else if iconId === 'teddy'}
		<!-- Teddy bear -->
		<circle cx="21" cy="16" r="5.5" fill="#b4692b" stroke="#1e293b" stroke-width="2.2" />
		<circle cx="43" cy="16" r="5.5" fill="#b4692b" stroke="#1e293b" stroke-width="2.2" />
		<circle cx="32" cy="23" r="11" fill="#d99a5b" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="43" rx="12" ry="11" fill="#d99a5b" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="44" rx="6.5" ry="6" fill="#fde68a" />
		<circle cx="28" cy="21" r="1.6" fill="#1e293b" />
		<circle cx="36" cy="21" r="1.6" fill="#1e293b" />
		<ellipse cx="32" cy="26" rx="3.2" ry="2.2" fill="#78350f" />

	{:else if iconId === 'umbrella'}
		<!-- Umbrella -->
		<path d="M10 32 C12 16 22 12 32 12 C42 12 52 16 54 32 Q46 27 39 32 Q32 27 25 32 Q18 27 10 32 Z" fill="#8b5cf6" stroke="#1e293b" stroke-width="2.4" />
		<path d="M32 30 V48 C32 53 38 53 38 49" stroke="#1e293b" stroke-width="2.8" fill="none" />

	{:else if iconId === 'backpack'}
		<!-- Backpack -->
		<path d="M24 15 C24 10 40 10 40 15" stroke="#1e293b" stroke-width="2.8" fill="none" />
		<rect x="15" y="16" width="34" height="37" rx="9" fill="#0d9488" stroke="#1e293b" stroke-width="2.4" />
		<rect x="20" y="34" width="24" height="14" rx="4" fill="#14b8a6" stroke="#1e293b" stroke-width="2" />
		<line x1="24" y1="39" x2="40" y2="39" stroke="#fef08a" stroke-width="2.2" />

	{:else if iconId === 'rug'}
		<!-- Woven striped rug -->
		<rect x="11" y="17" width="42" height="30" rx="2.5" fill="#dc2626" stroke="#1e293b" stroke-width="2.4" />
		<rect x="16" y="22" width="32" height="20" fill="#fca5a5" stroke="#991b1b" stroke-width="1.8" />
		<line x1="21" y1="27" x2="43" y2="27" stroke="#b91c1c" stroke-width="2.4" />
		<line x1="21" y1="33" x2="43" y2="33" stroke="#f59e0b" stroke-width="2.4" />
		<line x1="21" y1="38" x2="43" y2="38" stroke="#b91c1c" stroke-width="2.4" />
		<path d="M7 20 H11 M7 26 H11 M7 32 H11 M7 38 H11 M7 44 H11 M53 20 H57 M53 26 H57 M53 32 H57 M53 38 H57 M53 44 H57" stroke="#64748b" stroke-width="2" />

	{:else if iconId === 'styrofoam'}
		<!-- White beaded EPS styrofoam insulation board -->
		<path d="M10 24 L26 14 L54 22 L38 34 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.4" />
		<path d="M10 24 V36 L38 46 V34 Z" fill="#f1f5f9" stroke="#1e293b" stroke-width="2.4" />
		<path d="M38 34 V46 L54 34 V22 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4" />
		<circle cx="24" cy="23" r="1.7" fill="#cbd5e1" />
		<circle cx="32" cy="21" r="1.7" fill="#cbd5e1" />
		<circle cx="38" cy="26" r="1.7" fill="#cbd5e1" />
		<circle cx="29" cy="28" r="1.7" fill="#cbd5e1" />
		<circle cx="20" cy="34" r="1.5" fill="#cbd5e1" />
		<circle cx="29" cy="38" r="1.5" fill="#cbd5e1" />

	{:else if iconId === 'frying-pan'}
		<!-- Frying pan -->
		<circle cx="26" cy="32" r="16" fill="#334155" stroke="#1e293b" stroke-width="2.6" />
		<circle cx="26" cy="32" r="11.5" fill="#475569" stroke="#1e293b" stroke-width="1.6" />
		<line x1="41" y1="32" x2="56" y2="32" stroke="#1e293b" stroke-width="5.5" />
		<path d="M20 29 L31 35 M22 35 L30 28" stroke="#94a3b8" stroke-width="1.6" />

	{:else if iconId === 'hammer'}
		<!-- Claw hammer -->
		<g transform="rotate(-35 32 32)">
			<rect x="29" y="21" width="6" height="33" rx="2.5" fill="#c07d3f" stroke="#1e293b" stroke-width="2.2" />
			<path d="M16 14 H42 C46 14 48 18 47 22 L42 20 H16 Z" fill="#64748b" stroke="#1e293b" stroke-width="2.4" />
		</g>

	{:else if iconId === 'screw'}
		<!-- Metal screw -->
		<g transform="rotate(-35 32 32)">
			<ellipse cx="32" cy="14" rx="11" ry="5" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
			<line x1="26" y1="14" x2="38" y2="14" stroke="#1e293b" stroke-width="2.2" />
			<path d="M27 19 H37 V45 L32 54 L27 45 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
			<line x1="26" y1="25" x2="38" y2="23" stroke="#1e293b" stroke-width="2" />
			<line x1="26" y1="32" x2="38" y2="30" stroke="#1e293b" stroke-width="2" />
			<line x1="26" y1="39" x2="38" y2="37" stroke="#1e293b" stroke-width="2" />
		</g>

	{:else if iconId === 'axe'}
		<!-- Wood-handled metal axe -->
		<g transform="rotate(-30 32 32)">
			<rect x="29" y="13" width="6" height="42" rx="2.5" fill="#b4692b" stroke="#1e293b" stroke-width="2.2" />
			<path d="M28 15 H44 C48 21 48 29 44 34 H28 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
			<path d="M42 16 C45 21 45 28 42 33" stroke="#f8fafc" stroke-width="2.2" fill="none" />
		</g>

	{:else if iconId === 'crt-tv'}
		<!-- Retro boxy CRT TV with antennas -->
		<line x1="24" y1="10" x2="31" y2="19" stroke="#1e293b" stroke-width="2.4" />
		<line x1="42" y1="10" x2="34" y2="19" stroke="#1e293b" stroke-width="2.4" />
		<rect x="9" y="19" width="46" height="33" rx="5" fill="#64748b" stroke="#1e293b" stroke-width="2.5" />
		<rect x="14" y="24" width="28" height="23" rx="5" fill="#bae6fd" stroke="#1e293b" stroke-width="2.2" />
		<circle cx="48" cy="28" r="2.4" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.6" />
		<circle cx="48" cy="36" r="2.4" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.6" />
		<line x1="45" y1="43" x2="51" y2="43" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'flat-tv'}
		<!-- Slim flatscreen TV -->
		<rect x="8" y="14" width="48" height="30" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="2.4" />
		<rect x="12" y="18" width="40" height="22" rx="1.5" fill="#38bdf8" />
		<path d="M16 24 L26 20 M16 32 L32 23" stroke="#e0f2fe" stroke-width="2.2" opacity="0.7" />
		<line x1="32" y1="44" x2="32" y2="51" stroke="#1e293b" stroke-width="4" />
		<line x1="22" y1="51" x2="42" y2="51" stroke="#1e293b" stroke-width="3.6" />

	{:else if iconId === 'car-battery'}
		<!-- Car battery with + and - posts and lightning bolt -->
		<rect x="15" y="15" width="9" height="6" rx="1.5" fill="#ef4444" stroke="#1e293b" stroke-width="2" />
		<rect x="40" y="15" width="9" height="6" rx="1.5" fill="#3b82f6" stroke="#1e293b" stroke-width="2" />
		<rect x="10" y="21" width="44" height="31" rx="4" fill="#334155" stroke="#1e293b" stroke-width="2.5" />
		<path d="M34 27 L27 37 H33 L30 46 L38 35 H32 Z" fill="#facc15" stroke="#1e293b" stroke-width="1.6" />
		<path d="M15 29 H21 M18 26 V32" stroke="#fca5a5" stroke-width="2.2" />
		<line x1="43" y1="29" x2="49" y2="29" stroke="#93c5fd" stroke-width="2.2" />

	{:else if iconId === 'paint-can-full'}
		<!-- Paint bucket with dripping colorful paint -->
		<path d="M16 21 C16 11 48 11 48 21" stroke="#475569" stroke-width="2.4" fill="none" />
		<rect x="15" y="20" width="34" height="32" rx="3" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="20" rx="17" ry="4.5" fill="#ef4444" stroke="#1e293b" stroke-width="2.2" />
		<path d="M18 22 V32 C18 35 22 35 22 31 V26 C22 25 26 25 26 28 V38 C26 41 31 41 31 37 V25 C31 24 38 24 38 28 V33 C38 36 42 36 42 32 V22 Z" fill="#ef4444" />

	{:else if iconId === 'paint-can-empty'}
		<!-- Clean empty open metal paint tin -->
		<path d="M16 22 C16 13 48 13 48 22" stroke="#64748b" stroke-width="2.2" fill="none" />
		<rect x="15" y="21" width="34" height="31" rx="3" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="21" rx="17" ry="4.5" fill="#64748b" stroke="#1e293b" stroke-width="2.2" />
		<ellipse cx="32" cy="21" rx="12" ry="2.5" fill="#334155" />
		<line x1="21" y1="30" x2="21" y2="46" stroke="#f8fafc" stroke-width="3" opacity="0.7" />

	{:else if iconId === 'nail-polish'}
		<!-- Nail polish bottle -->
		<rect x="26" y="10" width="12" height="19" rx="2" fill="#1e293b" stroke="#0f172a" stroke-width="2" />
		<path d="M21 29 H43 L46 49 C46 52 44 54 41 54 H23 C20 54 18 52 18 49 Z" fill="#f43f5e" stroke="#1e293b" stroke-width="2.4" />
		<rect x="23" y="34" width="5" height="14" rx="2" fill="#fda4af" opacity="0.7" />

	{:else if iconId === 'waste-oil'}
		<!-- Motor oil / spillolja jug -->
		<path d="M22 14 H34 L36 21 L47 26 V51 C47 53 45 54 43 54 H19 C17 54 15 53 15 51 V24 L22 21 Z" fill="#475569" stroke="#1e293b" stroke-width="2.4" />
		<rect x="24" y="10" width="8" height="4" rx="1.5" fill="#ef4444" stroke="#1e293b" stroke-width="2" />
		<path d="M31 30 C31 30 37 37 37 41 C37 44.5 34.3 47 31 47 C27.7 47 25 44.5 25 41 C25 37 31 30 31 30 Z" fill="#1e293b" stroke="#facc15" stroke-width="1.8" />

	{:else if iconId === 'spray-can'}
		<!-- Pressurized aerosol spray can (NOT a shower head!) -->
		<rect x="28" y="11" width="8" height="6" rx="1.5" fill="#f8fafc" stroke="#1e293b" stroke-width="2" />
		<path d="M23 23 C23 18 26 17 32 17 C38 17 41 18 41 23 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2.2" />
		<rect x="21" y="23" width="22" height="31" rx="3" fill="#ef4444" stroke="#1e293b" stroke-width="2.4" />
		<rect x="21" y="31" width="22" height="12" fill="#fef08a" stroke="#1e293b" stroke-width="1.8" />
		<circle cx="42" cy="13" r="1.5" fill="#38bdf8" />
		<circle cx="48" cy="10" r="1.8" fill="#38bdf8" />
		<circle cx="48" cy="16" r="1.8" fill="#38bdf8" />

	{:else if iconId === 'laptop'}
		<!-- Open laptop -->
		<rect x="13" y="14" width="38" height="26" rx="3" fill="#334155" stroke="#1e293b" stroke-width="2.4" />
		<rect x="17" y="18" width="30" height="18" rx="1.5" fill="#7dd3fc" />
		<path d="M8 40 H56 L52 48 H12 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<line x1="26" y1="44" x2="38" y2="44" stroke="#64748b" stroke-width="2.2" />

	{:else if iconId === 'phone'}
		<!-- Smartphone -->
		<rect x="20" y="9" width="24" height="46" rx="4.5" fill="#1e293b" stroke="#0f172a" stroke-width="2.4" />
		<rect x="23" y="14" width="18" height="33" rx="1.5" fill="#7dd3fc" />
		<circle cx="32" cy="51" r="1.8" fill="#94a3b8" />
		<rect x="26" y="18" width="5" height="5" rx="1" fill="#f43f5e" />
		<rect x="33" y="18" width="5" height="5" rx="1" fill="#22c55e" />
		<rect x="26" y="25" width="5" height="5" rx="1" fill="#facc15" />

	{:else if iconId === 'printer'}
		<!-- Desktop printer -->
		<rect x="20" y="10" width="24" height="12" rx="1.5" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2" />
		<rect x="10" y="21" width="44" height="22" rx="4" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<rect x="19" y="36" width="26" height="17" rx="1.5" fill="#ffffff" stroke="#1e293b" stroke-width="2.2" />
		<line x1="23" y1="42" x2="41" y2="42" stroke="#64748b" stroke-width="2" />
		<line x1="23" y1="47" x2="36" y2="47" stroke="#64748b" stroke-width="2" />
		<circle cx="46" cy="27" r="2.2" fill="#22c55e" />

	{:else if iconId === 'microwave'}
		<!-- Microwave oven -->
		<rect x="8" y="16" width="48" height="32" rx="4" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.5" />
		<rect x="13" y="21" width="29" height="22" rx="2.5" fill="#334155" stroke="#1e293b" stroke-width="2" />
		<path d="M18 37 H37" stroke="#94a3b8" stroke-width="2.2" />
		<path d="M23 32 Q25 27 27 32 M30 32 Q32 27 34 32" stroke="#fbbf24" stroke-width="1.8" fill="none" />
		<rect x="46" y="21" width="6" height="8" rx="1" fill="#94a3b8" stroke="#1e293b" stroke-width="1.6" />
		<circle cx="49" cy="35" r="2.2" fill="#64748b" stroke="#1e293b" stroke-width="1.5" />
		<circle cx="49" cy="41" r="2.2" fill="#64748b" stroke="#1e293b" stroke-width="1.5" />

	{:else if iconId === 'cord'}
		<!-- Electrical cord with EU plug -->
		<path d="M16 42 C10 42 10 30 18 30 H40 C48 30 48 44 38 44 H22 C16 44 16 52 24 52 H44" stroke="#1e293b" stroke-width="3.6" fill="none" />
		<rect x="24" y="16" width="16" height="11" rx="3" fill="#475569" stroke="#1e293b" stroke-width="2.2" />
		<line x1="28" y1="9" x2="28" y2="16" stroke="#cbd5e1" stroke-width="3.2" />
		<line x1="36" y1="9" x2="36" y2="16" stroke="#cbd5e1" stroke-width="3.2" />
		<line x1="32" y1="27" x2="32" y2="30" stroke="#1e293b" stroke-width="3.4" />

	{:else if iconId === 'drill'}
		<!-- Cordless power drill -->
		<rect x="16" y="16" width="28" height="14" rx="4" fill="#eab308" stroke="#1e293b" stroke-width="2.4" />
		<rect x="44" y="19" width="7" height="8" rx="1.5" fill="#475569" stroke="#1e293b" stroke-width="2" />
		<line x1="51" y1="23" x2="58" y2="23" stroke="#94a3b8" stroke-width="2.8" />
		<path d="M22 30 H32 L29 48 H19 Z" fill="#1e293b" stroke="#1e293b" stroke-width="2.2" />
		<rect x="16" y="47" width="17" height="7" rx="2" fill="#334155" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'bulb'}
		<!-- Incandescent light bulb -->
		<path d="M22 36 C16 31 16 17 25 12 C34 8 46 14 46 25 C46 31 42 35 40 39 H24 Z" fill="#fef08a" stroke="#1e293b" stroke-width="2.4" />
		<path d="M28 38 V28 L32 24 L36 28 V38" stroke="#d97706" stroke-width="2" fill="none" />
		<rect x="25" y="39" width="14" height="9" rx="2" fill="#94a3b8" stroke="#1e293b" stroke-width="2.2" />
		<path d="M27 48 H37 L35 53 H29 Z" fill="#64748b" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'fluorescent'}
		<!-- Diagonal glass fluorescent tube (Lysrör) -->
		<g transform="rotate(-38 32 32)">
			<rect x="8" y="27" width="48" height="10" rx="3" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" />
			<rect x="8" y="27" width="7" height="10" rx="1" fill="#94a3b8" stroke="#1e293b" stroke-width="2" />
			<rect x="49" y="27" width="7" height="10" rx="1" fill="#94a3b8" stroke="#1e293b" stroke-width="2" />
			<line x1="4" y1="30" x2="8" y2="30" stroke="#475569" stroke-width="2.2" />
			<line x1="4" y1="34" x2="8" y2="34" stroke="#475569" stroke-width="2.2" />
			<line x1="56" y1="30" x2="60" y2="30" stroke="#475569" stroke-width="2.2" />
			<line x1="56" y1="34" x2="60" y2="34" stroke="#475569" stroke-width="2.2" />
			<line x1="18" y1="32" x2="46" y2="32" stroke="#bae6fd" stroke-width="3" />
		</g>

	{:else if iconId === 'cardboard-box'}
		<!-- Corrugated brown cardboard box -->
		<path d="M12 22 L32 13 L52 22 V45 L32 54 L12 45 Z" fill="#d99a5b" stroke="#1e293b" stroke-width="2.4" />
		<path d="M12 22 L32 31 L52 22" stroke="#1e293b" stroke-width="2.2" fill="none" />
		<line x1="32" y1="31" x2="32" y2="54" stroke="#1e293b" stroke-width="2.2" />
		<path d="M21 17.5 L41 26.5" stroke="#9a5f2b" stroke-width="3" />

	{:else if iconId === 'paper-bag'}
		<!-- Brown kraft paper grocery bag -->
		<path d="M24 20 C24 12 40 12 40 20" stroke="#78350f" stroke-width="2.6" fill="none" />
		<path d="M15 20 H49 L52 53 H12 Z" fill="#d99a5b" stroke="#1e293b" stroke-width="2.4" />
		<line x1="20" y1="20" x2="18" y2="52" stroke="#b4692b" stroke-width="1.8" />
		<line x1="44" y1="20" x2="46" y2="52" stroke="#b4692b" stroke-width="1.8" />

	{:else if iconId === 'milk-carton'}
		<!-- Swedish gable-top cardboard milk carton -->
		<rect x="20" y="23" width="24" height="31" rx="2" fill="#ffffff" stroke="#1e293b" stroke-width="2.4" />
		<path d="M20 23 L25 13 H39 L44 23 Z" fill="#e0f2fe" stroke="#1e293b" stroke-width="2.4" />
		<rect x="25" y="9" width="14" height="4" rx="1" fill="#0284c7" stroke="#1e293b" stroke-width="2" />
		<rect x="20" y="31" width="24" height="12" fill="#38bdf8" stroke="#1e293b" stroke-width="1.8" />
		<circle cx="32" cy="37" r="3.5" fill="#ffffff" />

	{:else if iconId === 'pizza-box'}
		<!-- Flat square cardboard pizza box -->
		<path d="M8 31 L32 19 L56 31 L32 43 Z" fill="#e5b37c" stroke="#1e293b" stroke-width="2.4" />
		<path d="M8 31 V38 L32 50 L56 38 V31" fill="#c07d3f" stroke="#1e293b" stroke-width="2.4" />
		<line x1="32" y1="43" x2="32" y2="50" stroke="#1e293b" stroke-width="2.2" />
		<circle cx="32" cy="31" r="6" fill="#fef08a" stroke="#dc2626" stroke-width="2" />
		<circle cx="30" cy="30" r="1.3" fill="#dc2626" />
		<circle cx="34" cy="32" r="1.3" fill="#dc2626" />

	{:else if iconId === 'egg-carton'}
		<!-- Molded beige cardboard 6-egg carton -->
		<rect x="9" y="21" width="46" height="24" rx="4" fill="#d6c5a9" stroke="#1e293b" stroke-width="2.4" />
		<circle cx="19" cy="28" r="4" fill="#bfa882" stroke="#785e3a" stroke-width="1.6" />
		<circle cx="32" cy="28" r="4" fill="#bfa882" stroke="#785e3a" stroke-width="1.6" />
		<circle cx="45" cy="28" r="4" fill="#bfa882" stroke="#785e3a" stroke-width="1.6" />
		<circle cx="19" cy="38" r="4" fill="#bfa882" stroke="#785e3a" stroke-width="1.6" />
		<circle cx="32" cy="38" r="4" fill="#bfa882" stroke="#785e3a" stroke-width="1.6" />
		<circle cx="45" cy="38" r="4" fill="#bfa882" stroke="#785e3a" stroke-width="1.6" />

	{:else if iconId === 'pasta-box'}
		<!-- Cardboard pasta box with clear window -->
		<rect x="17" y="11" width="30" height="43" rx="2.5" fill="#1d4ed8" stroke="#1e293b" stroke-width="2.4" />
		<rect x="22" y="21" width="20" height="17" rx="3" fill="#fef08a" stroke="#1e293b" stroke-width="2" />
		<path d="M25 26 Q32 23 39 26 M25 31 Q32 28 39 31 M25 35 Q32 32 39 35" stroke="#d97706" stroke-width="2.2" fill="none" />
		<line x1="23" y1="45" x2="41" y2="45" stroke="#ffffff" stroke-width="2.4" />

	{:else if iconId === 'ketchup'}
		<!-- Red plastic squeeze ketchup bottle -->
		<path d="M29 10 H35 L36 18 H28 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="2" />
		<path d="M26 18 H38 L42 26 V51 C42 53 40 54 38 54 H26 C24 54 22 53 22 51 V26 Z" fill="#dc2626" stroke="#1e293b" stroke-width="2.4" />
		<rect x="25" y="30" width="14" height="14" rx="2" fill="#ffffff" stroke="#1e293b" stroke-width="1.6" />
		<circle cx="32" cy="37" r="4" fill="#ef4444" />

	{:else if iconId === 'creme-fraiche'}
		<!-- White/blue plastic dairy tub -->
		<path d="M16 22 H48 L44 51 H20 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" />
		<rect x="13" y="16" width="38" height="7" rx="3" fill="#38bdf8" stroke="#1e293b" stroke-width="2.2" />
		<rect x="19" y="31" width="26" height="10" rx="1.5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6" />

	{:else if iconId === 'shampoo'}
		<!-- Turquoise plastic shampoo bottle -->
		<rect x="26" y="10" width="12" height="7" rx="2" fill="#ffffff" stroke="#1e293b" stroke-width="2.2" />
		<rect x="20" y="17" width="24" height="37" rx="7" fill="#14b8a6" stroke="#1e293b" stroke-width="2.4" />
		<rect x="24" y="27" width="16" height="15" rx="3" fill="#ccfbf1" stroke="#0f766e" stroke-width="1.6" />
		<path d="M32 31 C32 31 35 35 35 37 C35 38.7 33.7 40 32 40 C30.3 40 29 38.7 29 37 C29 35 32 31 32 31 Z" fill="#0d9488" />

	{:else if iconId === 'candy-wrapper'}
		<!-- Crinkled plastic candy wrapper -->
		<path d="M10 22 L19 28 V36 L10 42 L13 32 Z" fill="#f472b6" stroke="#1e293b" stroke-width="2.2" />
		<path d="M54 22 L45 28 V36 L54 42 L51 32 Z" fill="#f472b6" stroke="#1e293b" stroke-width="2.2" />
		<rect x="19" y="21" width="26" height="22" rx="7" fill="#ec4899" stroke="#1e293b" stroke-width="2.4" />
		<line x1="25" y1="22" x2="25" y2="42" stroke="#fde047" stroke-width="2.6" />
		<line x1="39" y1="22" x2="39" y2="42" stroke="#fde047" stroke-width="2.6" />

	{:else if iconId === 'plastic-jerrycan'}
		<!-- Red molded plastic jerrycan (Bensindunk i plast) -->
		<path d="M18 16 H44 C47 16 49 18 49 21 V50 C49 52 47 54 45 54 H19 C17 54 15 52 15 50 V24 L21 16 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.4" />
		<rect x="24" y="21" width="16" height="5" rx="2" fill="#f8fafc" stroke="#1e293b" stroke-width="2" />
		<line x1="19" y1="16" x2="14" y2="11" stroke="#facc15" stroke-width="4.5" />
		<line x1="19" y1="16" x2="14" y2="11" stroke="#1e293b" stroke-width="1.6" />
		<path d="M24 33 L40 47 M40 33 L24 47" stroke="#b91c1c" stroke-width="3" />

	{:else if iconId === 'plastic-pot'}
		<!-- Thin black plastic nursery inner pot -->
		<path d="M15 20 H49 L44 51 H20 Z" fill="#334155" stroke="#1e293b" stroke-width="2.4" />
		<rect x="12" y="16" width="40" height="6" rx="2" fill="#475569" stroke="#1e293b" stroke-width="2.2" />
		<line x1="22" y1="27" x2="24" y2="46" stroke="#64748b" stroke-width="2.2" />

	{:else if iconId === 'plastic-pot-terracotta'}
		<!-- Thick terracotta hard-plastic flowerpot -->
		<path d="M15 21 H49 L44 52 H20 Z" fill="#ea580c" stroke="#1e293b" stroke-width="2.4" />
		<rect x="12" y="15" width="40" height="8" rx="2.5" fill="#f97316" stroke="#1e293b" stroke-width="2.4" />
		<line x1="21" y1="28" x2="23" y2="46" stroke="#fed7aa" stroke-width="2.4" opacity="0.7" />

	{:else if iconId === 'flower-box'}
		<!-- Long rectangular plastic balcony flower box -->
		<path d="M8 25 H56 L51 47 H13 Z" fill="#15803d" stroke="#1e293b" stroke-width="2.4" />
		<rect x="6" y="20" width="52" height="6" rx="2" fill="#16a34a" stroke="#1e293b" stroke-width="2.4" />
		<line x1="20" y1="26" x2="22" y2="46" stroke="#14532d" stroke-width="1.8" />
		<line x1="44" y1="26" x2="42" y2="46" stroke="#14532d" stroke-width="1.8" />

	{:else if iconId === 'tin-can'}
		<!-- Ribbed metal tin food can -->
		<rect x="17" y="15" width="30" height="37" rx="3" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="15" rx="15" ry="4" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.2" />
		<line x1="18" y1="25" x2="46" y2="25" stroke="#94a3b8" stroke-width="2" />
		<line x1="18" y1="33" x2="46" y2="33" stroke="#94a3b8" stroke-width="2" />
		<line x1="18" y1="41" x2="46" y2="41" stroke="#94a3b8" stroke-width="2" />
		<circle cx="32" cy="15" r="2.2" fill="#64748b" />

	{:else if iconId === 'foil'}
		<!-- Silver aluminum foil roll + pulled sheet -->
		<path d="M22 25 L54 20 L50 47 L18 48 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4" />
		<path d="M27 30 L45 27 M25 39 L43 36" stroke="#ffffff" stroke-width="2.6" />
		<rect x="11" y="17" width="13" height="34" rx="5" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="17.5" cy="19" rx="4.5" ry="2.2" fill="#475569" />

	{:else if iconId === 'bottle-cap'}
		<!-- Crimped metal crown bottle cap (Kapsyl) -->
		<circle cx="32" cy="32" r="19" fill="#ef4444" stroke="#1e293b" stroke-width="3.6" stroke-dasharray="4 3" />
		<circle cx="32" cy="32" r="16" fill="#dc2626" stroke="#1e293b" stroke-width="2.2" />
		<circle cx="32" cy="32" r="10" fill="#fca5a5" opacity="0.45" />
		<path d="M24 27 Q32 22 40 27" stroke="#ffffff" stroke-width="2.4" fill="none" />

	{:else if iconId === 'toilet'}
		<!-- White ceramic toilet -->
		<rect x="14" y="11" width="13" height="23" rx="2.5" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4" />
		<path d="M25 32 H51 C51 42 43 47 34 47 H25 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.4" />
		<path d="M24 47 H37 L40 54 H21 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4" />
		<line x1="24" y1="32" x2="52" y2="32" stroke="#94a3b8" stroke-width="3.2" />

	{:else if iconId === 'toilet-seat'}
		<!-- Plastic toilet seat ring & lid -->
		<ellipse cx="32" cy="35" rx="19" ry="20" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
		<ellipse cx="32" cy="36" rx="10.5" ry="12" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2" />
		<rect x="22" y="10" width="6" height="6" rx="1.5" fill="#94a3b8" stroke="#1e293b" stroke-width="1.8" />
		<rect x="36" y="10" width="6" height="6" rx="1.5" fill="#94a3b8" stroke="#1e293b" stroke-width="1.8" />

	{:else if iconId === 'plate'}
		<!-- Ceramic dinner plate -->
		<circle cx="32" cy="32" r="21" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
		<circle cx="32" cy="32" r="13.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.8" />

	{:else if iconId === 'cup'}
		<!-- Ceramic coffee mug -->
		<path d="M44 26 H49 C53 26 53 39 49 39 H44" stroke="#1e293b" stroke-width="3.2" fill="none" />
		<path d="M15 21 H45 V41 C45 48 40 52 33 52 H27 C20 52 15 48 15 41 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.5" />
		<line x1="16" y1="30" x2="44" y2="30" stroke="#38bdf8" stroke-width="4" />

	{:else if iconId === 'clay-pot'}
		<!-- Terracotta clay flowerpot (Lerkruka) -->
		<path d="M16 23 H48 L43 52 H21 Z" fill="#c25932" stroke="#1e293b" stroke-width="2.4" />
		<rect x="12" y="15" width="40" height="9" rx="2" fill="#d97248" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="15" rx="16" ry="2.8" fill="#7c2d12" />

	{:else if iconId === 'tile'}
		<!-- Glossy ceramic bathroom tiles (Kakel) -->
		<rect x="11" y="11" width="20" height="20" rx="2" fill="#e0f2fe" stroke="#1e293b" stroke-width="2.2" />
		<rect x="33" y="11" width="20" height="20" rx="2" fill="#bae6fd" stroke="#1e293b" stroke-width="2.2" />
		<rect x="11" y="33" width="20" height="20" rx="2" fill="#bae6fd" stroke="#1e293b" stroke-width="2.2" />
		<rect x="33" y="33" width="20" height="20" rx="2" fill="#e0f2fe" stroke="#1e293b" stroke-width="2.2" />
		<line x1="15" y1="16" x2="23" y2="16" stroke="#ffffff" stroke-width="2.2" />
		<line x1="37" y1="38" x2="45" y2="38" stroke="#ffffff" stroke-width="2.2" />

	{:else if iconId === 'laminate'}
		<!-- Interlocking wood laminate flooring planks -->
		<rect x="9" y="14" width="46" height="11" rx="1.5" fill="#d99a5b" stroke="#1e293b" stroke-width="2.2" />
		<rect x="13" y="27" width="42" height="11" rx="1.5" fill="#c07d3f" stroke="#1e293b" stroke-width="2.2" />
		<rect x="9" y="40" width="46" height="11" rx="1.5" fill="#e5b37c" stroke="#1e293b" stroke-width="2.2" />
		<line x1="28" y1="14" x2="28" y2="25" stroke="#78350f" stroke-width="1.8" />
		<line x1="40" y1="27" x2="40" y2="38" stroke="#78350f" stroke-width="1.8" />
		<line x1="24" y1="40" x2="24" y2="51" stroke="#78350f" stroke-width="1.8" />

	{:else if iconId === 'painting'}
		<!-- Framed landscape painting -->
		<rect x="10" y="14" width="44" height="36" rx="2.5" fill="#b45309" stroke="#1e293b" stroke-width="2.4" />
		<rect x="16" y="20" width="32" height="24" fill="#bae6fd" stroke="#1e293b" stroke-width="1.8" />
		<path d="M16 44 L27 31 L36 39 L42 33 L48 44 Z" fill="#16a34a" />
		<circle cx="39" cy="26" r="3" fill="#facc15" />

	{:else if iconId === 'grass'}
		<!-- Lush green grass tufts -->
		<path d="M15 51 Q13 33 10 22 Q19 30 22 46 Q24 26 29 14 Q31 28 33 45 Q38 25 45 16 Q43 32 42 46 Q49 33 54 25 Q50 40 48 51 Z" fill="#22c55e" stroke="#1e293b" stroke-width="2.2" />

	{:else if iconId === 'leaves'}
		<!-- Autumn leaves -->
		<path d="M15 44 C12 29 22 17 36 14 C36 28 28 40 15 44 Z" fill="#f97316" stroke="#1e293b" stroke-width="2.2" />
		<line x1="12" y1="48" x2="31" y2="22" stroke="#7c2d12" stroke-width="2" />
		<path d="M28 50 C29 37 39 29 53 28 C51 42 41 51 28 50 Z" fill="#eab308" stroke="#1e293b" stroke-width="2.2" />
		<line x1="25" y1="53" x2="46" y2="35" stroke="#854d0e" stroke-width="2" />

	{:else if iconId === 'flower'}
		<!-- Garden flower -->
		<path d="M32 32 V54" stroke="#16a34a" stroke-width="3.2" />
		<path d="M32 45 Q41 42 43 37" stroke="#16a34a" stroke-width="3" fill="none" />
		<circle cx="32" cy="16" r="6" fill="#f472b6" stroke="#1e293b" stroke-width="2" />
		<circle cx="42" cy="23" r="6" fill="#f472b6" stroke="#1e293b" stroke-width="2" />
		<circle cx="38" cy="33" r="6" fill="#f472b6" stroke="#1e293b" stroke-width="2" />
		<circle cx="26" cy="33" r="6" fill="#f472b6" stroke="#1e293b" stroke-width="2" />
		<circle cx="22" cy="23" r="6" fill="#f472b6" stroke="#1e293b" stroke-width="2" />
		<circle cx="32" cy="25" r="5" fill="#facc15" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'apple'}
		<!-- Fallen apple -->
		<path d="M32 19 C22 15 13 24 15 37 C17 48 25 54 32 51 C39 54 47 48 49 37 C51 24 42 15 32 19 Z" fill="#dc2626" stroke="#1e293b" stroke-width="2.4" />
		<path d="M32 19 Q34 12 38 11" stroke="#78350f" stroke-width="2.8" fill="none" />
		<path d="M34 14 Q42 10 45 16 Q39 19 34 14 Z" fill="#22c55e" stroke="#1e293b" stroke-width="1.8" />
		<ellipse cx="26" cy="36" rx="4" ry="3" fill="#92400e" opacity="0.6" />

	{:else if iconId === 'twig'}
		<!-- Woody forked branch/twig -->
		<path d="M12 50 L48 16" stroke="#78350f" stroke-width="5" />
		<path d="M25 38 L22 18 M35 28 L52 30 M20 42 L34 47" stroke="#78350f" stroke-width="3.6" />
		<circle cx="22" cy="17" r="3" fill="#65a30d" stroke="#1e293b" stroke-width="1.4" />
		<circle cx="49" cy="15" r="3" fill="#65a30d" stroke="#1e293b" stroke-width="1.4" />
		<circle cx="53" cy="30" r="2.8" fill="#65a30d" stroke="#1e293b" stroke-width="1.4" />

	{:else if iconId === 'brushwood'}
		<!-- Bundle of brushwood (Sly) -->
		<path d="M10 46 L52 22 M12 38 L54 36 M14 26 L50 48 M28 32 L38 14 M22 44 L44 52" stroke="#78350f" stroke-width="4" />
		<circle cx="38" cy="14" r="3.2" fill="#4d7c0f" />
		<circle cx="52" cy="22" r="3.2" fill="#4d7c0f" />
		<circle cx="54" cy="36" r="3.2" fill="#65a30d" />

	{:else if iconId === 'firewood'}
		<!-- Split firewood logs -->
		<rect x="11" y="34" width="38" height="14" rx="6" fill="#92400e" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="47" cy="41" rx="4.5" ry="6.5" fill="#fde68a" stroke="#1e293b" stroke-width="2" />
		<rect x="16" y="20" width="36" height="14" rx="6" fill="#b45309" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="50" cy="27" rx="4.5" ry="6.5" fill="#fef3c7" stroke="#1e293b" stroke-width="2" />

	{:else if iconId === 'christmas-tree'}
		<!-- Cut spruce Christmas tree -->
		<rect x="28" y="45" width="8" height="10" rx="1.5" fill="#78350f" stroke="#1e293b" stroke-width="2.2" />
		<polygon points="32,8 17,28 24,28 14,41 21,41 11,49 53,49 43,41 50,41 40,28 47,28" fill="#15803d" stroke="#1e293b" stroke-width="2.4" />

	{:else if iconId === 'stump'}
		<!-- Cut tree stump with roots & rings -->
		<path d="M19 26 V44 L10 53 H21 L26 48 H38 L43 53 H54 L45 44 V26 Z" fill="#92400e" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="26" rx="13" ry="5.5" fill="#fde68a" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="26" rx="7" ry="2.6" fill="none" stroke="#b45309" stroke-width="1.8" />

	{:else if iconId === 'root'}
		<!-- Tangled woody tree root -->
		<path d="M32 13 V29 M32 25 C22 28 16 36 11 49 M32 27 C28 36 25 45 26 53 M32 26 C40 31 45 40 52 50 M32 29 C37 39 39 46 39 53" stroke="#78350f" stroke-width="4.5" fill="none" />
		<path d="M22 36 L14 39 M42 36 L52 38" stroke="#92400e" stroke-width="3" fill="none" />

	{:else if iconId === 'brick'}
		<!-- Red perforated clay brick -->
		<path d="M9 32 L25 20 L55 26 L39 39 Z" fill="#dc2626" stroke="#1e293b" stroke-width="2.4" />
		<path d="M9 32 V42 L39 49 V39 Z" fill="#b91c1c" stroke="#1e293b" stroke-width="2.4" />
		<path d="M39 39 V49 L55 36 V26 Z" fill="#991b1b" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="24" cy="29" rx="3" ry="1.8" fill="#7f1d1d" />
		<ellipse cx="33" cy="31" rx="3" ry="1.8" fill="#7f1d1d" />
		<ellipse cx="42" cy="29" rx="3" ry="1.8" fill="#7f1d1d" />

	{:else if iconId === 'stone'}
		<!-- Gray granite boulders -->
		<path d="M12 48 C8 38 14 25 26 23 C36 21 44 27 46 37 L42 49 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
		<path d="M32 50 C31 41 38 34 47 35 C54 36 57 43 54 50 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />

	{:else if iconId === 'concrete'}
		<!-- Concrete foundation pillar block (Betongplint) with metal bracket -->
		<path d="M26 11 V23 M38 11 V23 M26 19 H38" stroke="#475569" stroke-width="3.2" fill="none" />
		<path d="M20 23 H44 L49 52 H15 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
		<line x1="20" y1="23" x2="44" y2="23" stroke="#e2e8f0" stroke-width="2.4" />
		<circle cx="25" cy="34" r="1.4" fill="#475569" />
		<circle cx="38" cy="42" r="1.4" fill="#475569" />
		<circle cx="29" cy="46" r="1.4" fill="#475569" />

	{:else if iconId === 'asphalt'}
		<!-- Jagged dark charcoal chunk of broken asphalt -->
		<polygon points="10,41 18,24 38,19 54,28 50,45 31,50 14,47" fill="#334155" stroke="#1e293b" stroke-width="2.5" />
		<polygon points="18,24 38,19 54,28 36,36 14,34" fill="#475569" stroke="#1e293b" stroke-width="2" />
		<circle cx="24" cy="28" r="1.5" fill="#94a3b8" />
		<circle cx="35" cy="25" r="1.5" fill="#cbd5e1" />
		<circle cx="43" cy="30" r="1.5" fill="#94a3b8" />
		<circle cx="28" cy="41" r="1.5" fill="#64748b" />

	{:else if iconId === 'sled'}
		<!-- Bright red molded plastic snow sled (Plastpulka) -->
		<path d="M9 34 C13 46 21 48 42 48 C50 48 55 43 56 35 L48 37 H18 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.4" />
		<path d="M12 34 L20 27 H48 L55 35 L48 39 H17 Z" fill="#f87171" stroke="#1e293b" stroke-width="2.2" />
		<path d="M55 35 Q60 28 53 21" stroke="#1e293b" stroke-width="2.2" fill="none" />

	{:else if iconId === 'bucket' || iconId === 'bucket-red'}
		<!-- Hard-plastic bucket -->
		<path d="M18 22 C18 11 46 11 46 22" stroke="#475569" stroke-width="2.4" fill="none" />
		<path d="M16 22 H48 L43 52 H21 Z" fill={iconId === 'bucket-red' ? '#ef4444' : '#3b82f6'} stroke="#1e293b" stroke-width="2.4" />
		<rect x="14" y="19" width="36" height="5" rx="2" fill={iconId === 'bucket-red' ? '#f87171' : '#60a5fa'} stroke="#1e293b" stroke-width="2.2" />

	{:else if iconId === 'butter'}
		<!-- Yellow butter block in peeled foil -->
		<path d="M10 38 L22 25 L52 29 L40 43 Z" fill="#fde047" stroke="#1e293b" stroke-width="2.4" />
		<path d="M10 38 V46 L40 50 V43 Z" fill="#eab308" stroke="#1e293b" stroke-width="2.4" />
		<path d="M40 43 V50 L52 37 V29 Z" fill="#facc15" stroke="#1e293b" stroke-width="2.4" />
		<path d="M29 26 L44 28 L33 42 L18 40 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.8" opacity="0.85" />

	{:else if iconId === 'frying-oil' || iconId === 'cooking-oil'}
		<!-- Cooking / frying oil bottle -->
		<rect x="27" y="10" width="10" height="6" rx="1.5" fill={iconId === 'frying-oil' ? '#ef4444' : '#16a34a'} stroke="#1e293b" stroke-width="2" />
		<path d="M26 16 H38 L44 28 V50 C44 53 42 54 39 54 H25 C22 54 20 53 20 50 V28 Z" fill="#facc15" stroke="#1e293b" stroke-width="2.4" />
		<rect x="23" y="32" width="18" height="14" rx="2" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.6" />
		<path d="M32 35 C32 35 35.5 39 35.5 41.2 C35.5 43.1 34 44.5 32 44.5 C30 44.5 28.5 43.1 28.5 41.2 C28.5 39 32 35 32 35 Z" fill="#d97706" />

	{:else if iconId === 'drinking-glass'}
		<!-- Clear tapered drinking water glass -->
		<path d="M18 14 H46 L42 52 H22 Z" fill="#e0f2fe" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="14" rx="14" ry="3.2" fill="#f0f9ff" stroke="#1e293b" stroke-width="2" />
		<line x1="23" y1="22" x2="25" y2="45" stroke="#ffffff" stroke-width="3" />

	{:else if iconId === 'ash'}
		<!-- Gray mound of fireplace ash (NOT a volcano!) -->
		<path d="M9 48 C13 33 22 25 32 25 C42 25 51 33 55 48 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2.4" />
		<path d="M18 47 C21 37 27 32 34 32 C41 32 46 37 49 47 Z" fill="#cbd5e1" />
		<circle cx="24" cy="41" r="1.8" fill="#334155" />
		<circle cx="34" cy="37" r="2" fill="#1e293b" />
		<circle cx="41" cy="43" r="1.6" fill="#334155" />
		<path d="M26 20 Q28 15 26 11 M37 19 Q39 14 37 10" stroke="#94a3b8" stroke-width="2" fill="none" />

	{:else if iconId === 'insulation'}
		<!-- Roll of yellow fiberglass/mineral wool insulation -->
		<path d="M13 21 H42 C48 21 52 26 52 33 C52 40 48 45 42 45 H13 Z" fill="#fde047" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="16" cy="33" rx="6" ry="12" fill="#facc15" stroke="#1e293b" stroke-width="2.4" />
		<path d="M16 26 C19 26 19 39 15 39 C12 39 12 30 16 30" stroke="#a16207" stroke-width="2" fill="none" />
		<line x1="25" y1="28" x2="46" y2="28" stroke="#eab308" stroke-width="2" />
		<line x1="25" y1="36" x2="46" y2="36" stroke="#eab308" stroke-width="2" />

	{:else if iconId === 'sleepers'}
		<!-- Dark tar-treated railroad wooden sleepers -->
		<rect x="8" y="18" width="48" height="12" rx="2" fill="#451a03" stroke="#1e293b" stroke-width="2.4" />
		<rect x="8" y="35" width="48" height="12" rx="2" fill="#5c2808" stroke="#1e293b" stroke-width="2.4" />
		<line x1="15" y1="24" x2="49" y2="24" stroke="#78350f" stroke-width="2" />
		<line x1="15" y1="41" x2="49" y2="41" stroke="#78350f" stroke-width="2" />

	{:else if iconId === 'decking'}
		<!-- Greenish pressure-treated grooved decking boards (Trallvirke) -->
		<rect x="9" y="15" width="46" height="10" rx="1.5" fill="#84a96c" stroke="#1e293b" stroke-width="2.2" />
		<rect x="9" y="28" width="46" height="10" rx="1.5" fill="#6f9458" stroke="#1e293b" stroke-width="2.2" />
		<rect x="9" y="41" width="46" height="10" rx="1.5" fill="#84a96c" stroke="#1e293b" stroke-width="2.2" />
		<line x1="14" y1="20" x2="50" y2="20" stroke="#4d6b3b" stroke-width="1.6" />
		<line x1="14" y1="33" x2="50" y2="33" stroke="#4d6b3b" stroke-width="1.6" />
		<line x1="14" y1="46" x2="50" y2="46" stroke="#4d6b3b" stroke-width="1.6" />

	{:else if iconId === 'fridge'}
		<!-- Tall white refrigerator (Kylskåp) -->
		<rect x="17" y="8" width="30" height="48" rx="4" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
		<line x1="17" y1="25" x2="47" y2="25" stroke="#1e293b" stroke-width="2.2" />
		<line x1="22" y1="14" x2="22" y2="21" stroke="#64748b" stroke-width="3" />
		<line x1="22" y1="30" x2="22" y2="41" stroke="#64748b" stroke-width="3" />
		<rect x="33" y="13" width="9" height="7" rx="1.5" fill="#bae6fd" />

	{:else if iconId === 'freezer-chest'}
		<!-- Wide white chest freezer (Frysbox) -->
		<rect x="9" y="22" width="46" height="29" rx="3.5" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
		<rect x="8" y="16" width="48" height="7" rx="2.5" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4" />
		<rect x="26" y="26" width="12" height="3.5" rx="1.5" fill="#64748b" />
		<!-- Small frost crystal emblem -->
		<path d="M32 33 V45 M26 39 H38 M28 35 L36 43 M36 35 L28 43" stroke="#0284c7" stroke-width="2" />

	{:else if iconId === 'stove'}
		<!-- White kitchen stove (Spis) with burners & oven window -->
		<rect x="13" y="12" width="38" height="42" rx="3" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
		<line x1="13" y1="21" x2="51" y2="21" stroke="#1e293b" stroke-width="2" />
		<rect x="18" y="9" width="10" height="3.5" rx="1" fill="#1e293b" />
		<rect x="36" y="9" width="10" height="3.5" rx="1" fill="#1e293b" />
		<circle cx="20" cy="16.5" r="1.8" fill="#1e293b" />
		<circle cx="28" cy="16.5" r="1.8" fill="#1e293b" />
		<circle cx="36" cy="16.5" r="1.8" fill="#1e293b" />
		<circle cx="44" cy="16.5" r="1.8" fill="#1e293b" />
		<rect x="19" y="27" width="26" height="20" rx="2.5" fill="#334155" stroke="#1e293b" stroke-width="2" />
		<line x1="23" y1="24" x2="41" y2="24" stroke="#64748b" stroke-width="2.6" />

	{:else if iconId === 'washing-machine'}
		<!-- Front-loading washing machine (Tvättmaskin) -->
		<rect x="13" y="10" width="38" height="44" rx="4" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
		<line x1="13" y1="20" x2="51" y2="20" stroke="#1e293b" stroke-width="2" />
		<rect x="18" y="13.5" width="11" height="4" rx="1" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.4" />
		<circle cx="42" cy="15.5" r="2.2" fill="#38bdf8" stroke="#1e293b" stroke-width="1.5" />
		<circle cx="32" cy="36" r="12.5" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
		<circle cx="32" cy="36" r="8.5" fill="#7dd3fc" stroke="#1e293b" stroke-width="1.8" />
		<path d="M24 37 Q28 34 32 37 Q36 40 40 37" stroke="#0284c7" stroke-width="2" fill="none" />

	{:else if iconId === 'gypsum-board'}
		<!-- Layered drywall plasterboard sheet (Gipsskiva) -->
		<path d="M12 15 L44 10 L52 46 L20 52 Z" fill="#f1f5f9" stroke="#1e293b" stroke-width="2.4" />
		<path d="M12 15 L15 19 L47 14 L44 10 Z" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.8" />
		<line x1="22" y1="24" x2="40" y2="21" stroke="#94a3b8" stroke-width="2.2" />
		<line x1="25" y1="34" x2="43" y2="31" stroke="#94a3b8" stroke-width="2.2" />

	{:else if iconId === 'gypsum-mortar'}
		<!-- Bag of gypsum mortar powder (Gipsbruk) -->
		<path d="M17 15 H47 L50 51 C50 53 48 54 46 54 H18 C16 54 14 53 14 51 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4" />
		<path d="M20 15 L18 10 H46 L44 15" fill="#cbd5e1" stroke="#1e293b" stroke-width="2" />
		<rect x="20" y="25" width="24" height="15" rx="2" fill="#ffffff" stroke="#64748b" stroke-width="1.8" />
		<line x1="24" y1="30" x2="40" y2="30" stroke="#475569" stroke-width="2.4" />
		<line x1="26" y1="35" x2="38" y2="35" stroke="#94a3b8" stroke-width="2" />

	{:else if iconId === 'clear-bottle'}
		<!-- Clear uncolored glass bottle (Ofärgad flaska) -->
		<path d="M28 10 H36 V20 L42 28 V51 C42 53 40 54 38 54 H26 C24 54 22 53 22 51 V28 L28 20 Z" fill="#f0f9ff" stroke="#1e293b" stroke-width="2.4" />
		<line x1="27" y1="30" x2="27" y2="48" stroke="#ffffff" stroke-width="3" />
		<line x1="36" y1="32" x2="36" y2="46" stroke="#bae6fd" stroke-width="2" />

	{:else if iconId === 'clear-jar'}
		<!-- Clear uncolored glass jar (Ofärgad burk) -->
		<rect x="21" y="13" width="22" height="6" rx="2" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2" />
		<rect x="17" y="19" width="30" height="34" rx="6" fill="#f0f9ff" stroke="#1e293b" stroke-width="2.4" />
		<line x1="23" y1="25" x2="23" y2="47" stroke="#ffffff" stroke-width="3.2" />

	{:else if iconId === 'colored-bottle'}
		<!-- Dark green glass bottle (Färgad flaska) -->
		<path d="M28 10 H36 V20 L42 28 V51 C42 53 40 54 38 54 H26 C24 54 22 53 22 51 V28 L28 20 Z" fill="#15803d" stroke="#1e293b" stroke-width="2.4" />
		<rect x="24" y="34" width="16" height="10" rx="1.5" fill="#fef3c7" stroke="#1e293b" stroke-width="1.5" />
		<line x1="27" y1="26" x2="27" y2="32" stroke="#86efac" stroke-width="2.4" />

	{:else if iconId === 'colored-jar'}
		<!-- Amber brown glass jar (Färgad burk) -->
		<rect x="21" y="13" width="22" height="6" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="2.2" />
		<rect x="17" y="19" width="30" height="34" rx="6" fill="#b45309" stroke="#1e293b" stroke-width="2.4" />
		<line x1="23" y1="25" x2="23" y2="46" stroke="#fde68a" stroke-width="2.6" opacity="0.65" />

	{:else if iconId === 'fishing-rod'}
		<!-- Fishing rod with reel & line -->
		<path d="M12 53 C22 36 33 18 52 12" stroke="#0284c7" stroke-width="3.4" fill="none" />
		<circle cx="24" cy="40" r="5" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2" />
		<path d="M52 12 V39" stroke="#64748b" stroke-width="1.8" stroke-dasharray="2 2" />
		<path d="M52 39 C52 44 47 45 47 41" stroke="#1e293b" stroke-width="2.2" fill="none" />

	{:else if iconId === 'fishing-lure'}
		<!-- Metallic fishing lure spoon with treble hook -->
		<path d="M16 20 C24 12 39 14 44 26 C36 33 22 31 16 20 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2.4" />
		<circle cx="24" cy="21" r="2.2" fill="#fef08a" />
		<path d="M44 26 L48 34 M48 34 C48 42 40 45 39 39 M48 34 C54 41 56 36 53 33" stroke="#475569" stroke-width="2.4" fill="none" />

	{:else if iconId === 'fishing-net'}
		<!-- Mesh fishing net with orange cork floats -->
		<path d="M12 20 C24 14 40 14 52 20 L48 48 C38 52 26 52 16 48 Z" fill="#cffafe" stroke="#0e7490" stroke-width="2.2" />
		<path d="M16 24 L46 44 M24 18 L49 36 M14 34 L38 49 M48 24 L18 44 M40 18 L15 36 M50 34 L26 49" stroke="#0891b2" stroke-width="1.8" />
		<circle cx="17" cy="18" r="3.5" fill="#f97316" stroke="#1e293b" stroke-width="1.8" />
		<circle cx="32" cy="15" r="3.5" fill="#f97316" stroke="#1e293b" stroke-width="1.8" />
		<circle cx="47" cy="18" r="3.5" fill="#f97316" stroke="#1e293b" stroke-width="1.8" />

	{:else if iconId === 'pallet'}
		<!-- Classic wooden EUR-pallet (Lastpall) -->
		<path d="M7 29 L25 18 L57 25 L39 37 Z" fill="#d99a5b" stroke="#1e293b" stroke-width="2.2" />
		<line x1="15" y1="24" x2="47" y2="31" stroke="#78350f" stroke-width="2" />
		<line x1="21" y1="21" x2="52" y2="28" stroke="#78350f" stroke-width="2" />
		<rect x="9" y="34" width="9" height="9" fill="#9a5f2b" stroke="#1e293b" stroke-width="2" />
		<rect x="27" y="39" width="10" height="9" fill="#9a5f2b" stroke="#1e293b" stroke-width="2" />
		<rect x="46" y="32" width="9" height="9" fill="#9a5f2b" stroke="#1e293b" stroke-width="2" />
		<line x1="9" y1="43" x2="37" y2="48" stroke="#c07d3f" stroke-width="3.2" />

	{:else if iconId === 'pallet-collar'}
		<!-- Wooden pallet collar frame with metal corner hinges (Pallkrage) -->
		<path d="M9 27 L27 16 L55 24 L37 36 Z" fill="none" stroke="#1e293b" stroke-width="2.2" />
		<path d="M9 27 V42 L37 51 V36 Z" fill="#d99a5b" stroke="#1e293b" stroke-width="2.4" />
		<path d="M37 36 V51 L55 39 V24 Z" fill="#c07d3f" stroke="#1e293b" stroke-width="2.4" />
		<rect x="35" y="35" width="4.5" height="16" fill="#64748b" stroke="#1e293b" stroke-width="1.6" />
		<rect x="8" y="26" width="4" height="15" fill="#64748b" stroke="#1e293b" stroke-width="1.6" />

	{:else if iconId === 'window-frame'}
		<!-- Framed 4-pane window -->
		<rect x="12" y="11" width="40" height="42" rx="2.5" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5" />
		<rect x="17" y="16" width="13" height="14" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8" />
		<rect x="34" y="16" width="13" height="14" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8" />
		<rect x="17" y="34" width="13" height="14" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8" />
		<rect x="34" y="34" width="13" height="14" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8" />
		<line x1="19" y1="21" x2="25" y2="18" stroke="#ffffff" stroke-width="2" />
		<line x1="36" y1="39" x2="42" y2="36" stroke="#ffffff" stroke-width="2" />

	{:else if iconId === 'glass-pane'}
		<!-- Frameless flat sheet of glass (Fönsterglas / Glasskiva) -->
		<polygon points="15,12 49,16 49,52 15,48" fill="#bae6fd" stroke="#0284c7" stroke-width="2.4" opacity="0.92" />
		<line x1="21" y1="22" x2="35" y2="18" stroke="#ffffff" stroke-width="3" />
		<line x1="21" y1="33" x2="42" y2="25" stroke="#ffffff" stroke-width="2.4" />

	{:else if iconId === 'mirror'}
		<!-- Shiny silver reflective mirror glass -->
		<rect x="15" y="10" width="34" height="44" rx="4" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.5" />
		<rect x="19" y="14" width="26" height="36" rx="2" fill="#e0f2fe" stroke="#64748b" stroke-width="1.6" />
		<line x1="23" y1="23" x2="36" y2="16" stroke="#ffffff" stroke-width="3.2" />
		<line x1="23" y1="34" x2="41" y2="23" stroke="#ffffff" stroke-width="2.4" />
		<path d="M40 40 L42 36 L44 40 L48 42 L44 44 L42 48 L40 44 L36 42 Z" fill="#facc15" />

	{:else if iconId === 'pant-can'}
		<!-- Aluminum soda can with green PANT badge -->
		<rect x="20" y="12" width="24" height="41" rx="4" fill="#38bdf8" stroke="#1e293b" stroke-width="2.4" />
		<ellipse cx="32" cy="12" rx="12" ry="3" fill="#e2e8f0" stroke="#1e293b" stroke-width="2" />
		<circle cx="32" cy="33" r="8.5" fill="#ffffff" stroke="#16a34a" stroke-width="2.2" />
		<path d="M29 31 A4 4 0 0 1 35.5 31 M35 35 A4 4 0 0 1 28.5 35" stroke="#16a34a" stroke-width="2.2" fill="none" />

	{:else if iconId === 'pant-bottle'}
		<!-- Clear PET soda bottle with green PANT badge -->
		<rect x="28" y="8" width="8" height="5" rx="1.5" fill="#16a34a" stroke="#1e293b" stroke-width="2" />
		<path d="M27 13 H37 L42 25 V50 C42 53 40 54 37 54 H27 C24 54 22 53 22 50 V25 Z" fill="#e0f2fe" stroke="#1e293b" stroke-width="2.4" />
		<rect x="22" y="30" width="20" height="14" fill="#22c55e" stroke="#1e293b" stroke-width="1.8" />
		<path d="M29 35 A3.5 3.5 0 0 1 35 35 M35 39 A3.5 3.5 0 0 1 29 39" stroke="#ffffff" stroke-width="2" fill="none" />

	{:else}
		<!-- Fallback package -->
		<rect x="14" y="14" width="36" height="36" rx="6" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.4" />
	{/if}

	<!-- Clear, unmistakable broken/damaged visual overlay for "Trasig ..." / "Sliten ..." items -->
	{#if broken}
		<path
			d="M23 22 L31 30 L27 36 L37 45"
			stroke="#ffffff"
			stroke-width="4.8"
			fill="none"
			opacity="0.9"
		/>
		<path
			d="M23 22 L31 30 L27 36 L37 45"
			stroke="#dc2626"
			stroke-width="2.6"
			fill="none"
		/>
		<circle cx="52" cy="13" r="9" fill="#ef4444" stroke="#ffffff" stroke-width="2.2" />
		<path d="M51 8 L49 13 H53 L51 18" stroke="#ffffff" stroke-width="2.2" fill="none" />
	{/if}
</svg>

<style>
	.trash-svg-icon {
		display: block;
		flex-shrink: 0;
		overflow: visible;
	}
</style>
