/**
 * The site module's inserter previews: one file per block in
 * animations/, named after the block's slug, listed here by
 * that slug.
 *
 * The shared engine (dev-focal/editor-panel/inserter-panel/
 * blocks-inserter-preview/inserter-preview.js) imports this list. A new
 * The site module block needs its preview file and one line here; a block that has
 * none falls back to Gutenberg's default preview.
 */

import AccordionIconCustomPreview from './animations/accordion-icon-custom';
import AnnouncementBarPreview from './animations/announcement-bar';
import BeforeAfterPreview from './animations/before-after';
import BlockOnBackgroundPreview from './animations/block-on-background';
import BreadcrumbsPreview from './animations/breadcrumbs';
import ButtonSinglePreview from './animations/button-single';
import ChatButtonsPreview from './animations/chat-buttons';
import ColumnLayoutPreview from './animations/column-layout';
import ContactFormPreview from './animations/contact-form';
import CopyrightComponentRearrangePreview from './animations/copyright-component-rearrange';
import CountdownWithMsgPreview from './animations/countdown-with-msg';
import CountupAutoAnimatePreview from './animations/countup-auto-animate';
import DataTablePreview from './animations/data-table';
import GroupLayoutPreview from './animations/group-layout';
import HeadingAdvancePreview from './animations/heading-advance';
import ImageGalleryPreview from './animations/image-gallery';
import ImageIntervalCoverPreview from './animations/image-interval-cover';
import ImageMarqueePreview from './animations/image-marquee';
import ImageSinglePreview from './animations/image-single';
import LoadingScreenAnimatePreview from './animations/loading-screen-animate';
import LocationMapPreview from './animations/location-map';
import NavigationMenuPreview from './animations/navigation-menu';
import OpeningHoursPreview from './animations/opening-hours';
import PageGridPreview from './animations/page-grid';
import ParagraphAdvancePreview from './animations/paragraph-advance';
import PopupScrollModalPreview from './animations/popup-scroll-modal';
import PostContentPreview from './animations/post-content';
import PostTagsPreview from './animations/post-tags';
import PostsCommentFormPreview from './animations/posts-comment-form';
import PostsCommentListPreview from './animations/posts-comment-list';
import PostsFeaturedImagePreview from './animations/posts-featured-image';
import PostsListPreview from './animations/posts-list';
import PostsMetadataPreview from './animations/posts-metadata';
import PostsPreviousNextPreview from './animations/posts-previous-next';
import PostsRelatedPreview from './animations/posts-related';
import PostsSocialSharePreview from './animations/posts-social-share';
import PostsTitlePreview from './animations/posts-title';
import RowLayoutPreview from './animations/row-layout';
import ScrollToTopPreview from './animations/scroll-to-top';
import SearchLivePreview from './animations/search-live';
import ShapeDividerPreview from './animations/shape-divider';
import SiteLogoPreview from './animations/site-logo';
import SocialIconPreview from './animations/social-icon';
import SpaceAroundPreview from './animations/space-around';
import TeamMemberPreview from './animations/team-member';
import TestimonialCarouselPreview from './animations/testimonial-carousel';
import TextListIconPreview from './animations/text-list-icon';
import VideoEmbedPreview from './animations/video-embed';
import VideoUploadPreview from './animations/video-upload';

export default {
	'accordion-icon-custom': AccordionIconCustomPreview,
	'announcement-bar': AnnouncementBarPreview,
	'before-after': BeforeAfterPreview,
	'block-on-background': BlockOnBackgroundPreview,
	'breadcrumbs': BreadcrumbsPreview,
	'button-single': ButtonSinglePreview,
	'chat-buttons': ChatButtonsPreview,
	'column-layout': ColumnLayoutPreview,
	'contact-form': ContactFormPreview,
	'copyright-component-rearrange': CopyrightComponentRearrangePreview,
	'countdown-with-msg': CountdownWithMsgPreview,
	'countup-auto-animate': CountupAutoAnimatePreview,
	'data-table': DataTablePreview,
	'group-layout': GroupLayoutPreview,
	'heading-advance': HeadingAdvancePreview,
	'image-gallery': ImageGalleryPreview,
	'image-interval-cover': ImageIntervalCoverPreview,
	'image-marquee': ImageMarqueePreview,
	'image-single': ImageSinglePreview,
	'loading-screen-animate': LoadingScreenAnimatePreview,
	'location-map': LocationMapPreview,
	'navigation-menu': NavigationMenuPreview,
	'opening-hours': OpeningHoursPreview,
	'page-grid': PageGridPreview,
	'paragraph-advance': ParagraphAdvancePreview,
	'popup-scroll-modal': PopupScrollModalPreview,
	'post-content': PostContentPreview,
	'post-tags': PostTagsPreview,
	'posts-comment-form': PostsCommentFormPreview,
	'posts-comment-list': PostsCommentListPreview,
	'posts-featured-image': PostsFeaturedImagePreview,
	'posts-list': PostsListPreview,
	'posts-metadata': PostsMetadataPreview,
	'posts-previous-next': PostsPreviousNextPreview,
	'posts-related': PostsRelatedPreview,
	'posts-social-share': PostsSocialSharePreview,
	'posts-title': PostsTitlePreview,
	'row-layout': RowLayoutPreview,
	'scroll-to-top': ScrollToTopPreview,
	'search-live': SearchLivePreview,
	'shape-divider': ShapeDividerPreview,
	'site-logo': SiteLogoPreview,
	'social-icon': SocialIconPreview,
	'space-around': SpaceAroundPreview,
	'team-member': TeamMemberPreview,
	'testimonial-carousel': TestimonialCarouselPreview,
	'text-list-icon': TextListIconPreview,
	'video-embed': VideoEmbedPreview,
	'video-upload': VideoUploadPreview,
};
