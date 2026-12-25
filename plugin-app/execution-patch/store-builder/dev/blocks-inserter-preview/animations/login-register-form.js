import { motion, frame, stage, EASE, useLoopIndex } from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-shared';

/*
 * Login and Register side by side; the password is shown, then hidden again.
 */
const field = { height: '1.3em', border: '1px solid #d1d5db', borderRadius: '0.3em', background: '#fff', display: 'flex', alignItems: 'center', padding: '0 0.4em', fontSize: '0.4em' };

const card = ( title, children ) => (
	<div style={ { flex: '1 1 0', display: 'flex', flexDirection: 'column', gap: '0.3em', padding: '0.5em', border: '1px solid #e5e7eb', borderRadius: '0.5em', background: '#fff', boxShadow: '0 4px 14px rgba(17,24,39,.08)' } }>
		<span style={ { fontSize: '0.55em', fontWeight: 800 } }>{ title }</span>
		{ children }
	</div>
);

export default function LoginRegisterFormPreview() {
	const shown = useLoopIndex( 2, 1500 ) === 1;

	return (
		<div style={ frame }>
			<div style={ { ...stage, flexDirection: 'row', alignItems: 'stretch', gap: '0.5em' } }>
				{ card(
					'Login',
					<>
						<span style={ field }>alex@example.com</span>
						<span style={ { ...field, justifyContent: 'space-between' } }>
							<motion.span key={ String( shown ) } initial={ { opacity: 0 } } animate={ { opacity: 1 } } transition={ { duration: 0.25, ease: EASE } }>
								{ shown ? 'sunflower24' : '•••••••••' }
							</motion.span>
							<span aria-hidden="true">{ shown ? '◉' : '◎' }</span>
						</span>
						<span style={ { alignSelf: 'flex-start', padding: '0.3em 0.8em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.4em', fontWeight: 700 } }>Log in</span>
					</>
				) }
				{ card(
					'Register',
					<>
						<span style={ field } />
						<span style={ { fontSize: '0.36em', color: '#6b7280' } }>A link to set a password will be emailed.</span>
						<span style={ { alignSelf: 'flex-start', padding: '0.3em 0.8em', borderRadius: '0.3em', background: '#111827', color: '#fff', fontSize: '0.4em', fontWeight: 700 } }>Register</span>
					</>
				) }
			</div>
		</div>
	);
}
