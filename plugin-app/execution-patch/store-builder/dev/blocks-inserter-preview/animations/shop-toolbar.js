import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The toolbar's switch turns the products from a grid into a list.
 */
const TONES = [ '#bfdbfe', '#fde68a', '#bbf7d0' ];

const icon = ( active ) => ( {
	display: 'inline-flex',
	width: '1.1em',
	height: '1.1em',
	borderRadius: '0.25em',
	background: active ? '#e5e7eb' : 'transparent',
	color: active ? '#111827' : '#9ca3af',
	alignItems: 'center',
	justifyContent: 'center',
	fontSize: '0.7em',
} );

export default function ShopToolbarPreview() {
	const list = useLoopIndex( 2, 1600 ) === 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '0.5em' } }>
				<div style={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5em', width: '100%', padding: '0.35em 0.5em', border: '1px solid #e5e7eb', borderRadius: '0.5em', boxSizing: 'border-box' } }>
					<span style={ { fontSize: '0.45em', color: '#4b5563' } }>Showing 1–12 of 48 products</span>
					<span style={ { display: 'inline-flex', alignItems: 'center', gap: '0.4em' } }>
						<span style={ { padding: '0.25em 0.5em', border: '1px solid #d1d5db', borderRadius: '0.35em', fontSize: '0.42em' } }>Default sorting ▾</span>
						<span style={ icon( ! list ) } aria-hidden="true">▦</span>
						<span style={ icon( list ) } aria-hidden="true">☰</span>
					</span>
				</div>
				<div style={ { display: 'grid', gridTemplateColumns: list ? '1fr' : 'repeat(3, 1fr)', gap: '0.35em', width: '100%' } }>
					{ TONES.map( ( tone, index ) => (
						<motion.div
							key={ `${ list }-${ index }` }
							initial={ { opacity: 0 } }
							animate={ { opacity: 1 } }
							transition={ { duration: 0.35, delay: index * 0.05, ease: EASE } }
							style={ { display: 'flex', flexDirection: list ? 'row' : 'column', alignItems: list ? 'center' : 'stretch', gap: '0.35em' } }
						>
							<div style={ { flex: 'none', width: list ? '1.6em' : 'auto', aspectRatio: list ? '1 / 1' : '4 / 3', borderRadius: '0.3em', background: tone } } />
							<div style={ { display: 'flex', flexDirection: 'column', gap: '0.2em', flex: '1 1 auto' } }>
								<span style={ { height: '0.3em', width: '70%', borderRadius: '999px', background: '#d1d5db' } } />
								<span style={ { height: '0.3em', width: '35%', borderRadius: '999px', background: '#111827' } } />
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
