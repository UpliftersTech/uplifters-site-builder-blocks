export default function ProductCatalogLayout( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M1 1.5h14v3H1zM1 6h4v8.5H1zM6.5 6H10v3.5H6.5zM11.5 6H15v3.5h-3.5zM6.5 11H10v3.5H6.5zM11.5 11H15v3.5h-3.5z" />
		</svg>
	);
}
