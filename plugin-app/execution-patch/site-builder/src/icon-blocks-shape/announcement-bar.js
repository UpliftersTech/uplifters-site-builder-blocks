export default function AnnouncementBar( { size = 20, color = '#D100D1', ...props } ) {
	return (
		<svg strokeWidth="0" viewBox="0 0 24 24" width={size} height={size} xmlns="http://www.w3.org/2000/svg" style={{ stroke: color, fill: color }} { ...props }>
			<path d="M3 9.5h3.5L15 5v14l-8.5-4.5H3z" />
			<path d="M6.6 15.2 8 19.5h2.3l-1.4-4.3z" />
			<path d="M17.3 8.3a5 5 0 0 1 0 7.4l-1.2-1.3a3.2 3.2 0 0 0 0-4.8z" />
		</svg>
	);
}
