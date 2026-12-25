import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

// TrustBadges::BADGE_ICONS (Bootstrap Icons): shield, money back, returns, truck.
const BADGES = [
	[ 'Secure checkout', 'M5.338 1.59a61 61 0 0 0-2.837.856.48.48 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.7 10.7 0 0 0 2.287 2.233c.346.244.652.42.893.533q.18.085.293.118a1 1 0 0 0 .101.025 1 1 0 0 0 .1-.025q.114-.034.294-.118c.24-.113.547-.29.893-.533a10.7 10.7 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524z' ],
	[ 'Money-back guarantee', 'M8 3a5 5 0 1 1-4.546 2.914.5.5 0 0 0-.908-.417A6 6 0 1 0 8 2zM8 4.466V.534a.25.25 0 0 0-.41-.192L5.23 2.308a.25.25 0 0 0 0 .384l2.36 1.966A.25.25 0 0 0 8 4.466' ],
	[ 'Free returns', 'M14.5 1.5a.5.5 0 0 1 .5.5v4.8a2.5 2.5 0 0 1-2.5 2.5H2.707l3.347 3.346a.5.5 0 0 1-.708.708l-4.2-4.2a.5.5 0 0 1 0-.708l4-4a.5.5 0 1 1 .708.708L2.707 8.3H12.5A1.5 1.5 0 0 0 14 6.8V2a.5.5 0 0 1 .5-.5' ],
	[ 'Fast shipping', 'M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-4 0 1 1 0 0 1-1-1z' ],
];

// Brand chips, in the brands' colors.
const CARDS = [
	[ 'VISA', '#1A1F71' ],
	[ 'MC', '#EB001B' ],
	[ 'AMEX', '#2E77BC' ],
	[ 'PayPal', '#002991' ],
	[ 'Pay', '#000000' ],
];

/*
 * Four trust badges over a row of payment icons, each badge lighting up in
 * turn.
 */
export default function TrustBadgesPreview() {
	const active = useLoopIndex( BADGES.length, 900 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '1em' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.6em 1.2em' } }>
					{ BADGES.map( ( [ text, path ], index ) => (
						<motion.span
							key={ text }
							animate={ { opacity: index === active ? 1 : 0.6, scale: index === active ? 1.04 : 1 } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { display: 'inline-flex', alignItems: 'center', gap: '0.4em', fontSize: '0.62em', fontWeight: 600, color: '#374151' } }
						>
							<svg viewBox="0 0 16 16" width="1.4em" height="1.4em" fill="#111827" aria-hidden="true">
								<path d={ path } />
							</svg>
							{ text }
						</motion.span>
					) ) }
				</div>
				<div style={ { display: 'flex', gap: '0.4em' } }>
					{ CARDS.map( ( [ name, color ] ) => (
						<span key={ name } style={ { display: 'grid', placeItems: 'center', width: '2.4em', height: '1.5em', borderRadius: '0.25em', background: color, color: '#fff', fontSize: '0.45em', fontWeight: 800, fontStyle: 'italic' } }>
							{ name }
						</span>
					) ) }
				</div>
			</div>
		</div>
	);
}
