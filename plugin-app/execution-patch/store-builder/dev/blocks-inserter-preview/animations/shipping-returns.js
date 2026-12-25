import { motion, frame, stage, row, EASE } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Delivery, shipping and returns line up in a soft panel, each with its
 * icon, the return policy link last.
 */
const LINES = [
	{ label: 'Delivery', text: 'Ships in 1–2 days', icon: 'M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2' },
	{ label: 'Shipping', text: 'Free over $50', icon: 'M0 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1zm3 0a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2V6a2 2 0 0 1-2-2zm5 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4' },
	{ label: 'Returns', text: '30-day returns', icon: 'M8 3a5 5 0 1 1-4.546 2.914.5.5 0 0 0-.908-.417A6 6 0 1 0 8 2zm0 1.466V.534a.25.25 0 0 0-.41-.192L5.23 2.308a.25.25 0 0 0 0 .384l2.36 1.966A.25.25 0 0 0 8 4.466', link: true },
];

const CYCLE = 3;

export default function ShippingReturnsPreview() {
	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch' } }>
				<div style={ { display: 'flex', flexDirection: 'column', gap: '0.5em', padding: '0.7em', border: '1px solid #e2e8f0', borderRadius: '0.5em', background: '#f8fafc' } }>
					{ LINES.map( ( line, i ) => (
						<motion.div
							key={ line.label }
							animate={ { opacity: [ 0, 1, 1, 0 ], y: [ '0.4em', '0em', '0em', '0em' ] } }
							transition={ { duration: CYCLE, repeat: Infinity, delay: i * 0.15, times: [ 0, 0.2, 0.9, 1 ], ease: EASE } }
							style={ { ...row, gap: '0.5em', alignItems: 'center' } }
						>
							<span style={ { width: '1.6em', height: '1.6em', display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#fff', flexShrink: 0 } }>
								<svg viewBox="0 0 16 16" aria-hidden="true" style={ { width: '0.8em', height: '0.8em', fill: '#172033' } }><path d={ line.icon } /></svg>
							</span>
							<span style={ { display: 'flex', flexDirection: 'column', fontSize: '0.55em', lineHeight: 1.3 } }>
								<strong>{ line.label }</strong>
								<span style={ { color: '#64748b' } }>{ line.text }</span>
								{ line.link && <span style={ { color: '#2563eb', textDecoration: 'underline' } }>Return policy</span> }
							</span>
						</motion.div>
					) ) }
				</div>
			</div>
		</div>
	);
}
