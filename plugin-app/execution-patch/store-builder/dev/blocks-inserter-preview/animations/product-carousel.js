import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A row of product cards slides one card to the left at a time, with arrows
 * at the sides and the current dot moving along.
 */
const CARDS = [ '#c7d2fe', '#fde68a', '#bbf7d0', '#fbcfe8', '#bae6fd', '#ddd6fe' ];

const arrow = ( side ) => ( {
	position: 'absolute',
	top: '40%',
	[ side ]: '-0.2em',
	zIndex: 2,
	width: '1.3em',
	height: '1.3em',
	borderRadius: '50%',
	background: '#fff',
	boxShadow: '0 0.15em 0.4em rgba(17,24,39,.18)',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	fontSize: '0.6em',
} );

export default function ProductCarouselPreview() {
	const offset = useLoopIndex( 3, 1300 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.5em' } }>
				<div style={ { position: 'relative', overflow: 'hidden', padding: '0 0.2em' } }>
					<span style={ arrow( 'left' ) }>‹</span>
					<span style={ arrow( 'right' ) }>›</span>
					<motion.div
						animate={ { x: `${ -offset * 34 }%` } }
						transition={ { duration: 0.45, ease: EASE } }
						style={ { display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '31%', gap: '3%' } }
					>
						{ CARDS.map( ( tone ) => (
							<div key={ tone } style={ { border: '1px solid #e2e8f0', borderRadius: '0.4em', overflow: 'hidden', background: '#fff' } }>
								<div style={ { aspectRatio: '1/1', background: tone } } />
								<div style={ { padding: '0.3em', display: 'flex', flexDirection: 'column', gap: '0.2em' } }>
									<div style={ { height: '0.3em', width: '70%', borderRadius: '999px', background: '#cbd5e1' } } />
									<div style={ { height: '0.3em', width: '35%', borderRadius: '999px', background: '#111827' } } />
								</div>
							</div>
						) ) }
					</motion.div>
				</div>
				<div style={ { display: 'flex', justifyContent: 'center', gap: '0.25em' } }>
					{ [ 0, 1, 2 ].map( ( dot ) => (
						<motion.span
							key={ dot }
							animate={ { width: dot === offset ? '1em' : '0.35em', background: dot === offset ? '#111827' : '#d1d5db' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { height: '0.35em', borderRadius: '999px', display: 'block' } }
						/>
					) ) }
				</div>
			</div>
		</div>
	);
}
