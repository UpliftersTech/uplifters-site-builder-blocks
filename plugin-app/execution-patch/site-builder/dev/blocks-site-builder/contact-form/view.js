/**
 * Frontend module for the Contact Form block (Interactivity API).
 *
 * Sends the form to uplifters-site-builder-blocks/v1/form-message instead
 * of leaving the page, and says the answer in the form's live region. The
 * browser checks the fields first (required ones, a valid email), as it
 * does without this script. After a message is sent the fields are cleared.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-contact-form__';
const FIELDS = ['name', 'email', 'phone', 'message'];

function createInstance(root) {
	const form = root.querySelector(`.${P}form`);
	const button = root.querySelector(`.${P}button`);
	const answer = root.querySelector(`.${P}message`);

	if (!form || !button || !answer || !root.dataset.endpoint || !window.fetch) {
		return;
	}

	let messages = {};

	try {
		messages = JSON.parse(root.dataset.messages || '{}');
	} catch {
		messages = {};
	}

	let sending = false;

	function say(text, ok) {
		answer.classList.toggle('is-success', ok);
		answer.classList.toggle('is-error', !ok);
		answer.textContent = text;
	}

	form.addEventListener('submit', async (event) => {
		event.preventDefault();

		if (sending || !form.reportValidity()) {
			return;
		}

		const field = (name) => form.elements.namedItem(name);
		const value = (name) => (field(name) ? String(field(name).value || '') : '');

		sending = true;
		button.disabled = true;
		form.setAttribute('aria-busy', 'true');
		answer.textContent = '';

		try {
			const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };

			if (root.dataset.nonce) {
				headers['X-WP-Nonce'] = root.dataset.nonce;
			}

			const response = await fetch(root.dataset.endpoint, {
				method: 'POST',
				credentials: 'same-origin',
				headers,
				body: JSON.stringify({
					token: value('token'),
					name: value('name'),
					email: value('email'),
					phone: value('phone'),
					message: value('message'),
					consent: Boolean(field('consent')?.checked),
					website: value('website'),
					source: window.location.href,
				}),
			});
			const data = await response.json().catch(() => null);

			if (data && 'string' === typeof data.message) {
				say(data.message, Boolean(data.ok));
			} else {
				say(messages.error || '', false);
			}

			if (data?.ok) {
				FIELDS.forEach((name) => {
					if (field(name)) {
						field(name).value = '';
					}
				});

				if (field('consent')) {
					field('consent').checked = false;
				}
			}
		} catch {
			say(messages.error || '', false);
		} finally {
			sending = false;
			button.disabled = false;
			form.removeAttribute('aria-busy');
		}
	});
}

store('uplifters-site-builder-blocks/contact-form', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
