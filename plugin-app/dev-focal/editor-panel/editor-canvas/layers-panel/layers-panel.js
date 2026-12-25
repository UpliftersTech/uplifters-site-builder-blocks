import { store as blockEditorStore } from '@wordpress/block-editor';
import { Button, PanelBody } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * The Layers accordion of a block that is built from ordinary blocks: what
 * they are, and a button that selects the first one, the Group Layout.
 *
 * @param {Object}  props
 * @param {string}  props.clientId      The block.
 * @param {boolean} [props.initialOpen] Whether it starts open.
 * @param {string}  props.children      What the block is built from.
 */
export default function LayersPanel( { clientId, initialOpen = false, children } ) {
	const first = useSelect( ( select ) => select( blockEditorStore ).getBlockOrder( clientId )[ 0 ], [ clientId ] );
	const { selectBlock } = useDispatch( blockEditorStore );

	return (
		<PanelBody title={ __( 'Layers', 'uplifters-site-builder-blocks' ) } initialOpen={ initialOpen }>
			<p>{ children }</p>
			{ first ? (
				<Button variant="secondary" onClick={ () => selectBlock( first ) }>
					{ __( 'Select the Group Layout', 'uplifters-site-builder-blocks' ) }
				</Button>
			) : null }
		</PanelBody>
	);
}
