/**
 * Frontend module for the Login / Register Form block (Interactivity API).
 *
 * - Tabs: with the "tabs" layout and registration open, WooCommerce's two
 *   columns become tab panels under a Login / Register tab list (the WAI-ARIA
 *   tabs pattern: arrow keys, Home and End move between the tabs). Register
 *   opens first after a registration was sent, so its errors show.
 * - Show / hide password: a button after each password field switches it
 *   between hidden and shown, with aria-pressed, unless WooCommerce's own
 *   script already added its button there.
 *
 * Without this script the forms show one above the other and the password
 * fields work as usual.
 */

import { getElement, store } from '@wordpress/interactivity';

const P = 'uplifters-site-builder-blocks-login-register-form__';

const EYE = [
	'M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z',
	'M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0',
];

const EYE_SLASH = [
	'M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z',
	'M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829',
	'M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z',
];

const SVG_NS = 'http://www.w3.org/2000/svg';

function icon(paths, className) {
	const svg = document.createElementNS(SVG_NS, 'svg');
	svg.setAttribute('viewBox', '0 0 16 16');
	svg.setAttribute('aria-hidden', 'true');
	svg.setAttribute('focusable', 'false');
	svg.setAttribute('class', className);

	paths.forEach((d) => {
		const path = document.createElementNS(SVG_NS, 'path');
		path.setAttribute('d', d);
		svg.appendChild(path);
	});

	return svg;
}

function addPasswordToggles(root) {
	const label = root.dataset.showPassword || 'Show password';

	root.querySelectorAll('input[type="password"]').forEach((input) => {
		const parent = input.parentElement;

		if (!parent || parent.querySelector('.show-password-input') || parent.classList.contains(`${P}password`)) {
			return;
		}

		const wrap = document.createElement('span');
		wrap.className = `${P}password`;
		parent.insertBefore(wrap, input);
		wrap.appendChild(input);

		const button = document.createElement('button');
		button.type = 'button';
		button.className = `${P}reveal`;
		button.setAttribute('aria-label', label);
		button.setAttribute('aria-pressed', 'false');

		if (input.id) {
			button.setAttribute('aria-controls', input.id);
		}

		button.appendChild(icon(EYE, 'is-show'));
		button.appendChild(icon(EYE_SLASH, 'is-hide'));

		button.addEventListener('click', () => {
			const shown = input.type === 'password';
			input.type = shown ? 'text' : 'password';
			button.setAttribute('aria-pressed', shown ? 'true' : 'false');
		});

		wrap.appendChild(button);
	});

	// A form sent with the password shown still sends it as a password field.
	root.querySelectorAll('form').forEach((form) =>
		form.addEventListener('submit', () => {
			form.querySelectorAll(`.${P}reveal[aria-pressed="true"]`).forEach((button) => button.click());
		})
	);
}

function addTabs(root) {
	const columns = root.querySelector('.u-columns');
	const panels = columns ? [columns.querySelector('.u-column1'), columns.querySelector('.u-column2')] : [];

	if (!columns || panels.some((panel) => !panel)) {
		return;
	}

	const base = root.id || `${P}${Math.random().toString(36).slice(2)}`;
	const list = document.createElement('div');
	list.className = `${P}tabs`;
	list.setAttribute('role', 'tablist');
	list.setAttribute('aria-label', root.dataset.tabsLabel || '');

	const tabs = panels.map((panel, index) => {
		const name = index === 0 ? 'login' : 'register';
		const heading = panel.querySelector('h2');
		const tab = document.createElement('button');

		tab.type = 'button';
		tab.className = `${P}tab`;
		tab.id = `${base}-tab-${name}`;
		tab.dataset.tab = name;
		tab.setAttribute('role', 'tab');
		tab.textContent = heading ? heading.textContent.trim() : name;

		panel.id = panel.id || `${base}-panel-${name}`;
		tab.setAttribute('aria-controls', panel.id);
		panel.setAttribute('role', 'tabpanel');
		panel.setAttribute('aria-labelledby', tab.id);
		panel.tabIndex = 0;

		list.appendChild(tab);

		return tab;
	});

	function select(index, focus) {
		tabs.forEach((tab, position) => {
			const selected = position === index;
			tab.setAttribute('aria-selected', selected ? 'true' : 'false');
			tab.tabIndex = selected ? 0 : -1;
			panels[position].hidden = !selected;
		});

		if (focus) {
			tabs[index].focus();
		}
	}

	tabs.forEach((tab, index) => {
		tab.addEventListener('click', () => select(index, false));
		tab.addEventListener('keydown', (event) => {
			const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };

			if (!(event.key in moves)) {
				return;
			}

			event.preventDefault();
			select((moves[event.key] + tabs.length) % tabs.length, true);
		});
	});

	columns.parentNode.insertBefore(list, columns);
	select(root.dataset.tab === 'register' ? 1 : 0, false);
}

function createInstance(root) {
	if (root.dataset.passwordToggle === 'true') {
		addPasswordToggles(root);
	}

	if (root.dataset.layout === 'tabs') {
		addTabs(root);
	}

	root.classList.add('is-ready');
}

store('uplifters-site-builder-blocks/login-register-form', {
	callbacks: {
		start() {
			createInstance(getElement().ref);
		},
	},
});
