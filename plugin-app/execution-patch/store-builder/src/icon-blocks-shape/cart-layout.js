export default function CartLayout( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M1 1.5h9v2H1zM11.5 1.5H15v2h-3.5zM1 5.5h9V7H1zM1 8.5h9V10H1zM11.5 5.5H15V10h-3.5zM1 11.5h14v3H1z" />
		</svg>
	);
}
