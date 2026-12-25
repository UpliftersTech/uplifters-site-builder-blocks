import { motion, frame, row, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const ITEMS = [ 'Clothing', 'Shoes', 'Bags', 'Decor', 'Sale' ];

/*
 * The menu button is tapped and the panel slides in from the side.
 */
export default function OffCanvasMenuPreview() {
	const step = useLoopIndex( 2, 1500 );
	const open = step === 1;

	return (
		<div style={ { ...frame, position: 'relative' } }>
			<div style={ { ...row, justifyContent: 'space-between' } }>
				<motion.span
					animate={ { scale: open ? 0.88 : 1 } }
					transition={ { duration: 0.25, ease: EASE } }
					style={ { display: 'inline-flex', fontSize: '1.4em', color: '#111827' } }
				>
					<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
						<path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
					</svg>
				</motion.span>
				<strong style={ { fontSize: '0.8em' } }>Your Store</strong>
				<span style={ { width: '1.4em' } } />
			</div>

			<motion.div
				animate={ { opacity: open ? 1 : 0 } }
				transition={ { duration: 0.35, ease: EASE } }
				style={ { position: 'absolute', inset: 0, background: 'rgba(17, 24, 39, 0.4)' } }
			/>

			<motion.div
				animate={ { x: open ? '0%' : '-105%' } }
				transition={ { duration: 0.45, ease: EASE } }
				style={ {
					position: 'absolute',
					top: 0,
					bottom: 0,
					left: 0,
					width: '55%',
					padding: '0.7em',
					background: '#fff',
					boxShadow: '0.4em 0 1.2em rgba(15, 23, 42, 0.16)',
					display: 'flex',
					flexDirection: 'column',
				} }
			>
				<strong style={ { fontSize: '0.75em', marginBottom: '0.4em' } }>Menu</strong>
				{ ITEMS.map( ( item ) => (
					<span
						key={ item }
						style={ {
							padding: '0.4em 0',
							borderTop: '1px solid #e2e8f0',
							fontSize: '0.62em',
							fontWeight: 600,
						} }
					>
						{ item }
					</span>
				) ) }
			</motion.div>
		</div>
	);
}
