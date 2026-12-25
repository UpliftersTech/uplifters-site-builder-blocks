import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * The bar fills as the cart grows, until free shipping is unlocked.
 */
const STEPS = [
	{ percent: 30, text: 'Spend $35.00 more to get free shipping!' },
	{ percent: 64, text: 'Spend $18.00 more to get free shipping!' },
	{ percent: 100, text: 'You\'ve unlocked free shipping!' },
];

export default function FreeShippingBarPreview() {
	const step = STEPS[ useLoopIndex( STEPS.length, 1400 ) ];
	const done = step.percent >= 100;

	return (
		<div style={ frame }>
			<div style={ { ...stage, gap: '0.5em' } }>
				<div style={ { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4em' } }>
					<span style={ { fontSize: '0.9em' } } aria-hidden="true">🚚</span>
					<motion.span
						key={ step.text }
						initial={ { opacity: 0 } }
						animate={ { opacity: 1, color: done ? '#15803d' : '#111827' } }
						transition={ { duration: 0.3, ease: EASE } }
						style={ { fontSize: '0.6em', fontWeight: 700 } }
					>
						{ step.text }
					</motion.span>
				</div>
				<div style={ { height: '0.45em', borderRadius: '999px', background: '#e5e7eb', overflow: 'hidden' } }>
					<motion.div
						animate={ { width: `${ step.percent }%`, background: done ? '#15803d' : '#16a34a' } }
						transition={ { duration: 0.6, ease: EASE } }
						style={ { height: '100%', borderRadius: '999px' } }
					/>
				</div>
			</div>
		</div>
	);
}
