import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const ROWS = [
	[ 'Monday – Friday', '9:00 am – 6:00 pm' ],
	[ 'Saturday', '10:00 am – 4:00 pm' ],
	[ 'Sunday', 'Closed' ],
];

// Through the week: open on a weekday, open on Saturday, closed on Sunday.
const MOMENTS = [
	{ row: 0, open: true, next: 'until 6:00 pm' },
	{ row: 1, open: true, next: 'until 4:00 pm' },
	{ row: 2, open: false, next: 'opens Monday at 9:00 am' },
];

/*
 * The week's hours, today's row moving down the week and the "Open now"
 * line turning to "Closed now" on Sunday.
 */
export default function OpeningHoursPreview() {
	const step = useLoopIndex( MOMENTS.length, 1600 );
	const moment = MOMENTS[ step ];
	const color = moment.open ? '#16a34a' : '#dc2626';

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.35em', width: '78%' } }>
				<div style={ { display: 'flex', alignItems: 'center', gap: '0.45em', fontSize: '0.62em', color } }>
					<span style={ { position: 'relative', width: '0.7em', height: '0.7em' } }>
						<span style={ { position: 'absolute', inset: 0, borderRadius: '50%', background: color } } />
						{ moment.open && (
							<motion.span
								animate={ { scale: [ 1, 2.6 ], opacity: [ 0.6, 0 ] } }
								transition={ { duration: 1.4, repeat: Infinity, ease: 'easeOut' } }
								style={ { position: 'absolute', inset: 0, borderRadius: '50%', background: color } }
							/>
						) }
					</span>
					<strong>{ moment.open ? 'Open now' : 'Closed now' }</strong>
					<span style={ { color: '#6b7280' } }>{ moment.next }</span>
				</div>
				{ ROWS.map( ( [ day, hours ], index ) => {
					const today = index === moment.row;

					return (
						<motion.div
							key={ day }
							animate={ { backgroundColor: today ? '#eff6ff' : 'rgba(255,255,255,0)', color: today ? '#1d4ed8' : '#111827' } }
							transition={ { duration: 0.35, ease: EASE } }
							style={ {
								display: 'flex',
								justifyContent: 'space-between',
								padding: '0.45em 0.6em',
								borderRadius: '0.4em',
								borderBottom: today || index === ROWS.length - 1 ? '1px solid transparent' : '1px solid #e5e7eb',
								fontSize: '0.6em',
								fontWeight: today ? 700 : 400,
							} }
						>
							<span>{ day }</span>
							<span style={ { color: 'Closed' === hours && ! today ? '#6b7280' : undefined } }>{ hours }</span>
						</motion.div>
					);
				} ) }
			</div>
		</div>
	);
}
