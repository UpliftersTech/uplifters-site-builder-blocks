/**
 * Frontend module for the Post Social Share block: the copy-link button puts
 * the post's address on the clipboard. One listener on the page serves every
 * block; the module runs once however many blocks the page has.
 */

document.addEventListener( 'click', function ( e ) {
	const link = e.target.closest( '[data-uplifters-site-builder-blocks-posts-social-share-copy-link]' );
	if ( ! link ) { return; }

	e.preventDefault();

	// data-uplifters-site-builder-blocks-posts-social-share-copy-link (render.php).
	const url = link.dataset.upliftersSiteBuilderBlocksPostsSocialShareCopyLink;

	if ( navigator.clipboard && window.isSecureContext ) {
		navigator.clipboard.writeText( url ).then( function () { showFeedback( link ); } );
	} else {
		const ta       = document.createElement( 'textarea' );
		ta.value     = url;
		ta.style.cssText = 'position:fixed;opacity:0';
		document.body.appendChild( ta );
		ta.focus();
		ta.select();
		try { document.execCommand( 'copy' ); } catch {}
		document.body.removeChild( ta );
		showFeedback( link );
	}
} );

function showFeedback( link ) {
	const original = link.getAttribute( 'aria-label' );
	link.setAttribute( 'aria-label', 'Copied!' );
	setTimeout( function () { link.setAttribute( 'aria-label', original ); }, 1500 );
}
