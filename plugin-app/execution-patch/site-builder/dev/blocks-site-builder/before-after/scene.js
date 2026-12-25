/**
 * The drawn scene the Before / After block shows for a photo not chosen
 * yet: hills and a house, grey before and in color after. render.php draws
 * the same one.
 */

const COLORS = {
	before: ['#e5e7eb', '#f3f4f6', '#9ca3af', '#6b7280', '#d1d5db', '#4b5563', '#374151'],
	after: ['#7dd3fc', '#fbbf24', '#4ade80', '#16a34a', '#fef3c7', '#dc2626', '#92400e'],
};

export default function Scene({ after = false, className = '' }) {
	const c = COLORS[after ? 'after' : 'before'];

	return (
		<svg className={className} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
			<rect width="400" height="300" fill={c[0]} />
			<circle cx="300" cy="80" r="34" fill={c[1]} />
			<path d="M0 210C80 150 160 150 240 200S360 170 400 190V300H0Z" fill={c[2]} />
			<path d="M0 250C100 200 220 230 300 250S380 240 400 245V300H0Z" fill={c[3]} />
			<rect x="110" y="196" width="56" height="40" fill={c[4]} />
			<path d="M104 198L138 170L172 198Z" fill={c[5]} />
			<rect x="132" y="214" width="12" height="22" fill={c[6]} />
		</svg>
	);
}
