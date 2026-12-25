import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Filters being chosen: a color, a size and a price range.
 */
const STEPS = [
	{ color: false, size: '', min: 0, max: 100 },
	{ color: true, size: '', min: 0, max: 100 },
	{ color: true, size: 'M', min: 0, max: 100 },
	{ color: true, size: 'M', min: 20, max: 70 },
];

const heading = { margin: 0, fontSize: '0.5em', fontWeight: 700 };

export default function ShopFiltersPreview() {
	const step = STEPS[ useLoopIndex( STEPS.length, 1200 ) ];

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<p style={ heading }>Color</p>
				<div style={ { display: 'flex', flexDirection: 'column', gap: '0.25em' } }>
					{ [ 'Blue', 'Red' ].map( ( name, index ) => (
						<span key={ name } style={ { display: 'flex', alignItems: 'center', gap: '0.35em', fontSize: '0.45em' } }>
							<motion.span
								animate={ { background: index === 0 && step.color ? '#111827' : '#ffffff' } }
								transition={ { duration: 0.25, ease: EASE } }
								style={ { width: '1em', height: '1em', border: '1px solid #9ca3af', borderRadius: '0.2em', color: '#fff', fontSize: '0.9em', lineHeight: 1, textAlign: 'center' } }
							>
								{ index === 0 && step.color ? '✓' : '' }
							</motion.span>
							{ name }
						</span>
					) ) }
				</div>
				<p style={ { ...heading, paddingTop: '0.4em', borderTop: '1px solid #e5e7eb' } }>Size</p>
				<div style={ { display: 'flex', gap: '0.3em' } }>
					{ [ 'S', 'M', 'L' ].map( ( size ) => (
						<motion.span
							key={ size }
							animate={ { background: step.size === size ? '#111827' : '#ffffff', color: step.size === size ? '#ffffff' : '#111827' } }
							transition={ { duration: 0.25, ease: EASE } }
							style={ { padding: '0.2em 0.6em', border: '1px solid #d1d5db', borderRadius: '999px', fontSize: '0.45em' } }
						>
							{ size }
						</motion.span>
					) ) }
				</div>
				<p style={ { ...heading, paddingTop: '0.4em', borderTop: '1px solid #e5e7eb' } }>Price</p>
				<div style={ { position: 'relative', height: '0.8em', margin: '0 0.3em' } }>
					<span style={ { position: 'absolute', top: '50%', left: 0, right: 0, height: '0.15em', borderRadius: '999px', background: '#e5e7eb', transform: 'translateY(-50%)' } } />
					{ [ step.min, step.max ].map( ( value, index ) => (
						<motion.span
							key={ index }
							animate={ { left: `${ value }%` } }
							transition={ { duration: 0.5, ease: EASE } }
							style={ { position: 'absolute', top: '50%', width: '0.6em', height: '0.6em', borderRadius: '50%', background: '#111827', transform: 'translate(-50%, -50%)' } }
						/>
					) ) }
				</div>
				<span style={ { fontSize: '0.42em', color: '#6b7280' } }>${ step.min * 2 } – ${ step.max * 2 }</span>
			</div>
		</div>
	);
}
