import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

// StoreContact::ICONS (Bootstrap Icons): phone, email, address, hours.
const ITEMS = [
	[ '+1 555 0100', 'M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.6 17.6 0 0 0 4.168 6.608 17.6 17.6 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.68.68 0 0 0-.58-.122l-2.19.547a1.75 1.75 0 0 1-1.657-.459L5.482 8.062a1.75 1.75 0 0 1-.46-1.657l.548-2.19a.68.68 0 0 0-.122-.58z' ],
	[ 'hello@example.com', 'M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z' ],
	[ '12 Market Street', 'M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6' ],
	[ 'Mon–Fri 9–18', 'M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z' ],
];

/*
 * A dark top bar with the store's phone, email, address and hours; each in
 * turn is hovered.
 */
export default function StoreContactPreview() {
	const active = useLoopIndex( ITEMS.length, 1000 );

	return (
		<div style={ frame }>
			<div style={ stage }>
				<div style={ { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5em 1.1em', width: '100%', padding: '0.7em', borderRadius: '0.4em', background: '#111827' } }>
					{ ITEMS.map( ( [ text, path ], index ) => (
						<motion.span
							key={ text }
							animate={ { color: index === active ? '#93c5fd' : '#ffffff' } }
							transition={ { duration: 0.25, ease: EASE } }
							style={ { display: 'inline-flex', alignItems: 'center', gap: '0.35em', fontSize: '0.6em' } }
						>
							<svg viewBox="0 0 16 16" width="1.1em" height="1.1em" fill="currentColor" aria-hidden="true">
								<path d={ path } />
							</svg>
							{ text }
						</motion.span>
					) ) }
				</div>
			</div>
		</div>
	);
}
