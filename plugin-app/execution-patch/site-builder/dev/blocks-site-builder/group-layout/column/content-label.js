import { __, sprintf } from '@wordpress/i18n';

/**
 * What a Column holds, in a few words, for the sidebars: the title of its first
 * block ("Paragraph"), "Paragraph + 2 more" when it holds more, or "Empty
 * column". Used by the Column's Column Styles.
 * @param {Function} select   The data registry's select.
 * @param {string}   clientId The Column.
 * @return {string} The label.
 */
export function getColumnContentLabel( select, clientId ) {
	const { getBlockOrder, getBlockName } = select( 'core/block-editor' );
	const order = getBlockOrder( clientId );

	if ( ! order.length ) {
		return __( 'Empty column', 'uplifters-site-builder-blocks' );
	}

	const title =
		select( 'core/blocks' ).getBlockType( getBlockName( order[ 0 ] ) )
			?.title || '';

	return order.length > 1
		? sprintf(
				/* translators: 1: the title of the column's first block, 2: how many more blocks it holds. */
				__( '%1$s + %2$d more', 'uplifters-site-builder-blocks' ),
				title,
				order.length - 1
			)
		: title;
}
