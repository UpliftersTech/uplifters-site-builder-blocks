export default function FeaturedProductLayout( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M1 1.5h9v2H1zM11.5 1.5H15v2h-3.5zM1 6h6.5v8.5H1zM8.5 6H15v8.5H8.5z" />
		</svg>
	);
}
