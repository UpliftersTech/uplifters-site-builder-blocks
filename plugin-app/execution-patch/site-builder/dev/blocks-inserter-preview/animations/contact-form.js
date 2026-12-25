import { AnimatePresence, motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

const NAME = 'Sam Carter';
const MESSAGE = 'Hi! Are you free next week for a quick call?';

/*
 * A name and a message fill in, Send message is pressed, the thank-you
 * appears and an envelope flies off to the inbox.
 */
export default function ContactFormPreview() {
	const step = useLoopIndex( 5, 1000 );
	const box = { display: 'flex', alignItems: 'center', height: '2em', padding: '0 0.6em', border: '1px solid #d1d5db', borderRadius: '0.4em', background: '#fff', fontSize: '0.6em' };
	const label = { fontSize: '0.5em', fontWeight: 700, color: '#374151' };

	return (
		<div style={ frame }>
			<div style={ { ...stage, alignItems: 'stretch', gap: '0.45em' } }>
				<div style={ { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45em' } }>
					<span style={ { display: 'flex', flexDirection: 'column', gap: '0.2em' } }>
						<span style={ label }>Name</span>
						<span style={ { ...box, color: step >= 1 ? '#111827' : '#9ca3af' } }>{ step >= 1 ? NAME : 'Your name' }</span>
					</span>
					<span style={ { display: 'flex', flexDirection: 'column', gap: '0.2em' } }>
						<span style={ label }>Email</span>
						<span style={ { ...box, color: step >= 1 ? '#111827' : '#9ca3af' } }>{ step >= 1 ? 'sam@example.com' : 'you@example.com' }</span>
					</span>
				</div>
				<span style={ { display: 'flex', flexDirection: 'column', gap: '0.2em' } }>
					<span style={ label }>Message</span>
					<span style={ { ...box, alignItems: 'flex-start', height: '4.2em', paddingTop: '0.5em', color: step >= 2 ? '#111827' : '#9ca3af' } }>{ step >= 2 ? MESSAGE : 'How can we help?' }</span>
				</span>
				<div style={ { display: 'flex', alignItems: 'center', gap: '0.6em' } }>
					<motion.span
						animate={ { scale: 3 === step ? 0.94 : 1 } }
						transition={ { duration: 0.2, ease: EASE } }
						style={ { display: 'flex', alignItems: 'center', height: '2em', padding: '0 1em', borderRadius: '0.4em', background: '#2563eb', color: '#fff', fontSize: '0.6em', fontWeight: 700 } }
					>
						Send message
					</motion.span>
					<AnimatePresence>
						{ step >= 3 && (
							<motion.span
								key="sent"
								initial={ { opacity: 1, x: 0, y: 0 } }
								animate={ { opacity: 0, x: '4em', y: '-1.5em' } }
								transition={ { duration: 0.9, ease: EASE } }
								style={ { fontSize: '0.8em' } }
							>
								✉
							</motion.span>
						) }
					</AnimatePresence>
				</div>
				<AnimatePresence>
					{ 4 === step && (
						<motion.span
							key="thanks"
							initial={ { opacity: 0, y: 4 } }
							animate={ { opacity: 1, y: 0 } }
							exit={ { opacity: 0 } }
							transition={ { duration: 0.3, ease: EASE } }
							style={ { color: '#16a34a', fontSize: '0.55em', fontWeight: 600 } }
						>
							Thank you! Your message is on its way.
						</motion.span>
					) }
				</AnimatePresence>
			</div>
		</div>
	);
}
