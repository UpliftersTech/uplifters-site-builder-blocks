export default function GroupLayout( {
	size = 20,
	color = '#D100D1',
	...props
} ) {
	return (
		<svg
			strokeWidth="0"
			viewBox="0 0 16 16"
			width={ size }
			height={ size }
			xmlns="http://www.w3.org/2000/svg"
			style={ { stroke: color, fill: color } }
			{ ...props }
		>
			<path d="M3 0h10a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2m0 1a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zm0 8h10a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2m0 1a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1zM7.5 1h1v5h-1zm0 9h1v5h-1zM3.75 2h2.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-.75.75H3.75A.75.75 0 0 1 3 4.25v-1.5A.75.75 0 0 1 3.75 2zm6.25 9h2.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-.75.75H10a.75.75 0 0 1-.75-.75v-1.5A.75.75 0 0 1 10 11z" />
		</svg>
	);
}
