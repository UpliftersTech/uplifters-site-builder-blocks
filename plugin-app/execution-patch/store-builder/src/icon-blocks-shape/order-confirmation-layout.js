export default function OrderConfirmationLayout( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M1 1.5h9v2H1zM11.5 1.5H15v2h-3.5zM1 5.5h14V7H1zM1 13h14v1.5H1zM1 7h1.5v6H1zM13.5 7H15v6h-1.5zM10.6 7.9l.9.9-4.1 4-2.4-2.4.9-.9 1.5 1.5z" />
		</svg>
	);
}
