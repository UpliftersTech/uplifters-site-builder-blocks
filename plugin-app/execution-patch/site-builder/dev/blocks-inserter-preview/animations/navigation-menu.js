import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const ITEMS = [ 'Home', 'Shop', 'Sale', 'About' ];
const SUBMENU = [ 'New arrivals', 'Clothing', 'Shoes' ];

/*
 * A row of menu links; Shop opens its submenu, and Sale wears a badge.
 */
export default function NavigationMenuPreview() {
	const open = useLoopIndex( 2, 1400 ) === 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, justifyContent: 'flex-start', paddingTop: '0.6em' } }>
				<div style={ { display: 'flex', gap: '1.1em', alignItems: 'center' } }>
					{ ITEMS.map( ( item ) => (
						<span key={ item } style={ { position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '0.3em', fontSize: '0.75em', fontWeight: 650, color: item === 'Shop' && open ? '#2563eb' : '#111827' } }>
							{ item }
							{ item === 'Shop' && <span style={ { fontSize: '0.7em' } }>▾</span> }
							{ item === 'Sale' && (
								<span style={ { padding: '0.1em 0.35em', borderRadius: '999px', background: '#dc2626', color: '#fff', fontSize: '0.6em', fontWeight: 700 } }>Sale</span>
							) }
							{ item === 'Shop' && (
								<motion.span
									animate={ { opacity: open ? 1 : 0, y: open ? 0 : -6 } }
									transition={ { duration: 0.3, ease: EASE } }
									style={ {
										position: 'absolute',
										top: '160%',
										left: '-0.6em',
										width: '8em',
										padding: '0.4em',
										border: '1px solid #e2e8f0',
										borderRadius: '0.45em',
										background: '#fff',
										boxShadow: '0 0.5em 1.2em rgba(15, 23, 42, 0.12)',
										display: 'flex',
										flexDirection: 'column',
										gap: '0.3em',
										color: '#111827',
										fontWeight: 500,
									} }
								>
									{ SUBMENU.map( ( link ) => (
										<span key={ link } style={ { fontSize: '0.85em' } }>
											{ link }
										</span>
									) ) }
								</motion.span>
							) }
						</span>
					) ) }
				</div>
			</div>
		</div>
	);
}
