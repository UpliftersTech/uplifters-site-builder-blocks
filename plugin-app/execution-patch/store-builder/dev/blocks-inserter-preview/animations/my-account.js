import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The account's sidebar moves from page to page; the dashboard shows the
 * latest order.
 */
const PAGES = [ 'Dashboard', 'Orders', 'Addresses', 'Account details' ];

const bar = ( width, tone = '#d1d5db' ) => ( { height: '0.3em', width, borderRadius: '999px', background: tone } );

export default function MyAccountPreview() {
	const current = useLoopIndex( PAGES.length, 1300 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, flexDirection: 'row', alignItems: 'stretch', gap: '0.6em' } }>
				<div style={ { display: 'flex', flexDirection: 'column', gap: '0.2em', width: '36%', padding: '0.3em', border: '1px solid #e5e7eb', borderRadius: '0.5em', background: '#f9fafb' } }>
					{ PAGES.map( ( page, index ) => (
						<motion.span
							key={ page }
							animate={ { background: index === current ? '#111827' : 'rgba(17,24,39,0)', color: index === current ? '#ffffff' : '#374151' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { padding: '0.35em 0.5em', borderRadius: '0.35em', fontSize: '0.42em', fontWeight: 600, whiteSpace: 'nowrap' } }
						>
							{ page }
						</motion.span>
					) ) }
				</div>
				<motion.div
					key={ current }
					initial={ { opacity: 0, y: 4 } }
					animate={ { opacity: 1, y: 0 } }
					transition={ { duration: 0.35, ease: EASE } }
					style={ { flex: '1 1 auto', display: 'flex', flexDirection: 'column', gap: '0.4em' } }
				>
					<span style={ { fontSize: '0.5em', fontWeight: 700 } }>{ PAGES[ current ] }</span>
					{ current === 0 ? (
						<div style={ { display: 'flex', flexDirection: 'column', gap: '0.3em', padding: '0.5em', border: '1px solid #e5e7eb', borderRadius: '0.5em' } }>
							<span style={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.42em', fontWeight: 700 } }>
								Order #1024
								<span style={ { padding: '0.15em 0.6em', borderRadius: '999px', background: '#dbeafe', color: '#1d4ed8' } }>Processing</span>
							</span>
							<span style={ bar( '60%' ) } />
							<span style={ { alignSelf: 'flex-start', padding: '0.25em 0.6em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.38em', fontWeight: 600 } }>View order</span>
						</div>
					) : (
						[ 0, 1, 2 ].map( ( row ) => (
							<span key={ row } style={ { display: 'flex', justifyContent: 'space-between', gap: '0.4em', paddingBottom: '0.3em', borderBottom: '1px solid #e5e7eb' } }>
								<span style={ bar( '40%', '#111827' ) } />
								<span style={ bar( '25%' ) } />
							</span>
						) )
					) }
				</motion.div>
			</div>
		</div>
	);
}
