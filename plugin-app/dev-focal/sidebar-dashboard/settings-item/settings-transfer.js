import apiFetch from '@wordpress/api-fetch';
import { useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { confirmed, Dashicon, SectionHeading } from '../dashboard-header';

/*
 * Settings: the settings that apply to the whole plugin. PHP
 * describes its sections (PluginControls: Brand colors, Your data) and
 * dashboard-controller.js draws them in a page of their own (dashboard-form.js), with
 * Import and export, below, as a part that holds no inputs. A product's own
 * settings stay on its Apps tab. Styled by settings-transfer.css.
 */

const ROUTE = '/uplifters-site-builder-blocks/v1/plugin-settings';

/**
 * Import and export: every plugin setting in one file, to move a site's
 * setup or keep a copy.
 */
export function ControlsTransfer() {
	const inputRef = useRef(null);
	const [busy, setBusy] = useState('');
	const [message, setMessage] = useState(null);

	const download = async () => {
		setBusy('export');
		setMessage(null);

		try {
			const data = await apiFetch({ path: ROUTE });
			const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
			const link = document.createElement('a');
			// The merchant's own date; toISOString() would give UTC's, a day off in many time zones.
			const now = new Date();
			const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

			link.href = URL.createObjectURL(blob);
			link.download = `uplifters-settings-${date}.json`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(link.href), 1000);

			setMessage({
				tone: 'ok',
				text: sprintf(
					/* translators: %d: number of settings groups in the file. */
					__('Downloaded: %d groups of settings.', 'uplifters-site-builder-blocks'),
					Object.keys(data.settings || {}).length
				),
			});
		} catch (error) {
			setMessage({ tone: 'error', text: error?.message || __('The settings could not be exported.', 'uplifters-site-builder-blocks') });
		}

		setBusy('');
	};

	const upload = async (event) => {
		const file = event.target.files?.[0];
		event.target.value = '';

		if (!file) {
			return;
		}

		if (!confirmed(__('Import these settings? The settings in the file replace this site\'s. Pages, products and posts are not touched.', 'uplifters-site-builder-blocks'))) {
			return;
		}

		setBusy('import');
		setMessage(null);

		try {
			const text = await file.text();
			const result = await apiFetch({ path: ROUTE, method: 'POST', data: { file: text } });

			setMessage({
				tone: 'ok',
				text: result.imported?.length
					? sprintf(
						/* translators: %s: names of the settings imported. */
						__('Imported: %s. Reload the page to see them.', 'uplifters-site-builder-blocks'),
						result.imported.join(', ')
					)
					: __('The file had no settings this site can use.', 'uplifters-site-builder-blocks'),
				reload: Boolean(result.imported?.length),
			});
		} catch (error) {
			setMessage({ tone: 'error', text: error?.message || __('The settings could not be imported.', 'uplifters-site-builder-blocks') });
		}

		setBusy('');
	};

	return (
		<div className="uplifters-site-builder-blocks-settings-section uplifters-site-builder-blocks-controls-transfer">
			<SectionHeading
				title={ __(
					'Import and export',
					'uplifters-site-builder-blocks'
				) }
			>
				{ __(
					"Every Uplifters setting in one file: contact channels, brand colors, app switches, Login Customizer, Coming Soon & Maintenance and the store's settings. Move a finished setup to another site, or keep a copy before big changes. Subscribers and other personal data never go in the file.",
					'uplifters-site-builder-blocks'
				) }
			</SectionHeading>

			<div className="uplifters-site-builder-blocks-controls-transfer-cards">
				<div className="uplifters-site-builder-blocks-controls-transfer-card">
					<span className="uplifters-site-builder-blocks-controls-transfer-icon" aria-hidden="true"><Dashicon icon="download" /></span>
					<strong>{__('Export', 'uplifters-site-builder-blocks')}</strong>
					<p>{__('Download this site\'s settings as a .json file.', 'uplifters-site-builder-blocks')}</p>
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={download} disabled={'' !== busy}>
						{'export' === busy ? __('Preparing…', 'uplifters-site-builder-blocks') : __('Download settings', 'uplifters-site-builder-blocks')}
					</button>
				</div>
				<div className="uplifters-site-builder-blocks-controls-transfer-card">
					<span className="uplifters-site-builder-blocks-controls-transfer-icon" aria-hidden="true"><Dashicon icon="upload" /></span>
					<strong>{__('Import', 'uplifters-site-builder-blocks')}</strong>
					<p>{__('Apply a settings file exported from this plugin. Each setting is checked as if you had typed it.', 'uplifters-site-builder-blocks')}</p>
					<input ref={inputRef} type="file" accept=".json,application/json" className="screen-reader-text" tabIndex={-1} onChange={upload} aria-hidden="true" />
					<button type="button" className="uplifters-site-builder-blocks-btn uplifters-site-builder-blocks-btn-secondary" onClick={() => inputRef.current?.click()} disabled={'' !== busy}>
						{'import' === busy ? __('Importing…', 'uplifters-site-builder-blocks') : __('Choose a file', 'uplifters-site-builder-blocks')}
					</button>
				</div>
			</div>

			{message ? (
				<p className={`uplifters-site-builder-blocks-controls-transfer-message is-${message.tone}`} role={'error' === message.tone ? 'alert' : 'status'}>
					{message.text}
					{message.reload ? (
						<>
							{' '}
							<button type="button" className="uplifters-site-builder-blocks-controls-transfer-reload" onClick={() => window.location.reload()}>{__('Reload', 'uplifters-site-builder-blocks')}</button>
						</>
					) : null}
				</p>
			) : null}
		</div>
	);
}
