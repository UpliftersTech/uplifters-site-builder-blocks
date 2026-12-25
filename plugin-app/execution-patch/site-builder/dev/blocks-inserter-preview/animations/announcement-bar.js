import { motion, frame, muted, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

export default function AnnouncementBarPreview() {
	// 0: bar showing, 1: bar dismissed.
	const state = useLoopIndex( 2, 2000 );
	const showing = state === 0;

	return (
		<div style={ { ...frame, padding: 0, background: '#f8fafc' } }>
			<motion.div
				animate={ { opacity: showing ? 1 : 0, y: showing ? '0em' : '-1.2em' } }
				transition={ { duration: 0.4, ease: EASE } }
				style={ {
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: '0.8em',
					padding: '0.7em 1em',
					background: '#1e1e1e',
					color: '#fff',
					fontSize: '0.82em',
				} }
			>
				<span>Free delivery on orders this week</span>
				<span
					style={ {
						padding: '0.3em 0.7em',
						borderRadius: '0.35em',
						background: '#fff',
						color: '#1e1e1e',
						fontWeight: 650,
					} }
				>
					Shop now
				</span>
				<span style={ { marginLeft: '0.4em', opacity: 0.8 } }>✕</span>
			</motion.div>
			<div style={ { padding: '1em 1.2em' } }>
				<div style={ { height: '0.7em', width: '45%', borderRadius: '0.3em', background: '#cbd5e1' } } />
				<p style={ { ...muted, marginTop: '0.8em' } }>
					Dismissed bars stay hidden for as many days as you choose.
				</p>
			</div>
		</div>
	);
}
