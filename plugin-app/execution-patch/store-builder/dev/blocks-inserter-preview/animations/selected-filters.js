import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The filters in use as chips; one is removed, then they come back.
 */
const CHIPS = [ 'Color: Blue', 'Size: M', 'Price: $20 – $80', 'In stock' ];

export default function SelectedFiltersPreview() {
	const shown = CHIPS.length - useLoopIndex( 3, 1300 );

	return (
		<div style={ frame }>
			<div style={ { ...stage } }>
				<div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '0.4em' } }>
					{ CHIPS.slice( 0, shown ).map( ( text ) => (
						<motion.span
							key={ text }
							initial={ { opacity: 0, scale: 0.9 } }
							animate={ { opacity: 1, scale: 1 } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { display: 'inline-flex', alignItems: 'center', gap: '0.4em', padding: '0.35em 0.55em 0.35em 0.7em', borderRadius: '999px', background: '#f3f4f6', color: '#111827', fontSize: '0.5em' } }
						>
							{ text }
							<span style={ { opacity: 0.7 } } aria-hidden="true">✕</span>
						</motion.span>
					) ) }
					<span style={ { fontSize: '0.5em', fontWeight: 700, textDecoration: 'underline' } }>Clear all</span>
				</div>
			</div>
		</div>
	);
}
