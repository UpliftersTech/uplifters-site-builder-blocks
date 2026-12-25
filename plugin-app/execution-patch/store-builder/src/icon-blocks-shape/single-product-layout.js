export default function SingleProductLayout( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M1 1.5h7v8H1zM9.5 1.5H15V3H9.5zM9.5 4.5h4V6h-4zM9.5 7.5H15v2H9.5zM1 11.5h14v3H1z" />
		</svg>
	);
}
