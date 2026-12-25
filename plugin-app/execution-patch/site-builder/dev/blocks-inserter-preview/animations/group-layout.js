import {
	motion,
	frame,
	stage,
	title,
	EASE,
} from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Two Rows, one under the other, with their columns built in — two in the top
 * one, one in the bottom one. One column after another takes on a style of its
 * own — a background, rounded corners, a shadow — and lets it go again, the
 * way every column of a Group Layout is styled on its own.
 */
const GAP = '0.5em';

const PLAIN = {
	background: '#ffffff',
	borderRadius: '0.2em',
	// The same shape as the styled shadows, so they blend into each other.
	boxShadow: '0em 0em 0em rgba(15, 23, 42, 0)',
};

// Each column's own style, and when in the loop it shows (0–1).
const COLUMNS = [
	{
		key: 'top-left',
		row: 0,
		styled: {
			background: '#dbeafe',
			borderRadius: '0.9em',
			boxShadow: '0em 0.35em 0.8em rgba(15, 23, 42, 0.18)',
		},
		times: [ 0, 0.08, 0.22, 0.8, 0.92, 1 ],
	},
	{
		key: 'top-right',
		row: 0,
		styled: {
			background: '#fde68a',
			borderRadius: '0.35em',
			boxShadow: '0em 0.15em 0.35em rgba(15, 23, 42, 0.14)',
		},
		times: [ 0, 0.22, 0.36, 0.8, 0.92, 1 ],
	},
	{
		key: 'bottom',
		row: 1,
		styled: {
			background: '#dcfce7',
			borderRadius: '1.2em',
			boxShadow: '0em 0.5em 1.1em rgba(15, 23, 42, 0.2)',
		},
		times: [ 0, 0.36, 0.5, 0.8, 0.92, 1 ],
	},
];

const ROWS = [ 'Row 1', 'Row 2' ];

const column = {
	flex: '1 1 0',
	minWidth: 0,
	minHeight: 0,
	border: '1px dashed #94a3b8',
	display: 'grid',
	placeItems: 'center',
	color: '#475569',
	fontSize: '0.72em',
};

const animateStyle = ( styled ) =>
	Object.keys( PLAIN ).reduce( ( result, key ) => {
		result[ key ] = [
			PLAIN[ key ],
			PLAIN[ key ],
			styled[ key ],
			styled[ key ],
			PLAIN[ key ],
			PLAIN[ key ],
		];

		return result;
	}, {} );

export default function GroupLayoutPreview() {
	return (
		<div style={ frame }>
			<p style={ { ...title, fontSize: '0.9em', marginBottom: '0.5em' } }>
				Group Layout
			</p>
			<div
				style={ {
					...stage,
					flexDirection: 'column',
					alignItems: 'stretch',
					gap: GAP,
					padding: '0.45em',
					border: '1px dashed #cbd5e1',
					borderRadius: '0.6em',
				} }
			>
				{ ROWS.map( ( label, rowIndex ) => (
					<div
						key={ label }
						style={ {
							flex: '1 1 0',
							minHeight: 0,
							display: 'flex',
							flexDirection: 'column',
							gap: '0.3em',
							padding: '0.35em',
							borderRadius: '0.5em',
							border: '1px dashed #94a3b8',
							background: '#f8fafc',
						} }
					>
						<span
							style={ {
								color: '#475569',
								fontSize: '0.72em',
								fontWeight: 600,
							} }
						>
							{ label }
						</span>
						<div
							style={ {
								flex: '1 1 auto',
								minHeight: 0,
								display: 'flex',
								gap: '0.45em',
							} }
						>
							{ COLUMNS.filter(
								( item ) => item.row === rowIndex
							).map( ( item ) => (
								<motion.div
									key={ item.key }
									style={ { ...column, ...PLAIN } }
									animate={ animateStyle( item.styled ) }
									transition={ {
										duration: 4.2,
										repeat: Infinity,
										times: item.times,
										ease: EASE,
									} }
								>
									Column
								</motion.div>
							) ) }
						</div>
					</div>
				) ) }
			</div>
		</div>
	);
}
