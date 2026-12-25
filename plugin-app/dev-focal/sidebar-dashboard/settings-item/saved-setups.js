import apiFetch from '@wordpress/api-fetch';
import { useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

import { cn, confirmed, Dashicon, SectionHeading } from '../dashboard-header';

/*
 * Settings → Import & export → Saved setups: a site's whole setup saved
 * under a name, to start another site from or to keep as a restore point,
 * downloaded or uploaded as a file (SavedSetups, saved-setups.php). Saved
 * setups save at once, outside the settings form. Styled by
 * saved-setups.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/saved-setups';

/**
 * Save this site's setup, use one, download, upload.
 *
 * @param {Object} props
 * @param {Array}  props.setups Saved setups from PHP.
 */
export function SavedSetups( { setups: initial } ) {
	const [ setups, setSetups ] = useState( initial );
	const [ name, setName ] = useState( '' );
	const [ busy, setBusy ] = useState( '' );
	const [ notice, setNotice ] = useState( null );
	const fileRef = useRef( null );

	const run = async (key, request, message) => {
		setBusy(key);
		setNotice(null);

		try {
			const result = await request();

			if ( result?.setups ) {
				setSetups( result.setups );
			}
			setNotice( {
				tone: 'ok',
				text:
					'function' === typeof message ? message( result ) : message,
			} );
		} catch ( error ) {
			setNotice( {
				tone: 'error',
				text:
					error?.message ||
					__(
						'Something went wrong. Please try again.',
						'uplifters-site-builder-blocks'
					),
			} );
		}

		setBusy('');
	};

	const save = () =>
		run(
			'save',
			() => apiFetch( { path: ROUTE, method: 'POST', data: { name } } ),
			__(
				'Setup saved. Download it to use it on another site.',
				'uplifters-site-builder-blocks'
			)
		).then( () => setName( '' ) );

	const apply = ( setup ) => {
		if (
			! confirmed(
				sprintf(
					/* translators: %s: name of the saved setup. */
					__(
						'Use "%s" on this site? Its settings replace this site\'s. You can take it back in Settings → History.',
						'uplifters-site-builder-blocks'
					),
					setup.name
				)
			)
		) {
			return;
		}

		run(
			`apply-${ setup.id }`,
			() =>
				apiFetch( {
					path: `${ ROUTE }/${ setup.id }/apply`,
					method: 'POST',
				} ),
			( result ) =>
				sprintf(
					/* translators: %d: number of settings groups. */
					_n(
						'Used: %d group of settings. Reloading…',
						'Used: %d groups of settings. Reloading…',
						result.imported.length,
						'uplifters-site-builder-blocks'
					),
					result.imported.length
				)
		).then( () =>
			window.setTimeout( () => window.location.reload(), 900 )
		);
	};

	const remove = ( setup ) => {
		if (
			! confirmed(
				sprintf(
					/* translators: %s: name of the saved setup. */
					__(
						'Delete the saved setup "%s"? This site\'s settings stay as they are.',
						'uplifters-site-builder-blocks'
					),
					setup.name
				)
			)
		) {
			return;
		}

		run(
			`delete-${ setup.id }`,
			() =>
				apiFetch( {
					path: `${ ROUTE }/${ setup.id }`,
					method: 'DELETE',
				} ),
			__( 'Saved setup deleted.', 'uplifters-site-builder-blocks' )
		);
	};

	const download = ( setup ) =>
		run(
			`download-${ setup.id }`,
			async () => {
				const file = await apiFetch( {
					path: `${ ROUTE }/${ setup.id }`,
				} );
				const blob = new window.Blob(
					[ JSON.stringify( file, null, 2 ) ],
					{ type: 'application/json' }
				);
				const link = document.createElement( 'a' );

				link.href = URL.createObjectURL( blob );
				link.download = `${
					String( setup.name )
						.toLowerCase()
						.replace( /[^a-z0-9]+/g, '-' )
						.replace( /(^-|-$)/g, '' ) || 'setup'
				}.uplifters-setup.json`;
				document.body.appendChild( link );
				link.click();
				link.remove();
				URL.revokeObjectURL( link.href );

				return null;
			},
			__( 'Setup downloaded.', 'uplifters-site-builder-blocks' )
		);

	const upload = (event) => {
		const file = event.target.files?.[0];

		event.target.value = '';

		if (!file) { return; }

		file.text().then( ( text ) =>
			run(
				'upload',
				() =>
					apiFetch( {
						path: `${ ROUTE }/upload`,
						method: 'POST',
						data: {
							file: text,
							name: file.name.replace(
								/\.uplifters-setup\.json$|\.json$/i,
								''
							),
						},
					} ),
				__(
					"Setup added. Use it when you're ready.",
					'uplifters-site-builder-blocks'
				)
			)
		);
	};

	return (
		<div className="uplifters-site-builder-blocks-settings-section uplifters-site-builder-blocks-setups">
			<SectionHeading
				title={ __( 'Saved setups', 'uplifters-site-builder-blocks' ) }
			>
				{ __(
					"Save how this site is set up (brand colors and font, every app's settings and switches, templates) under a name. Use it again here, or download it and start another site from it. Pages and posts are never in a saved setup.",
					'uplifters-site-builder-blocks'
				) }
			</SectionHeading>

			<div className="uplifters-site-builder-blocks-setups-new">
				<label
					htmlFor="uplifters-site-builder-blocks-setup-name"
					className="screen-reader-text"
				>
					{ __(
						'Name of the setup',
						'uplifters-site-builder-blocks'
					) }
				</label>
				<input
					id="uplifters-site-builder-blocks-setup-name"
					type="text"
					className="uplifters-site-builder-blocks-text-control"
					placeholder={ __(
						'Name it, e.g. "Restaurant starter"',
						'uplifters-site-builder-blocks'
					) }
					value={ name }
					maxLength={ 60 }
					onChange={ ( event ) => setName( event.target.value ) }
					onKeyDown={ ( event ) => {
						// The setup saves on its own, never the settings form.
						if ( 'Enter' === event.key ) {
							event.preventDefault();
							save();
						}
					}}
				/>
				<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary" onClick={save} disabled={'' !== busy}>
					<Dashicon icon="portfolio" />
					{ 'save' === busy
						? __( 'Saving…', 'uplifters-site-builder-blocks' )
						: __(
								'Save this setup',
								'uplifters-site-builder-blocks'
							) }
				</button>
				<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => fileRef.current?.click()} disabled={'' !== busy}>
					<Dashicon icon="upload" />
					{ __( 'Upload a setup', 'uplifters-site-builder-blocks' ) }
				</button>
				<input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={upload} />
			</div>

			{notice ? <p className={cn('uplifters-site-builder-blocks-inline-notice', `is-${notice.tone}`)} role="status">{notice.text}</p> : null}

			{ setups.length ? (
				<ul className="uplifters-site-builder-blocks-setups-list">
					{ setups.map( ( setup ) => (
						<li key={ setup.id }>
							<span
								className="uplifters-site-builder-blocks-setups-icon"
								aria-hidden="true"
							>
								<Dashicon icon="portfolio" />
							</span>
							<div className="uplifters-site-builder-blocks-setups-text">
								<strong>{ setup.name }</strong>
								<span>
									{sprintf(
										/* translators: 1: date, 2: number of settings groups. */
										_n(
											'Saved %1$s · %2$d group of settings',
											'Saved %1$s · %2$d groups of settings',
											setup.holds.length,
											'uplifters-site-builder-blocks'
										),
										setup.created,
										setup.holds.length
									) }
									{ setup.applied
										? ` · ${ __( 'used here', 'uplifters-site-builder-blocks' ) }`
										: '' }
								</span>
								{ setup.holds.length ? (
									<small>{ setup.holds.join( ', ' ) }</small>
								) : null }
							</div>
							<div className="uplifters-site-builder-blocks-setups-actions">
								<button
									type="button"
									className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-primary"
									onClick={ () => apply( setup ) }
									disabled={ '' !== busy }
								>
									{ __(
										'Use',
										'uplifters-site-builder-blocks'
									) }
								</button>
								<button
									type="button"
									className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary"
									onClick={ () => download( setup ) }
									disabled={ '' !== busy }
									aria-label={ sprintf(
										/* translators: %s: name of the saved setup. */
										__(
											'Download %s',
											'uplifters-site-builder-blocks'
										),
										setup.name
									) }
								>
									<Dashicon icon="download" />
								</button>
								<button
									type="button"
									className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-remove"
									onClick={ () => remove( setup ) }
									disabled={ '' !== busy }
									aria-label={ sprintf(
										/* translators: %s: name of the saved setup. */
										__(
											'Delete %s',
											'uplifters-site-builder-blocks'
										),
										setup.name
									) }
								>
									<Dashicon icon="trash" />
								</button>
							</div>
						</li>
					))}
				</ul>
			) : (
				<div className="uplifters-site-builder-blocks-empty is-compact">
					<Dashicon icon="portfolio" />
					<h3>
						{ __(
							'No saved setups yet',
							'uplifters-site-builder-blocks'
						) }
					</h3>
					<p>
						{ __(
							'Set this site up the way you like it, then save it here.',
							'uplifters-site-builder-blocks'
						) }
					</p>
				</div>
			)}
		</div>
	);
}
