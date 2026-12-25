import InserterPreview from '../../../../../dev-focal/editor-panel/inserter-panel/blocks-inserter-preview/inserter-preview-register';
import { __, sprintf } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import {
	BlockControls,
	InspectorControls,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	RangeControl,
	SelectControl,
	TextareaControl,
	TextControl,
	ToggleControl,
	ToolbarDropdownMenu,
} from '@wordpress/components';
import { ColorPalette } from '../../../../../dev-focal/editor-panel/inspector-panel/brand-colors/color-palette';
import {
	blockTable,
	tableColumnAfter,
	tableColumnBefore,
	tableColumnDelete,
	tableRowAfter,
	tableRowBefore,
	tableRowDelete,
} from '@wordpress/icons';

import { FontFamilyControl, getFontFamilyCss } from '../../../../../dev-focal/editor-panel/inspector-panel/fonts-family/font-family-control';
import { useGlobalResponsiveDevice } from '../../../../../dev-focal/editor-panel/editor-canvas/responsive-device/responsive-device-register';

const MAX_COLUMNS = 20;
const MAX_ROWS = 500;
const ALIGNS = ['left', 'center', 'right'];

const WEIGHT_OPTIONS = [
	{ label: __('Regular', 'uplifters-site-builder-blocks'), value: '400' },
	{ label: __('Medium', 'uplifters-site-builder-blocks'), value: '500' },
	{ label: __('Semi Bold', 'uplifters-site-builder-blocks'), value: '600' },
	{ label: __('Bold', 'uplifters-site-builder-blocks'), value: '700' },
	{ label: __('Extra Bold', 'uplifters-site-builder-blocks'), value: '800' },
];

function clampNumber(value, min, max, fallback) {
	const number = Number(value);

	if (!Number.isFinite(number)) {
		return fallback;
	}

	return Math.max(min, Math.min(max, number));
}

function getResponsiveValue(attributes, key, device, fallback = '') {
	const value = attributes[key];

	if (value && typeof value === 'object' && !Array.isArray(value)) {
		return value[device] ?? value.desktop ?? value.tablet ?? value.mobile ?? fallback;
	}

	if (value !== undefined && value !== null && value !== '') {
		return value;
	}

	return fallback;
}

function setResponsiveValue(attributes, setAttributes, key, device, value) {
	const current = attributes[key];
	const currentObject =
		current && typeof current === 'object' && !Array.isArray(current)
			? current
			: { desktop: current, tablet: current, mobile: current };

	setAttributes({
		[key]: {
			...currentObject,
			[device]: value,
		},
	});
}

function DeviceBadge({ device }) {
	let label = __('Desktop variant', 'uplifters-site-builder-blocks');

	if (device === 'tablet') {
		label = __('Tablet variant', 'uplifters-site-builder-blocks');
	} else if (device === 'mobile') {
		label = __('Mobile variant', 'uplifters-site-builder-blocks');
	}

	return (
		<div
			style={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: '6px',
				marginBottom: '12px',
				padding: '5px 10px',
				borderRadius: '999px',
				background: '#f0f0f1',
				color: '#1e1e1e',
				fontSize: '12px',
				fontWeight: 600,
			}}
		>
			{label}
		</div>
	);
}

function ColorField({ label, value, onChange }) {
	return (
		<div style={{ marginBottom: '16px' }}>
			<div
				style={{
					marginBottom: '8px',
					fontSize: '11px',
					fontWeight: 500,
					lineHeight: 1.4,
					textTransform: 'uppercase',
				}}
			>
				{label}
			</div>
			<ColorPalette value={value} onChange={onChange} enableAlpha />
		</div>
	);
}

/**
 * Plain text of a cell's HTML, for labels. DOMParser builds an inert
 * document, so nothing in the markup loads or runs.
 *
 * @param {string} html Cell HTML.
 * @return {string} Text.
 */
