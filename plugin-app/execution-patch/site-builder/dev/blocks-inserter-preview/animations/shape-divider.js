import { AnimatePresence, motion, frame, row, chip, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/** The block's two kinds of divider, with the look of the section below. */
const MODES = [
	{ key: 'line', label: 'Line', below: '#f8fafc', bar: '#e2e8f0' },
	{ key: 'shape', label: 'Shape', below: '#0284c7', bar: 'rgba(255, 255, 255, 0.45)' },
];

const WAVES = [
	'M0,16 C35,28 70,4 105,16 C140,28 170,8 200,16 L200,32 L0,32 Z',
	'M0,16 C35,4 70,28 105,16 C140,4 170,24 200,16 L200,32 L0,32 Z',
];

const bar = ( width ) => ( {
	width,
	height: '0.45em',
	borderRadius: '0.25em',
	flexShrink: 0,
} );

export default function ShapeDividerPreview() {
	const mode = MODES[ useLoopIndex( MODES.length, 2600 ) ];
	const isLine = 'line' === mode.key;

	return (
		<div style={ { ...frame, padding: 0 } }>
			<div
				style={ {
					flex: '1 1 0',
					minHeight: 0,
					padding: '0.9em 1.1em 0',
					display: 'flex',
					flexDirection: 'column',
					gap: '0.45em',
				} }
			>
				<div style={ { ...row, justifyContent: 'space-between' } }>
					<div style={ { ...bar( '38%' ), background: '#cbd5e1' } } />
					<AnimatePresence mode="wait" initial={ false }>
						<motion.span
							key={ mode.key }
							initial={ { opacity: 0, y: '-0.3em' } }
							animate={ { opacity: 1, y: '0em' } }
							exit={ { opacity: 0, y: '0.3em' } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { ...chip, padding: '0.35em 0.75em', background: '#eff6ff', color: '#1d4ed8' } }
						>
							{ mode.label }
						</motion.span>
					</AnimatePresence>
				</div>
				<div style={ { ...bar( '72%' ), background: '#e2e8f0' } } />
				<div style={ { ...bar( '52%' ), background: '#e2e8f0' } } />
			</div>

			<div
				style={ {
					position: 'relative',
					height: '2.4em',
					flexShrink: 0,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				} }
			>
				<AnimatePresence>
					{ isLine ? (
						<motion.div
							key="line"
							initial={ { width: '0%', opacity: 0 } }
							animate={ { width: '72%', opacity: 1 } }
							exit={ { opacity: 0 } }
							transition={ { duration: 0.7, ease: EASE } }
							style={ { height: '0.16em', borderRadius: '0.08em', background: '#94a3b8' } }
						/>
					) : (
						<motion.svg
							key="wave"
							viewBox="0 0 200 32"
							preserveAspectRatio="none"
							initial={ { y: '1.2em', opacity: 0 } }
							animate={ { y: '0em', opacity: 1 } }
							exit={ { y: '1.2em', opacity: 0 } }
							transition={ { duration: 0.6, ease: EASE } }
							style={ { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' } }
						>
							<motion.path
								animate={ { d: WAVES.concat( WAVES[ 0 ] ) } }
								transition={ { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } }
								fill={ MODES[ 1 ].below }
							/>
						</motion.svg>
					) }
				</AnimatePresence>
			</div>

			<motion.div
				animate={ { backgroundColor: mode.below } }
				transition={ { duration: 0.6, ease: EASE } }
				style={ {
					flex: '1 1 0',
					minHeight: 0,
					padding: '0.5em 1.1em 0.9em',
					display: 'flex',
					flexDirection: 'column',
					gap: '0.45em',
					backgroundColor: MODES[ 0 ].below,
				} }
			>
				{ [ '64%', '44%' ].map( ( width ) => (
					<motion.div
						key={ width }
						animate={ { backgroundColor: mode.bar } }
						transition={ { duration: 0.6, ease: EASE } }
						style={ { ...bar( width ), backgroundColor: MODES[ 0 ].bar } }
					/>
				) ) }
			</motion.div>
		</div>
	);
}
