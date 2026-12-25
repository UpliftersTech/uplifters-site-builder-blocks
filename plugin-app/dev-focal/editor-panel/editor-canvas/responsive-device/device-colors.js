import { createHigherOrderComponent } from '@wordpress/compose';
import { useCallback, useMemo, useRef } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { getDevice } from './responsive-device-store';

/*
 * One rule for every color a block has per device: a screen without a color
 * of its own has the next larger screen's. DeviceColors (device-colors.php)
 * is the same rule on the site.
 *
 * A block's edit gets its settings with the smaller screens' colors filled
 * in, so the canvas and the color pickers show what the page will. What is
 * stored stays empty until someone picks a color for that screen, so the
 * smaller screens keep following the larger one.
 */

const PREFIX = 'uplifters-site-builder-blocks/';

/** How the name of every color setting ends: textColor, fieldBgColor, cardBg, cardBorder. */
const NAME = /(?:color|bg|border)$/i;

/** The next larger screen of each smaller one, the larger first. */
const LARGER = { tablet: 'desktop', mobile: 'tablet' };

/**
 * The blocks with a rule of their own. In Block On Background a color cleared
 * is no color, since it has a button for "the same as on the larger screen";
 * Group Layout reads its Rows' and Columns' settings itself.
 */
const OWN_RULE = [ 'block-on-background', 'group-layout-row', 'group-layout-column' ].map( ( block ) => PREFIX + block );

const isEmpty = ( value ) => undefined === value || null === value || '' === value;

const isPerDevice = ( value ) => !! value && 'object' === typeof value && ( 'desktop' in value || 'tablet' in value );

/**
 * A block's settings with every color the smaller screens have none of.
 *
 * @param {Object} attributes Block attributes.
 * @return {Object} The same object where there is nothing to fill in.
 */
export function filledColors( attributes ) {
	let filled = attributes;

	for ( const [ name, value ] of Object.entries( attributes ) ) {
		if ( ! NAME.test( name ) || ! isPerDevice( value ) ) {
			continue;
		}

		const colors = { ...value };

		for ( const [ device, larger ] of Object.entries( LARGER ) ) {
			if ( isEmpty( colors[ device ] ) && ! isEmpty( colors[ larger ] ) ) {
				colors[ device ] = colors[ larger ];
				filled = { ...filled, [ name ]: colors };
			}
		}
	}

	return filled;
}

/**
 * What a block sets, without the colors it was only shown: a screen that
 * follows the larger one goes on doing so, unless its color is what was set.
 *
 * @param {Object} next   What the block sets.
 * @param {Object} stored Its settings as they are stored.
 * @param {Object} filled The settings it was shown.
 * @param {string} device The screen being edited.
 * @return {Object} What to store.
 */
export function withoutFilledColors( next, stored, filled, device ) {
	const kept = { ...next };

	for ( const [ name, value ] of Object.entries( next ) ) {
		if ( ! NAME.test( name ) || ! isPerDevice( value ) || stored[ name ] === filled[ name ] ) {
			continue;
		}

		const colors = { ...value };

		for ( const screen of Object.keys( LARGER ) ) {
			if ( screen !== device && isEmpty( stored[ name ]?.[ screen ] ) && colors[ screen ] === filled[ name ][ screen ] ) {
				colors[ screen ] = '';
			}
		}

		kept[ name ] = colors;
	}

	return kept;
}

function FilledBlockEdit( { BlockEdit, ...props } ) {
	const { attributes, setAttributes } = props;
	const filled = useMemo( () => filledColors( attributes ), [ attributes ] );
	const shown = useRef();

	shown.current = { attributes, filled };

	const setStored = useCallback(
		( next ) => {
			const { attributes: stored, filled: seen } = shown.current;

			setAttributes( next && 'object' === typeof next ? withoutFilledColors( next, stored, seen, getDevice() ) : next );
		},
		[ setAttributes ]
	);

	return <BlockEdit { ...props } attributes={ filled } setAttributes={ filled === attributes ? setAttributes : setStored } />;
}

const withDeviceColors = createHigherOrderComponent(
	( BlockEdit ) =>
		function DeviceColorsBlockEdit( props ) {
			return props.name.startsWith( PREFIX ) && ! OWN_RULE.includes( props.name ) ? (
				<FilledBlockEdit { ...props } BlockEdit={ BlockEdit } />
			) : (
				<BlockEdit { ...props } />
			);
		},
	'withDeviceColors'
);

addFilter( 'editor.BlockEdit', 'uplifters-site-builder-blocks/device-colors', withDeviceColors );
