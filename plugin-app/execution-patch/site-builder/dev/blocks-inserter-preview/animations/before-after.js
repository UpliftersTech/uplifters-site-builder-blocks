import { motion, frame, stage } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';
import Scene from '../../blocks-site-builder/before-after/scene';

const FILL = { position: 'absolute', inset: 0, width: '100%', height: '100%' };
const LABEL = { position: 'absolute', top: '0.5em', padding: '0.2em 0.55em', borderRadius: '1em', background: 'rgba(17,24,39,0.72)', color: '#fff', fontSize: '0.5em', fontWeight: 700 };

/*
 * The handle sweeps across: the grey scene before, in color after.
 */
export default function BeforeAfterPreview() {
	const sweep = { duration: 2.4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' };

	return (
		<div style={ frame }>
			<div style={ stage }>
				<div style={ { position: 'relative', width: '82%', aspectRatio: '4 / 3', borderRadius: '0.6em', overflow: 'hidden' } }>
					<Scene after />
					<motion.div style={ { ...FILL } } animate={ { clipPath: [ 'inset(0 75% 0 0)', 'inset(0 25% 0 0)' ] } } transition={ sweep }>
						<Scene />
					</motion.div>
					<span style={ { ...LABEL, left: '0.5em' } }>Before</span>
					<span style={ { ...LABEL, right: '0.5em' } }>After</span>
					<motion.div style={ { position: 'absolute', top: 0, bottom: 0, width: '0.15em', marginLeft: '-0.075em', background: '#fff' } } animate={ { left: [ '25%', '75%' ] } } transition={ sweep }>
						<span style={ { position: 'absolute', top: '50%', left: '50%', width: '1.6em', height: '1.6em', borderRadius: '50%', background: '#fff', transform: 'translate(-50%, -50%)', boxShadow: '0 2px 8px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7em', color: '#111827' } }>‹ ›</span>
					</motion.div>
				</div>
			</div>
		</div>
	);
}
