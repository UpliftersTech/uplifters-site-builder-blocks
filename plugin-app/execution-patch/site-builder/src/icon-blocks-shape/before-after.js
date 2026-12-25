export default function BeforeAfter( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 16 16" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M2 2a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h5V2zm6 0v12h6a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM7.5 0a.5.5 0 0 1 .5.5v15a.5.5 0 0 1-1 0V.5a.5.5 0 0 1 .5-.5" />
		</svg>
	);
}
