import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Featured products in large cards, one after another taking the light:
 * image, title, a sale price with its saving, and the button.
 */
const CARDS = [ '#c7d2fe', '#fde68a', '#bbf7d0' ];

export default function FeaturedProductPreview() {
	const active = useLoopIndex( CARDS.length, 1200 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch' } }>
				<div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45em' } }>
					{ CARDS.map( ( tone, i ) => (
						<motion.div
							key={ tone }
							animate={ { scale: i === active ? 1.04 : 1, boxShadow: i === active ? '0 0.5em 1.1em rgba(17,24,39,.18)' : '0 0 0 rgba(0,0,0,0)' } }
							transition={ { duration: 0.35, ease: EASE } }
							style={ { position: 'relative', border: '1px solid #e2e8f0', borderRadius: '0.55em', overflow: 'hidden', background: '#fff' } }
						>
							<div style={ { height: '3.4em', background: tone } } />
							<span style={ { position: 'absolute', top: '0.3em', left: '0.3em', padding: '0.1em 0.35em', borderRadius: '0.2em', background: '#dc2626', color: '#fff', fontSize: '0.38em', fontWeight: 700 } }>−20%</span>
							<div style={ { padding: '0.4em', display: 'flex', flexDirection: 'column', gap: '0.25em' } }>
								<div style={ { height: '0.35em', width: '70%', borderRadius: '999px', background: '#111827' } } />
								<span style={ { fontSize: '0.45em', fontWeight: 700, color: '#dc2626' } }>Save 20%</span>
								<span style={ { alignSelf: 'flex-start', padding: '0.25em 0.5em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.42em', fontWeight: 650 } }>Add to cart</span>
							</div>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