function cellText(html) {
	if (!html) {
		return '';
	}

	const doc = new window.DOMParser().parseFromString(String(html), 'text/html');

	return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

function escapeHtml(text) {
	return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * A row padded or cut to the column count.
 *
 * @param {Array}  row     Stored row.
 * @param {number} columns Column count.
 * @return {string[]} Cells.
 */
function fitRow(row, columns) {
	const cells = Array.isArray(row) ? row : [];

	return Array.from({ length: columns }, (ignored, index) =>
		typeof cells[index] === 'string' ? cells[index] : ''
	);
}

/**
 * The table as the block stores it, with every row the same length.
 *
 * @param {Object} attributes Block attributes.
 * @return {Object} { columns, head, body, foot, aligns }.
 */
function readTable(attributes) {
	const head = Array.isArray(attributes.head) ? attributes.head : [];
	const body = Array.isArray(attributes.body) ? attributes.body.slice(0, MAX_ROWS) : [];
	const foot = Array.isArray(attributes.foot) ? attributes.foot : [];

	const columns = clampNumber(
		Math.max(head.length, ...body.map((row) => (Array.isArray(row) ? row.length : 0)), 1),
		1,
		MAX_COLUMNS,
		1
	);

	const rows = body.length ? body : [[]];
	const aligns = fitRow(attributes.columnAlign, columns).map((align) => (ALIGNS.includes(align) ? align : 'left'));

	return {
		columns,
		head: fitRow(head, columns),
		body: rows.map((row) => fitRow(row, columns)),
		foot: fitRow(foot, columns),
		aligns,
	};
}

/**
 * Rows from text copied out of a spreadsheet (tab separated) or a CSV
 * file (comma separated, quotes allowed).
 *
 * @param {string} text Pasted text.
 * @return {string[][]} Rows of plain-text cells.
 */
function parseDelimited(text) {
	const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').filter((line) => line.trim() !== '');
	const delimiter = lines.some((line) => line.includes('\t')) ? '\t' : ',';

	return lines.map((line) => {
		const cells = [];
		let cell = '';
		let quoted = false;

		for (let index = 0; index < line.length; index++) {
			const char = line[index];

			if (quoted) {
				if (char === '"' && line[index + 1] === '"') {
					cell += '"';
					index++;
				} else if (char === '"') {
					quoted = false;
				} else {
					cell += char;
				}
			} else if (char === '"' && cell === '') {
				quoted = true;
			} else if (char === delimiter) {
				cells.push(cell.trim());
				cell = '';
			} else {
				cell += char;
			}
		}

		cells.push(cell.trim());

		return cells;
	});
}

function Editor({ attributes, setAttributes, isSelected }) {
	const device = useGlobalResponsiveDevice();
	const [openSettingsPanel, setOpenSettingsPanel] = useState(null);
	const [openStylesPanel, setOpenStylesPanel] = useState(null);
	const [selectedCell, setSelectedCell] = useState(null);
	const [pasted, setPasted] = useState('');

	const toggleSettingsPanel = (panel) => {
		setOpenSettingsPanel((current) => (current === panel ? null : panel));
	};

	const toggleStylesPanel = (panel) => {
		setOpenStylesPanel((current) => (current === panel ? null : panel));
	};

	const {
		caption = '',
		captionPosition = 'bottom',
		hasHeader = true,
		hasFooter = false,
		firstColumnHeader = false,
		sortable = false,
		searchable = false,
		searchPlaceholder = '',
		striped = true,
		hoverHighlight = true,
		borders = 'rows',
	} = attributes;

	const table = readTable(attributes);
	const { columns, head, body, foot, aligns } = table;

	const get = (key, fallback) => getResponsiveValue(attributes, key, device, fallback);
	const set = (key, value) => setResponsiveValue(attributes, setAttributes, key, device, value);

	const layout = get('layout', device === 'mobile' ? 'stack' : 'table') === 'stack' ? 'stack' : 'table';
	const tableMinWidth = clampNumber(get('tableMinWidth', 0), 0, 3000, 0);
	const cellPaddingVertical = clampNumber(get('cellPaddingVertical', 12), 0, 48, 12);
	const cellPaddingHorizontal = clampNumber(get('cellPaddingHorizontal', 16), 0, 60, 16);
	const borderWidth = clampNumber(get('borderWidth', 1), 0, 10, 1);
	const borderRadius = clampNumber(get('borderRadius', 8), 0, 60, 8);
	const fontFamily = get('fontFamily', 'inherit');
	const fontSize = clampNumber(get('fontSize', 15), 10, 32, 15);
	const headerFontSize = clampNumber(get('headerFontSize', 15), 10, 32, 15);
	const headerFontWeight = String(get('headerFontWeight', '600'));
	const textColor = get('textColor', '#0f172a');
	const headerBgColor = get('headerBgColor', '#0f172a');
	const headerTextColor = get('headerTextColor', '#ffffff');
	const rowBgColor = get('rowBgColor', '#ffffff');
	const stripeBgColor = get('stripeBgColor', '#f8fafc');
	const hoverBgColor = get('hoverBgColor', '#eff6ff');
	const footerBgColor = get('footerBgColor', '#f1f5f9');
	const borderColor = get('borderColor', '#e2e8f0');
	const captionColor = get('captionColor', '#64748b');

	const labels = head.map(cellText);

	const columnNumber = (index) =>
		/* translators: %d: column number. */
		sprintf(__('Column %d', 'uplifters-site-builder-blocks'), index + 1);

	const columnLabel = (index) => labels[index] || columnNumber(index);

	/*
	 * Table edits. Every change writes all four arrays, so the rows stay the
	 * same length as the header.
	 */
	const write = (next) => {
		setAttributes({
			head: next.head,
			body: next.body,
			foot: next.foot,
			columnAlign: next.aligns,
		});
	};

	const updateCell = (section, rowIndex, columnIndex, value) => {
		if (section === 'body') {
			write({
				...table,
				body: body.map((row, index) =>
					index === rowIndex ? row.map((cell, column) => (column === columnIndex ? value : cell)) : row
				),
			});

			return;
		}

		const row = (section === 'head' ? head : foot).map((cell, column) => (column === columnIndex ? value : cell));

		write({ ...table, [section]: row });
	};

	const insertRow = (at) => {
		const rows = [...body];

		rows.splice(Math.max(0, Math.min(rows.length, at)), 0, fitRow([], columns));
		write({ ...table, body: rows.slice(0, MAX_ROWS) });
	};

	const deleteRow = (at) => {
		const rows = body.filter((row, index) => index !== at);

		write({ ...table, body: rows.length ? rows : [fitRow([], columns)] });
		setSelectedCell(null);
	};

	const insertColumn = (at) => {
		if (columns >= MAX_COLUMNS) {
			return;
		}

		const add = (row, value = '') => {
			const next = [...row];

			next.splice(Math.max(0, Math.min(row.length, at)), 0, value);

			return next;
		};

		write({
			head: add(head),
			body: body.map((row) => add(row)),
			foot: add(foot),
			aligns: add(aligns, 'left'),
		});
	};

	const deleteColumn = (at) => {
		if (columns <= 1) {
			return;
		}

		const drop = (row) => row.filter((cell, index) => index !== at);

		write({
			head: drop(head),
			body: body.map(drop),
			foot: drop(foot),
			aligns: drop(aligns),
		});
		setSelectedCell(null);
	};

	const setColumnCount = (count) => {
		const next = clampNumber(count, 1, MAX_COLUMNS, columns);

		write({
			head: fitRow(head, next),
			body: body.map((row) => fitRow(row, next)),
			foot: fitRow(foot, next),
			aligns: fitRow(aligns, next).map((align) => align || 'left'),
		});
	};

	const setRowCount = (count) => {
		const next = clampNumber(count, 1, MAX_ROWS, body.length);
		const rows = body.slice(0, next);

		while (rows.length < next) {
			rows.push(fitRow([], columns));
		}

		write({ ...table, body: rows });
	};

	const fillFromPaste = () => {
		const rows = parseDelimited(pasted)
			.slice(0, MAX_ROWS + 1)
			.map((row) => row.slice(0, MAX_COLUMNS).map(escapeHtml));

		if (!rows.length) {
			return;
		}

		const nextColumns = Math.max(...rows.map((row) => row.length), 1);
		const headRow = hasHeader ? rows.shift() : head;
		const bodyRows = rows.length ? rows : [[]];

		write({
			head: fitRow(headRow, nextColumns),
			body: bodyRows.map((row) => fitRow(row, nextColumns)),
			foot: fitRow(foot, nextColumns),
			aligns: fitRow(aligns, nextColumns).map((align) => align || 'left'),
		});
		setPasted('');
		setSelectedCell(null);
	};

	const inBody = selectedCell?.section === 'body';
	const selectedRow = inBody ? selectedCell.row : -1;
	const selectedColumn = selectedCell ? selectedCell.column : -1;

	const tableControls = [
		{
			icon: tableRowBefore,
			title: __('Insert row before', 'uplifters-site-builder-blocks'),
			isDisabled: !inBody,
			onClick: () => insertRow(selectedRow),
		},
		{
			icon: tableRowAfter,
			title: __('Insert row after', 'uplifters-site-builder-blocks'),
			isDisabled: !inBody,
			onClick: () => insertRow(selectedRow + 1),
		},
		{
			icon: tableRowDelete,
			title: __('Delete row', 'uplifters-site-builder-blocks'),
			isDisabled: !inBody,
			onClick: () => deleteRow(selectedRow),
		},
		{
			icon: tableColumnBefore,
			title: __('Insert column before', 'uplifters-site-builder-blocks'),
			isDisabled: !selectedCell || columns >= MAX_COLUMNS,
			onClick: () => insertColumn(selectedColumn),
		},
		{
			icon: tableColumnAfter,
			title: __('Insert column after', 'uplifters-site-builder-blocks'),
			isDisabled: !selectedCell || columns >= MAX_COLUMNS,
			onClick: () => insertColumn(selectedColumn + 1),
		},
		{
			icon: tableColumnDelete,
			title: __('Delete column', 'uplifters-site-builder-blocks'),
			isDisabled: !selectedCell || columns <= 1,
			onClick: () => deleteColumn(selectedColumn),
		},
	];

	const blockProps = useBlockProps({
		className: [
			'uplifters-site-builder-blocks-data-table-editor',
			`uplifters-site-builder-blocks-data-table-device-${device}`,
			`is-borders-${borders}`,
			layout === 'stack' ? 'is-stacked' : '',
			striped ? 'is-striped' : '',
			hoverHighlight ? 'is-hover' : '',
			sortable && hasHeader ? 'is-sortable' : '',
			firstColumnHeader ? 'has-row-headers' : '',
			captionPosition === 'top' ? 'is-caption-top' : '',
		]
			.filter(Boolean)
			.join(' '),
		style: {
			fontFamily: getFontFamilyCss(fontFamily),
			'--uplifters-site-builder-blocks-table-text': textColor,
			'--uplifters-site-builder-blocks-table-head-bg': headerBgColor,
			'--uplifters-site-builder-blocks-table-head-text': headerTextColor,
			'--uplifters-site-builder-blocks-table-row-bg': rowBgColor,
			'--uplifters-site-builder-blocks-table-stripe-bg': stripeBgColor,
			'--uplifters-site-builder-blocks-table-hover-bg': hoverBgColor,
			'--uplifters-site-builder-blocks-table-foot-bg': footerBgColor,
			'--uplifters-site-builder-blocks-table-border': borderColor,
			'--uplifters-site-builder-blocks-table-caption': captionColor,
			'--uplifters-site-builder-blocks-table-border-width': `${borderWidth}px`,
			'--uplifters-site-builder-blocks-table-radius': `${borderRadius}px`,
			'--uplifters-site-builder-blocks-table-pad': `${cellPaddingVertical}px ${cellPaddingHorizontal}px`,
			'--uplifters-site-builder-blocks-table-font-size': `${fontSize}px`,
			'--uplifters-site-builder-blocks-table-head-size': `${headerFontSize}px`,
			'--uplifters-site-builder-blocks-table-head-weight': headerFontWeight,
			'--uplifters-site-builder-blocks-table-min-width': tableMinWidth > 0 ? `${tableMinWidth}px` : '0',
		},
	});

	const cell = (section, rowIndex, columnIndex, value) => {
		const isRowHeader = section === 'body' && firstColumnHeader && columnIndex === 0;
		const tagName = section === 'head' || isRowHeader ? 'th' : 'td';
		let placeholder = '';

		if (section === 'head') {
			placeholder = columnNumber(columnIndex);
		} else if (section === 'foot') {
			placeholder = __('Footer', 'uplifters-site-builder-blocks');
		}

		return (
			<RichText
				key={`${section}-${rowIndex}-${columnIndex}`}
				tagName={tagName}
				scope={section === 'head' ? 'col' : undefined}
				data-label={section !== 'head' && hasHeader ? labels[columnIndex] : ''}
				className={
					selectedCell?.section === section && selectedCell?.row === rowIndex && selectedCell?.column === columnIndex
						? 'is-selected-cell'
						: undefined
				}
				style={{ textAlign: layout === 'stack' ? undefined : aligns[columnIndex] }}
				value={value}
				allowedFormats={['core/bold', 'core/italic', 'core/link', 'core/strikethrough', 'core/code']}
				placeholder={placeholder}
				onChange={(next) => updateCell(section, rowIndex, columnIndex, next)}
				onFocus={() => setSelectedCell({ section, row: rowIndex, column: columnIndex })}
			/>
		);
	};

	const range = (label, key, value, min, max, help) => (
		<RangeControl
			label={label}
			help={help}
			value={value}
			min={min}
			max={max}
			step={1}
			onChange={(next) => set(key, clampNumber(next, min, max, value))}
		/>
	);

	return (
		<>
			<BlockControls group="other">
				<ToolbarDropdownMenu
					icon={blockTable}
					label={__('Edit table', 'uplifters-site-builder-blocks')}
					controls={tableControls}
				/>
			</BlockControls>

			<InspectorControls group="settings">
				<PanelBody
					title={__('Table', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'table'}
					onToggle={() => toggleSettingsPanel('table')}
				>
					<RangeControl
						label={__('Columns', 'uplifters-site-builder-blocks')}
						value={columns}
						min={1}
						max={MAX_COLUMNS}
						onChange={setColumnCount}
					/>
					<RangeControl
						label={__('Rows', 'uplifters-site-builder-blocks')}
						help={__('Body rows. Lowering it removes rows from the end.', 'uplifters-site-builder-blocks')}
						value={body.length}
						min={1}
						max={Math.max(50, body.length)}
						onChange={setRowCount}
					/>
					<ToggleControl
						label={__('Header row', 'uplifters-site-builder-blocks')}
						checked={hasHeader}
						onChange={(value) => setAttributes({ hasHeader: value })}
					/>
					<ToggleControl
						label={__('Footer row', 'uplifters-site-builder-blocks')}
						help={__('For totals or notes. It stays at the bottom when the table is sorted.', 'uplifters-site-builder-blocks')}
						checked={hasFooter}
						onChange={(value) => setAttributes({ hasFooter: value })}
					/>
					<ToggleControl
						label={__('First column as row headers', 'uplifters-site-builder-blocks')}
						help={__('Screen readers read it with each cell in the row. In the stacked layout it becomes each card’s title.', 'uplifters-site-builder-blocks')}
						checked={firstColumnHeader}
						onChange={(value) => setAttributes({ firstColumnHeader: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Sorting and Search', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'interactive'}
					onToggle={() => toggleSettingsPanel('interactive')}
				>
					<ToggleControl
						label={__('Sortable columns', 'uplifters-site-builder-blocks')}
						help={hasHeader
							? __('Visitors click a column’s header to sort by it. Numbers sort as numbers.', 'uplifters-site-builder-blocks')
							: __('Needs the header row.', 'uplifters-site-builder-blocks')}
						checked={sortable}
						disabled={!hasHeader}
						onChange={(value) => setAttributes({ sortable: value })}
					/>
					<ToggleControl
						label={__('Search box', 'uplifters-site-builder-blocks')}
						help={__('Shows only the rows that contain what visitors type.', 'uplifters-site-builder-blocks')}
						checked={searchable}
						onChange={(value) => setAttributes({ searchable: value })}
					/>
					{searchable ? (
						<TextControl
							label={__('Search placeholder', 'uplifters-site-builder-blocks')}
							value={searchPlaceholder}
							placeholder={__('Search the table…', 'uplifters-site-builder-blocks')}
							onChange={(value) => setAttributes({ searchPlaceholder: value })}
						/>
					) : null}
				</PanelBody>

				<PanelBody
					title={__('Paste Data', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openSettingsPanel === 'paste'}
					onToggle={() => toggleSettingsPanel('paste')}
				>
					<TextareaControl
						label={__('Rows from a spreadsheet or CSV', 'uplifters-site-builder-blocks')}
						help={hasHeader
							? __('Copy cells from Excel, Google Sheets or Numbers, or paste comma-separated lines. The first line becomes the header row. This replaces the table.', 'uplifters-site-builder-blocks')
							: __('Copy cells from Excel, Google Sheets or Numbers, or paste comma-separated lines. This replaces the table.', 'uplifters-site-builder-blocks')}
						value={pasted}
						rows={6}
						onChange={setPasted}
					/>
					<Button variant="secondary" disabled={!pasted.trim()} onClick={fillFromPaste}>
						{__('Replace the table', 'uplifters-site-builder-blocks')}
					</Button>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={__('Layout', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'layout'}
					onToggle={() => toggleStylesPanel('layout')}
				>
					<SelectControl
						label={__('Caption position', 'uplifters-site-builder-blocks')}
						value={captionPosition}
						options={[
							{ label: __('Below the table', 'uplifters-site-builder-blocks'), value: 'bottom' },
							{ label: __('Above the table', 'uplifters-site-builder-blocks'), value: 'top' },
						]}
						onChange={(value) => setAttributes({ captionPosition: value })}
					/>

					<DeviceBadge device={device} />
					<SelectControl
						label={__('Show as', 'uplifters-site-builder-blocks')}
						value={layout}
						options={[
							{ label: __('Table', 'uplifters-site-builder-blocks'), value: 'table' },
							{ label: __('Stacked cards', 'uplifters-site-builder-blocks'), value: 'stack' },
						]}
						help={layout === 'stack'
							? __('Each row becomes a card, every value beside its column’s header.', 'uplifters-site-builder-blocks')
							: __('A table wider than the screen scrolls sideways.', 'uplifters-site-builder-blocks')}
						onChange={(value) => set('layout', value)}
					/>
					{layout === 'table'
						? range(__('Minimum table width (px)', 'uplifters-site-builder-blocks'), 'tableMinWidth', tableMinWidth, 0, 3000, __('Keeps columns from getting too narrow; narrower screens scroll. 0 fits the table to its space.', 'uplifters-site-builder-blocks'))
						: null}
				</PanelBody>

				<PanelBody
					title={__('Column Alignment', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'align'}
					onToggle={() => toggleStylesPanel('align')}
				>
					{aligns.map((align, index) => (
						<SelectControl
							key={`align-${index}`}
							label={columnLabel(index)}
							value={align}
							options={[
								{ label: __('Left', 'uplifters-site-builder-blocks'), value: 'left' },
								{ label: __('Center', 'uplifters-site-builder-blocks'), value: 'center' },
								{ label: __('Right', 'uplifters-site-builder-blocks'), value: 'right' },
							]}
							onChange={(value) =>
								write({ ...table, aligns: aligns.map((current, column) => (column === index ? value : current)) })
							}
						/>
					))}
				</PanelBody>

				<PanelBody
					title={__('Spacing', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'spacing'}
					onToggle={() => toggleStylesPanel('spacing')}
				>
					<DeviceBadge device={device} />
					{range(__('Cell padding top and bottom (px)', 'uplifters-site-builder-blocks'), 'cellPaddingVertical', cellPaddingVertical, 0, 48)}
					{range(__('Cell padding left and right (px)', 'uplifters-site-builder-blocks'), 'cellPaddingHorizontal', cellPaddingHorizontal, 0, 60)}
				</PanelBody>

				<PanelBody
					title={__('Typography', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'typography'}
					onToggle={() => toggleStylesPanel('typography')}
				>
					<DeviceBadge device={device} />
					<FontFamilyControl
						label={__('Font family', 'uplifters-site-builder-blocks')}
						value={fontFamily}
						onChange={(value) => set('fontFamily', value)}
					/>
					{range(__('Font size (px)', 'uplifters-site-builder-blocks'), 'fontSize', fontSize, 10, 32)}
					{hasHeader ? range(__('Header font size (px)', 'uplifters-site-builder-blocks'), 'headerFontSize', headerFontSize, 10, 32) : null}
					{hasHeader ? (
						<SelectControl
							label={__('Header font weight', 'uplifters-site-builder-blocks')}
							value={headerFontWeight}
							options={WEIGHT_OPTIONS}
							onChange={(value) => set('headerFontWeight', value)}
						/>
					) : null}
				</PanelBody>

				<PanelBody
					title={__('Rows and Borders', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'borders'}
					onToggle={() => toggleStylesPanel('borders')}
				>
					<DeviceBadge device={device} />
					<SelectControl
						label={__('Borders', 'uplifters-site-builder-blocks')}
						value={borders}
						options={[
							{ label: __('Between rows', 'uplifters-site-builder-blocks'), value: 'rows' },
							{ label: __('Every cell', 'uplifters-site-builder-blocks'), value: 'all' },
							{ label: __('Around the table only', 'uplifters-site-builder-blocks'), value: 'outer' },
							{ label: __('None', 'uplifters-site-builder-blocks'), value: 'none' },
						]}
						onChange={(value) => setAttributes({ borders: value })}
					/>
					{borders !== 'none' ? range(__('Border width (px)', 'uplifters-site-builder-blocks'), 'borderWidth', borderWidth, 0, 10) : null}
					{range(__('Corner radius (px)', 'uplifters-site-builder-blocks'), 'borderRadius', borderRadius, 0, 60)}
					<ToggleControl
						label={__('Striped rows', 'uplifters-site-builder-blocks')}
						checked={striped}
						onChange={(value) => setAttributes({ striped: value })}
					/>
					<ToggleControl
						label={__('Highlight the row under the pointer', 'uplifters-site-builder-blocks')}
						checked={hoverHighlight}
						onChange={(value) => setAttributes({ hoverHighlight: value })}
					/>
				</PanelBody>

				<PanelBody
					title={__('Colors', 'uplifters-site-builder-blocks')}
					initialOpen={false}
					opened={openStylesPanel === 'colors'}
					onToggle={() => toggleStylesPanel('colors')}
				>
					<DeviceBadge device={device} />
					<ColorField label={__('Text', 'uplifters-site-builder-blocks')} value={textColor} onChange={(value) => set('textColor', value || '#0f172a')} />
					{hasHeader ? (
						<>
							<ColorField label={__('Header background', 'uplifters-site-builder-blocks')} value={headerBgColor} onChange={(value) => set('headerBgColor', value || '#0f172a')} />
							<ColorField label={__('Header text', 'uplifters-site-builder-blocks')} value={headerTextColor} onChange={(value) => set('headerTextColor', value || '#ffffff')} />
						</>
					) : null}
					<ColorField label={__('Row background', 'uplifters-site-builder-blocks')} value={rowBgColor} onChange={(value) => set('rowBgColor', value || '#ffffff')} />
					{striped ? (
						<ColorField label={__('Striped row background', 'uplifters-site-builder-blocks')} value={stripeBgColor} onChange={(value) => set('stripeBgColor', value || '#f8fafc')} />
					) : null}
					{hoverHighlight ? (
						<ColorField label={__('Highlighted row background', 'uplifters-site-builder-blocks')} value={hoverBgColor} onChange={(value) => set('hoverBgColor', value || '#eff6ff')} />
					) : null}
					{hasFooter ? (
						<ColorField label={__('Footer background', 'uplifters-site-builder-blocks')} value={footerBgColor} onChange={(value) => set('footerBgColor', value || '#f1f5f9')} />
					) : null}
					{borders !== 'none' ? (
						<ColorField label={__('Borders', 'uplifters-site-builder-blocks')} value={borderColor} onChange={(value) => set('borderColor', value || '#e2e8f0')} />
					) : null}
					<ColorField label={__('Caption', 'uplifters-site-builder-blocks')} value={captionColor} onChange={(value) => set('captionColor', value || '#64748b')} />
				</PanelBody>
			</InspectorControls>

			<figure {...blockProps}>
				{searchable ? (
					<div className="uplifters-site-builder-blocks-data-table__search">
						<input
							type="search"
							className="uplifters-site-builder-blocks-data-table__search-input"
							placeholder={searchPlaceholder || __('Search the table…', 'uplifters-site-builder-blocks')}
							disabled
						/>
					</div>
				) : null}
				<div className="uplifters-site-builder-blocks-data-table__scroll">
					<table className="uplifters-site-builder-blocks-data-table__table">
						{caption || isSelected ? (
							<RichText
								tagName="caption"
								className="uplifters-site-builder-blocks-data-table__caption"
								value={caption}
								allowedFormats={['core/bold', 'core/italic', 'core/link']}
								placeholder={__('Add a caption', 'uplifters-site-builder-blocks')}
								onChange={(value) => setAttributes({ caption: value })}
							/>
						) : null}
						{hasHeader ? (
							<thead>
								<tr>{head.map((value, column) => cell('head', 0, column, value))}</tr>
							</thead>
						) : null}
						<tbody>
							{body.map((row, rowIndex) => (
								<tr key={`row-${rowIndex}`}>{row.map((value, column) => cell('body', rowIndex, column, value))}</tr>
							))}
						</tbody>
						{hasFooter ? (
							<tfoot>
								<tr>{foot.map((value, column) => cell('foot', 0, column, value))}</tr>
							</tfoot>
						) : null}
					</table>
				</div>
				{isSelected ? (
					<div className="uplifters-site-builder-blocks-data-table__editor-actions">
						<Button variant="secondary" icon={tableRowAfter} onClick={() => insertRow(body.length)}>
							{__('Add row', 'uplifters-site-builder-blocks')}
						</Button>
						<Button variant="secondary" icon={tableColumnAfter} disabled={columns >= MAX_COLUMNS} onClick={() => insertColumn(columns)}>
							{__('Add column', 'uplifters-site-builder-blocks')}
						</Button>
					</div>
				) : null}
			</figure>
		</>
	);
}

export default function Edit(props) {
	return props.attributes.preview ? <InserterPreview type="data-table" /> : <Editor {...props} />;
}
