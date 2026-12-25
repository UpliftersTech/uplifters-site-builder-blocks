/*
 * The Row Layout's sidebar helpers: whether a panel can be seen, bringing the
 * block sidebar to a tab, and the parts every row panel shares (the row picker
 * and the picked row's head, its buttons, the device note).
 */
import { __, sprintf } from '@wordpress/i18n';
import { useRefEffect } from '@wordpress/compose';
import { Button, Tooltip } from '@wordpress/components';
import { undo } from '@wordpress/icons';
import {
	DEVICE_LABELS,
	TAB_MAX_FRAMES,
	getRowLook,
	getRowValue,
} from './helpers';

// Whether a sidebar element can be seen (mounted, in the open tab).
export function useShownInSidebar( onChange ) {
	return useRefEffect(
		( element ) => {
			const view = element.ownerDocument.defaultView;
			const update = () =>
				onChange( element.getClientRects().length > 0 );
			const observer =
				view && view.ResizeObserver
					? new view.ResizeObserver( update )
					: null;

			update();

			if ( observer ) {
				observer.observe( element );
			}

			return () => {
				if ( observer ) {
					observer.disconnect();
				}

				onChange( false );
			};
		},
		[ onChange ]
	);
}

// A tab of the block sidebar, by its id's end or by core's label for it
// (core's own strings, no text domain).
export const findInspectorTab = ( name ) => {
	const label = 'styles' === name ? __( 'Styles' ) : __( 'Settings' );
	const tabs = Array.from(
		window.document.querySelectorAll(
			'.block-editor-block-inspector [role="tab"]'
		)
	);

	return (
		tabs.find( ( tab ) => tab.id.endsWith( `-${ name }` ) ) ||
		tabs.find(
			( tab ) =>
				tab.getAttribute( 'aria-label' ) === label ||
				tab.textContent.trim() === label
		) ||
		null
	);
};

export const isTabSelected = ( tab ) =>
	!! tab && 'true' === tab.getAttribute( 'aria-selected' );

/*
 * Brings the sidebar to a tab while the layout is the selected block, frame
 * after frame as the inspector catches up (it goes back to its first tab a
 * few frames after a selection), until isShown() holds `settle` frames.
 */
export const showInspectorTab = (
	registry,
	clientId,
	name,
	isShown,
	settle
) => {
	let tries = 0;
	let shownFor = 0;

	const attempt = () => {
		tries++;

		if ( isShown() ) {
			shownFor++;

			if ( shownFor < settle && tries < TAB_MAX_FRAMES ) {
				window.requestAnimationFrame( attempt );
			}

			return;
		}

		shownFor = 0;

		// Another block was picked meanwhile: the sidebar is its.
		if (
			registry
				.select( 'core/block-editor' )
				.getSelectedBlockClientId() !== clientId
		) {
			return;
		}

		const tab = findInspectorTab( name );

		if ( tab && ! isTabSelected( tab ) ) {
			tab.click();
		}

		if ( tries < TAB_MAX_FRAMES ) {
			window.requestAnimationFrame( attempt );
		}
	};

	window.requestAnimationFrame( attempt );
};

// Opens the block sidebar (shared by the post and site editors since 6.6).
export const openBlockSidebar = ( registry ) => {
	try {
		const area = registry.select( 'core/interface' );

		if (
			area &&
			typeof area.getActiveComplementaryArea === 'function' &&
			'edit-post/block' !== area.getActiveComplementaryArea( 'core' )
		) {
			registry
				.dispatch( 'core/interface' )
				.enableComplementaryArea( 'core', 'edit-post/block' );
		}
	} catch {
		// No such sidebar here.
	}
};

// Under a Row Styles control on tablet and mobile: where the value comes from,
// or a button that gives back the larger device's once it has its own.
export function InheritNote( { entry, prop, device, onReset } ) {
	if ( 'desktop' === device ) {
		return null;
	}

	const { from } = getRowValue( entry, prop, device );

	if ( from === device ) {
		const fallback = getRowValue( entry, prop, device, true ).from;

		return (
			<Button
				className="row-layout-panel__inherit-reset"
				variant="link"
				icon={ undo }
				iconSize={ 16 }
				onClick={ onReset }
			>
				{ fallback
					? sprintf(
							/* translators: %s: a device — Desktop or Tablet. */
							__( 'Back to %s', 'uplifters-site-builder-blocks' ),
							DEVICE_LABELS[ fallback ]
						)
					: __( 'Remove', 'uplifters-site-builder-blocks' ) }
			</Button>
		);
	}

	return from ? (
		<p className="row-layout-panel__inherit-note">
			{ sprintf(
				/* translators: %s: a device — Desktop or Tablet. */
				__( 'Same as %s', 'uplifters-site-builder-blocks' ),
				DEVICE_LABELS[ from ]
			) }
		</p>
	) : null;
}

// The rows in the device's order, each with its look and number; a click
// picks one.
function RowPicker( { sequence, styles, labels, device, activeSlot, onPick } ) {
	if ( sequence.length < 2 ) {
		return null;
	}

	return (
		<div
			className="row-layout-panel__picker"
			role="group"
			aria-label={ __( 'Pick a row', 'uplifters-site-builder-blocks' ) }
		>
			{ sequence.map( ( slot, position ) => {
				const look = getRowLook( styles[ slot - 1 ] || null, device );
				const isActive = slot === activeSlot;

				return (
					<Button
						key={ `pick-${ slot }` }
						className={
							'row-layout-panel__pick' +
							( isActive ? ' is-active' : '' )
						}
						aria-pressed={ isActive }
						label={ sprintf(
							/* translators: 1: the row's place in the stack, 2: the title of its block. */
							__(
								'Row %1$d (%2$s)',
								'uplifters-site-builder-blocks'
							),
							position + 1,
							labels[ slot - 1 ] || ''
						) }
						showTooltip
						onClick={ () => onPick( slot ) }
					>
						<span
							className={
								'row-layout-panel__pick-swatch' +
								( look.backgroundColor ? '' : ' is-empty' )
							}
							style={ {
								backgroundColor:
									look.backgroundColor || undefined,
								borderRadius:
									look.borderRadius > 0
										? `${ Math.min(
												10,
												3 + look.borderRadius / 6
											) }px`
										: undefined,
								boxShadow: look.shadow
									? '0 2px 5px rgba(0, 0, 0, 0.3)'
									: undefined,
							} }
							aria-hidden="true"
						/>
						<span
							className="row-layout-panel__pick-number"
							aria-hidden="true"
						>
							{ position + 1 }
						</span>
					</Button>
				);
			} ) }
		</div>
	);
}

// The top of a row panel: a note (whose element tells whether the panel can be
// seen), the picker, the picked row's name and what it holds, and the panel's
// buttons.
export function RowPanelHead( {
	shownRef,
	note,
	actions,
	name,
	label,
	...picker
} ) {
	return (
		<>
			<p ref={ shownRef } className="row-layout-panel__note">
				{ note }
			</p>

			<RowPicker { ...picker } />

			<div className="row-layout-panel__picked">
				<span className="row-layout-panel__picked-name">
					{ name }
					<span className="row-layout-panel__picked-type">
						{ label }
					</span>
				</span>

				{ actions }
			</div>
		</>
	);
}

// A button beside the picked row's name.
export function PickedAction( { label, ...props } ) {
	return (
		<Tooltip text={ label }>
			<Button
				className="row-layout-panel__picked-action"
				label={ label }
				{ ...props }
			/>
		</Tooltip>
	);
}
