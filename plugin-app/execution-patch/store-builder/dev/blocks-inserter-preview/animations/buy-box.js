import { frame, stage, row, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * A color and a size are picked, then the button goes from waiting for a
 * choice to "Added to cart".
 */
const COLORS = [ [ 'Navy', '#1e3a8a' ], [ 'Sand', '#d6c4a1' ], [ 'Olive', '#556b2f' ] ];
const SIZES = [ 'S', 'M', 'L' ];
const STEPS = [ [ -1, -1, false ], [ 1, -1, false ], [ 1, 2, false ], [ 1, 2, true ] ];

export default function BuyBoxPreview() {
	const step = useLoopIndex( STEPS.length, 1200 );
	const [ color, size, added ] = STEPS[ step ];
	const ready = color !== -1 && size !== -1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'flex-start', gap: '0.6em' } }>
				<div style={ { ...row, gap: '0.4em' } }>
					{ COLORS.map( ( [ name, hex ], i ) => (
						<span key={ name } style={ { padding: '0.15em', borderRadius: '50%', border: `2px solid ${ i === color ? '#172033' : 'transparent' }`, transition: 'border-color .3s ease' } }>
							<span style={ { display: 'block', width: '1.3em', height: '1.3em', borderRadius: '50%', background: hex } } />
						</span>
					) ) }
				</div>

				<div style={ { ...row, gap: '0.4em' } }>
					{ SIZES.map( ( name, i ) => (
						<span
							key={ name }
							style={ {
								minWidth: '1.9em',
								height: '1.9em',
								display: 'grid',
								placeItems: 'center',
								borderRadius: '999px',
								border: `1px solid ${ i === size ? '#172033' : '#cbd5e1' }`,
								boxShadow: i === size ? '0 0 0 1px #172033' : 'none',
								background: '#fff',
								color: '#172033',
								fontSize: '0.6em',
								fontWeight: 500,
								transition: 'border-color .3s ease, box-shadow .3s ease',
							} }
						>
							{ name }
						</span>
					) ) }
				</div>

				<div style={ { ...row, gap: '0.45em' } }>
					<span style={ { display: 'flex', alignItems: 'center', gap: '0.7em', height: '2.1em', padding: '0 0.6em', border: '1px solid #cbd5e1', borderRadius: '0.4em', fontSize: '0.62em' } }>
						<span>−</span>
						<span style={ { fontWeight: 600 } }>1</span>
						<span>+</span>
					</span>
					<span
						style={ {
							display: 'grid',
							placeItems: 'center',
							height: '2.1em',
							padding: '0 1.1em',
							borderRadius: '0.4em',
							background: added ? '#15803d' : '#172033',
							color: '#fff',
							fontSize: '0.62em',
							fontWeight: 700,
							opacity: ready ? 1 : 0.45,
							transition: 'opacity .3s ease, background-color .3s ease',
						} }
					>
						{ added ? 'Added to cart' : 'Add to cart' }
					</span>
				</div>
			</div>
		</div>
	);
}
