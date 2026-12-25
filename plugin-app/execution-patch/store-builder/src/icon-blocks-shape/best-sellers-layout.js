export default function BestSellersLayout( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M1 1.5h9v2H1zM11.5 1.5H15v2h-3.5zM1 6h2.5v8.5H1zM5 6h2.5v8.5H5zM9 6h2.5v8.5H9zM13 6h2v8.5h-2z" />
		</svg>
	);
}
