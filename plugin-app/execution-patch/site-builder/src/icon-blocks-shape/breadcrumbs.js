export default function Breadcrumbs( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 24 24" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M2 8.5h6v7H2z" />
			<path d="m10.2 8.6 1.4-1.4 4.8 4.8-4.8 4.8-1.4-1.4 3.4-3.4z" />
			<path d="M18 8.5h4v7h-4z" />
		</svg>
	);
}
