/**
 * The store module inserter previews: one file per block in
 * animations/, named after the block's slug, listed here by
 * that slug.
 *
 * The shared engine (dev-focal/editor-panel/inserter-panel/
 * blocks-inserter-preview/inserter-preview.js) imports this list. A new Store
 * Builder block needs its preview file and one line here; a block that
 * has none falls back to Gutenberg's default preview.
 */

import AccountIconPreview from './animations/account-icon';
import AllCategoriesMenuPreview from './animations/all-categories-menu';
import BestSellersPreview from './animations/best-sellers';
import BestSellersLayoutPreview from './animations/best-sellers-layout';
import BrandsGridPreview from './animations/brands-grid';
import BuyBoxPreview from './animations/buy-box';
import CartDrawerPreview from './animations/cart-drawer';
import CategoryGridPreview from './animations/category-grid';
import CouponBannerPreview from './animations/coupon-banner';
import FeaturedProductPreview from './animations/featured-product';
import FeaturedProductLayoutPreview from './animations/featured-product-layout';
import FreeShippingBarPreview from './animations/free-shipping-bar';
import FullCartPreview from './animations/full-cart';
import LoginRegisterFormPreview from './animations/login-register-form';
import MobileBottomNavigationPreview from './animations/mobile-bottom-navigation';
import MyAccountPreview from './animations/my-account';
import NewArrivalsPreview from './animations/new-arrivals';
import NewArrivalsLayoutPreview from './animations/new-arrivals-layout';
import NewsletterSignupPreview from './animations/newsletter-signup';
import OffCanvasMenuPreview from './animations/off-canvas-menu';
import OrderConfirmationPreview from './animations/order-confirmation';
import OrderOnWhatsappPreview from './animations/order-on-whatsapp';
import OrderTrackingPreview from './animations/order-tracking';
import ProductBadgesPreview from './animations/product-badges';
import ProductCarouselPreview from './animations/product-carousel';
import ProductCatalogPreview from './animations/product-catalog';
import ProductFactsPreview from './animations/product-facts';
import ProductFaqPreview from './animations/product-faq';
import ProductInfoPreview from './animations/product-info';
import ProductInfoTabsPreview from './animations/product-info-tabs';
import ProductListPreview from './animations/product-list';
import ProductPaginationPreview from './animations/product-pagination';
import ProductReviewListPreview from './animations/product-review-list';
import ProductSearchPreview from './animations/product-search';
import PurchaseAssurancesPreview from './animations/purchase-assurances';
import RecentlyViewedPreview from './animations/recently-viewed';
import RelatedUpsellsPreview from './animations/related-upsells';
import ResultsSummaryPreview from './animations/results-summary';
import ReviewHighlightsPreview from './animations/review-highlights';
import SaleCountdownPreview from './animations/sale-countdown';
import SelectedFiltersPreview from './animations/selected-filters';
import ShippingReturnsPreview from './animations/shipping-returns';
import ShopBannerPreview from './animations/shop-banner';
import ShopByPricePreview from './animations/shop-by-price';
import ShopFiltersPreview from './animations/shop-filters';
import ShopToolbarPreview from './animations/shop-toolbar';
import SingleProductGalleryPreview from './animations/single-product-gallery';
import SortProductsPreview from './animations/sort-products';
import SpecTablePreview from './animations/spec-table';
import StoreContactPreview from './animations/store-contact';
import StoreMessagesPreview from './animations/store-messages';
import StoreStatsPreview from './animations/store-stats';
import TrustBadgesPreview from './animations/trust-badges';
import WishlistButtonPreview from './animations/wishlist-button';
import WishlistCounterPreview from './animations/wishlist-counter';
import WishlistPagePreview from './animations/wishlist-page';

export default {
	'account-icon': AccountIconPreview,
	'all-categories-menu': AllCategoriesMenuPreview,
	'best-sellers': BestSellersPreview,
	'best-sellers-layout': BestSellersLayoutPreview,
	'brands-grid': BrandsGridPreview,
	'buy-box': BuyBoxPreview,
	'cart-drawer': CartDrawerPreview,
	'category-grid': CategoryGridPreview,
	'coupon-banner': CouponBannerPreview,
	'featured-product': FeaturedProductPreview,
	'featured-product-layout': FeaturedProductLayoutPreview,
	'free-shipping-bar': FreeShippingBarPreview,
	'full-cart': FullCartPreview,
	'login-register-form': LoginRegisterFormPreview,
	'mobile-bottom-navigation': MobileBottomNavigationPreview,
	'my-account': MyAccountPreview,
	'new-arrivals': NewArrivalsPreview,
	'new-arrivals-layout': NewArrivalsLayoutPreview,
	'newsletter-signup': NewsletterSignupPreview,
	'off-canvas-menu': OffCanvasMenuPreview,
	'order-confirmation': OrderConfirmationPreview,
	'order-on-whatsapp': OrderOnWhatsappPreview,
	'order-tracking': OrderTrackingPreview,
	'product-badges': ProductBadgesPreview,
	'product-carousel': ProductCarouselPreview,
	'product-catalog': ProductCatalogPreview,
	'product-facts': ProductFactsPreview,
	'product-faq': ProductFaqPreview,
	'product-info': ProductInfoPreview,
	'product-info-tabs': ProductInfoTabsPreview,
	'product-list': ProductListPreview,
	'product-pagination': ProductPaginationPreview,
	'product-review-list': ProductReviewListPreview,
	'product-search': ProductSearchPreview,
	'purchase-assurances': PurchaseAssurancesPreview,
	'recently-viewed': RecentlyViewedPreview,
	'related-upsells': RelatedUpsellsPreview,
	'results-summary': ResultsSummaryPreview,
	'review-highlights': ReviewHighlightsPreview,
	'sale-countdown': SaleCountdownPreview,
	'selected-filters': SelectedFiltersPreview,
	'shipping-returns': ShippingReturnsPreview,
	'shop-banner': ShopBannerPreview,
	'shop-by-price': ShopByPricePreview,
	'shop-filters': ShopFiltersPreview,
	'shop-toolbar': ShopToolbarPreview,
	'single-product-gallery': SingleProductGalleryPreview,
	'sort-products': SortProductsPreview,
	'spec-table': SpecTablePreview,
	'store-contact': StoreContactPreview,
	'store-messages': StoreMessagesPreview,
	'store-stats': StoreStatsPreview,
	'trust-badges': TrustBadgesPreview,
	'wishlist-button': WishlistButtonPreview,
	'wishlist-counter': WishlistCounterPreview,
	'wishlist-page': WishlistPagePreview,
};
