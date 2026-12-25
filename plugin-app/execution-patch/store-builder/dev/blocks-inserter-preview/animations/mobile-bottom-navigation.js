import { motion, frame, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

// Home, shop, search, cart, account (Bootstrap Icons).
const ITEMS = [
	[ 'Home', 'M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z' ],
	[ 'Shop', 'M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5z' ],
	[ 'Search', 'M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0' ],
	[ 'Cart', 'M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1m3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4z' ],
	[ 'Account', 'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4' ],
];

/*
 * A phone screen with the app-style bar along its bottom; the current item
 * moves from tab to tab.
 */
export default function MobileBottomNavigationPreview() {
	const active = useLoopIndex( ITEMS.length, 1000 );

	return (
		<div style={ { ...frame, alignItems: 'center', justifyContent: 'center' } }>
			<div style={ { position: 'relative', height: '100%', aspectRatio: '9 / 16', maxWidth: '100%', border: '0.3em solid #111827', borderRadius: '1em', background: '#f8fafc', overflow: 'hidden' } }>
				<div style={ { position: 'absolute', inset: '0.6em 0.6em 3.2em', display: 'flex', flexDirection: 'column', gap: '0.4em' } }>
					<span style={ { height: '35%', borderRadius: '0.4em', background: 'linear-gradient(135deg, #dbeafe, #e9d5ff)' } } />
					<span style={ { height: '0.5em', width: '70%', borderRadius: '999px', background: '#e2e8f0' } } />
					<span style={ { height: '0.5em', width: '50%', borderRadius: '999px', background: '#e2e8f0' } } />
				</div>
				<div style={ { position: 'absolute', left: 0, right: 0, bottom: 0, height: '2.6em', display: 'flex', justifyContent: 'space-around', alignItems: 'center', borderTop: '1px solid #e5e7eb', background: '#fff', boxShadow: '0 -0.2em 0.6em rgba(15, 23, 42, 0.06)' } }>
					{ ITEMS.map( ( [ label, path ], index ) => (
						<motion.span
							key={ label }
							animate={ { color: index === active ? '#111827' : '#9ca3af', y: index === active ? -1 : 0 } }
							transition={ { duration: 0.25, ease: EASE } }
							style={ { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15em' } }
						>
							<svg viewBox="0 0 16 16" width="0.85em" height="0.85em" fill="currentColor" aria-hidden="true">
								<path d={ path } />
							</svg>
							<span style={ { fontSize: '0.32em', fontWeight: 600 } }>{ label }</span>
						</motion.span>
					) ) }
				</div>
			</div>
		</div>
	);
}
