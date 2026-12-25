import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';
import { CHANNEL_ICONS, CHANNEL_COLORS } from '../../api-requests/content-queries/contact-channels';

/*
 * A page with the floating chat button in its corner, opening its list of
 * channels and closing it again.
 */
const SHOWN = [
	['whatsapp', 'WhatsApp'],
	['messenger', 'Messenger'],
	['telegram', 'Telegram'],
	['phone', 'Phone'],
];

const line = ( width ) => ( { height: '0.35em', width, borderRadius: '0.2em', background: '#e5e7eb' } );

const glyph = ( name, size ) => (
	<svg viewBox="0 0 24 24" style={ { width: size, height: size, fill: 'currentColor' } }>
		<path d={ CHANNEL_ICONS[ name ] } />
	</svg>
);

export default function ChatButtonsPreview() {
	const open = useLoopIndex( 2, 1600 ) === 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, position: 'relative', alignItems: 'stretch', justifyContent: 'flex-start', gap: '0.35em', padding: '0.8em' } }>
				<span style={ line( '60%' ) } />
				<span style={ line( '85%' ) } />
				<span style={ line( '75%' ) } />
				<motion.div
					animate={ { opacity: open ? 1 : 0, y: open ? 0 : 6 } }
					transition={ { duration: 0.3, ease: EASE } }
					style={ { position: 'absolute', right: '0.6em', bottom: '2.9em', display: 'flex', flexDirection: 'column', gap: '0.2em', padding: '0.4em', borderRadius: '0.6em', background: '#fff', boxShadow: '0 4px 14px rgba(17,24,39,.18)' } }
				>
					{ SHOWN.map( ( [ key, name ] ) => (
						<span key={ key } style={ { display: 'flex', alignItems: 'center', gap: '0.35em', color: '#111827', fontSize: '0.45em', fontWeight: 700 } }>
							<span style={ { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '2.2em', height: '2.2em', borderRadius: '50%', background: CHANNEL_COLORS[ key ][ 0 ], color: CHANNEL_COLORS[ key ][ 1 ] } }>
								{ glyph( key, '1.2em' ) }
							</span>
							{ name }
						</span>
					) ) }
				</motion.div>
				<motion.span
					animate={ { scale: open ? 1.08 : 1 } }
					transition={ { duration: 0.3, ease: EASE } }
					style={ { position: 'absolute', right: '0.6em', bottom: '0.6em', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '1.9em', height: '1.9em', borderRadius: '50%', background: '#111827', color: '#fff', boxShadow: '0 3px 10px rgba(17,24,39,.2)' } }
				>
					{ glyph( open ? 'close' : 'chat', '55%' ) }
				</motion.span>
			</div>
		</div>
	);
}
