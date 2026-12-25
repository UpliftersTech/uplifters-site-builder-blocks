import { AnimatePresence, motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Thumbnails take turns: each one picked lights its border and slides its
 * picture into the large image above.
 */
const TILES = [
	'linear-gradient(135deg, #dbeafe 0%, #c7d2fe 50%, #e9d5ff 100%)',
	'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
	'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
	'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
];

export default function SingleProductGalleryPreview() {
	const active = useLoopIndex( TILES.length, 1300 );

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.4em' } }>
				<div style={ { position: 'relative', flex: '1 1 auto', minHeight: 0, borderRadius: '0.5em', overflow: 'hidden', background: '#f8fafc' } }>
					<AnimatePresence mode="popLayout" initial={ false }>
						<motion.div
							key={ active }
							initial={ { opacity: 0, x: '1.5em' } }
							animate={ { opacity: 1, x: '0em' } }
							exit={ { opacity: 0, x: '-1.5em' } }
							transition={ { duration: 0.45, ease: EASE } }
							style={ { position: 'absolute', inset: 0, background: TILES[ active ] } }
						/>
					</AnimatePresence>
					<span style={ { position: 'absolute', top: '50%', right: '0.4em', width: '1.3em', height: '1.3em', marginTop: '-0.65em', display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#fff', fontSize: '0.6em', boxShadow: '0 1px 4px rgba(0,0,0,.15)' } }>›</span>
				</div>

				<div style={ { display: 'grid', gridTemplateColumns: `repeat(${ TILES.length }, 1fr)`, gap: '0.35em', flexShrink: 0 } }>
					{ TILES.map( ( tile, i ) => (
						<span
							key={ tile }
							style={ {
								aspectRatio: '1 / 1',
								borderRadius: '0.3em',
								background: tile,
								border: `2px solid ${ i === active ? '#172033' : 'transparent' }`,
								opacity: i === active ? 1 : 0.7,
								transition: 'border-color .3s ease, opacity .3s ease',
							} }
						/>
					) ) }
				</div>
			</div>
		</div>
	);
}
