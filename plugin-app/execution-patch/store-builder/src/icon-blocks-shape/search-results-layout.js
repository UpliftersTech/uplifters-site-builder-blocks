export default function SearchResultsLayout( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M1 1.5h14v3H1zM1 6h4v8.5H1zM10 6.25a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 7.5a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5zM11.9 12.8l.9-.9 2.7 2.7-.9.9z" />
		</svg>
	);
}
