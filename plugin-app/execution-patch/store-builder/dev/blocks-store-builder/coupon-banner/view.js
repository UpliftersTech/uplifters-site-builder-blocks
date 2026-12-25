/**
 * Frontend module for the Coupon Banner block (Interactivity API).
 *
 * Shows the copy button and copies the exact code with it, through the
 * Clipboard API, or by selecting the code and copying the selection where
 * that API is not allowed (pages not served over HTTPS). "Copied!" is
 * announced to screen readers and shows on the button for a moment.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-coupon-banner__';

// The older way, for pages where navigator.clipboard is not available.
function copyBySelection(element) {
	const selection = element.ownerDocument.defaultView.getSelection();
	const range = element.ownerDocument.createRange();

	range.selectNodeContents(element);
	selection.removeAllRanges();
	selection.addRange(range);

	let copied = false;

	try {
		copied = document.execCommand('copy');
	} catch {
		copied = false;
	}

	if (copied) {
		selection.removeAllRanges();
	}

	return copied;
}

function createInstance(root) {
	const button = root.querySelector(`.${P}copy`);
	const code = root.querySelector(`.${P}code`);
	if (!button || !code) {
		return;
	}

	const status = root.querySelector(`.${P}status`);

	const text = button.textContent;
	let timer = 0;

	function report(message) {
		window.clearTimeout(timer);

		if (status) {
			status.textContent = '';
			window.requestAnimationFrame(() => {
				status.textContent = message;
			});
		}

		button.textContent = message;
		timer = window.setTimeout(() => {
			button.textContent = text;
		}, 2000);
	}

	button.addEventListener('click', async () => {
		const value = button.dataset.code || code.textContent.trim();
		let copied = false;

		try {
			if (navigator.clipboard && window.isSecureContext) {
				await navigator.clipboard.writeText(value);
				copied = true;
			}
		} catch {
			copied = false;
		}

		if (!copied) {
			copied = copyBySelection(code);
		}

		report(copied ? button.dataset.copied : button.dataset.failed);
	});

	button.hidden = false;
}

store('uplifters-site-builder-blocks/coupon-banner', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
