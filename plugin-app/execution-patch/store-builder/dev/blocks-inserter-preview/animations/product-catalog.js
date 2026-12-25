import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Two rows of product cards fill in one after another, a sale badge on one,
 * then the page links underneath.
 */
const CARDS = [
	[ '#c7d2fe', '−20%' ],
	[ '#fde68a', '' ],
	[ '#bbf7d0', '' ],
	[ '#fbcfe8', '' ],
	[ '#bae6fd', '−15%' ],
	[ '#ddd6fe', '' ],
];

export default function ProductCatalogPreview() {
	const shown = useLoopIndex( CARDS.length + 2, 500 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4em' } }>
					{ CARDS.map( ( [ tone, badge ], i ) => (
						<motion.div
							key={ i }
							animate={ { opacity: i < shown ? 1 : 0.15, y: i < shown ? '0em' : '0.4em' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { border: '1px solid #e2e8f0', borderRadius: '0.4em', overflow: 'hidden', background: '#fff' } }
						>
							<div style={ { position: 'relative', aspectRatio: '4/3', background: tone } }>
								{ badge && (
									<span style={ { position: 'absolute', top: '0.25em', left: '0.25em', padding: '0.1em 0.35em', borderRadius: '0.2em', background: '#dc2626', color: '#fff', fontSize: '0.38em', fontWeight: 700 } }>{ badge }</span>
								) }
							</div>
							<div style={ { padding: '0.3em', display: 'flex', flexDirection: 'column', gap: '0.2em' } }>
								<div style={ { height: '0.3em', width: '75%', borderRadius: '999px', background: '#cbd5e1' } } />
								<div style={ { height: '0.3em', width: '40%', borderRadius: '999px', background: '#111827' } } />
							</div>
						</motion.div>
					) ) }
				</div>
				<div style={ { display: 'flex', justifyContent: 'center', gap: '0.25em' } }>
					{ [ '1', '2', '3' ].map( ( page, i ) => (
						<span key={ page } style={ { minWidth: '1.2em', padding: '0.1em 0.3em', borderRadius: '0.25em', border: '1px solid #e2e8f0', background: i === 0 ? '#111827' : '#fff', color: i === 0 ? '#fff' : '#111827', fontSize: '0.42em', textAlign: 'center' } }>{ page }</span>
					) ) }
				</div>
			</div>
		</div>
	);
}
