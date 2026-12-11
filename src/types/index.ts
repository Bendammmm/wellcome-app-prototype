export type BrandId = 'we' | 'mp';
export type DesignVariant = 'baseline' | 'proposal'; // MP: baseline=mp-before, proposal=mp-opt1
export type AppLang = 'en' | 'tc';
export type SeedPresetId =
  | 'default'
  | 'demo-cart'
  | 'fresh-guest'
  | 'smart-tips-near-free'
  | 'aftersales-ready';

export type AppTheme = 'we' | 'mp-before' | 'mp-before-tc' | 'mp-opt1' | 'mp-opt1-tc';

export type RoutePage =
  | 'splash'
  | 'login'
  | 'home'
  | 'pdp'
  | 'cart'
  | 'smart-tips'
  | 'search'
  | 'search-results'
  | 'checkout'
  | 'payment-success'
  | 'categories'
  | 'me'
  | 'coupons'
  | 'coupon-select'
  | 'coupon-expired'
  | 'yuu-id'
  | 'my-card'
  | 'help-center'
  | 'order-list'
  | 'order-detail'
  | 'in-store'
  | 'shopping-list'
  | 'refund'
  | 'refund-success'
  | 'feedback'
  | 'pre-order'
  | 'olivers'
  | 'fresh-preorder'
  | 'collection'
  | 'coupon-landing'
  | 'recipes-list'
  | 'recipes-detail'
  | 'ui-kit';

export type CollectionLandingId =
  | 'recommended'
  | 'flash-deals'
  | 'todays-deal'
  | 'new'
  | 'signature'
  | 'buy-again'
  | 'top-sales';

export interface AuthUser {
  method: 'phone' | 'google' | 'apple';
  name: string;
  phone?: string;
  email?: string;
  marketingOptIn: boolean;
  signedInAt: string;
}

export type FulfillmentMode = 'delivery' | 'click_and_collect';

export type PriceBannerType = 'default' | 'flash_deal' | 'everyday_value' | 'cnc_exclusive';

export interface ProductVariant {
  id: string;
  label: string;         // e.g. "1LT" or "6 X 1LT"
  fullTitle: string;     // e.g. "Grant Burge GB51 Cabernet Shiraz Case 6 X 750ML"
  price: number;
  originalPrice?: number;
  unitPriceText?: string; // e.g. "$100/Bottle" or "$60/Bottle" (Case deal replaces strikethrough)
  isCaseDeal?: boolean;
  badge?: string;        // e.g. "New"
  promoTag?: string;     // e.g. "20% Off"
  soldText?: string;     // e.g. "2k sold"
  image: string;
  extraLeadTime?: boolean;
}

export type ProductBadgeType =
  | 'New'
  | 'Quality Pick'
  | 'Best Seller'
  | 'Only Here'
  | 'Signature'
  | 'Limited Edition'
  | 'Our Own Brand'
  | 'Everyday Value'
  | 'Try it!'
  | 'Coming soon'
  | 'Out of stock';

export type PromoGroupId =
  | '2-for-20-off'
  | 'buy2-30'
  | '3-for-25-off'
  | '10-off'
  | 'bundle-wagyu-wine';

export interface ProductBundleItem {
  productId: string;
  name: string;
  nameTc?: string;
  image: string;
  qty: number;
}

export interface Product {
  id: string;
  name: string;
  nameTc?: string;
  shortSpec?: string;
  description?: string;
  descriptionTc?: string;
  image: string;
  gallery?: string[];
  price: number;
  originalPrice?: number;
  unitPriceText?: string;
  soldText?: string;
  badge?: ProductBadgeType;
  promoTags?: string[];
  savedText?: string;
  category: 'Fruit & Vegetable' | 'Meat & Seafood' | 'Wine & Spirits' | 'Noodles & Pantry' | 'Snacks & Dairy';
  isFlashDeal?: boolean;
  isPreOrder?: boolean;
  isExtraLeadTime?: boolean;
  isOutOfStock?: boolean;
  priceBannerType?: PriceBannerType;
  promoGroupId?: PromoGroupId;
  bundleItems?: ProductBundleItem[];
  giftItem?: {
    name: string;
    image: string;
    qty: number;
  };
  variants?: ProductVariant[];
  wineRatings?: {
    rp?: string;
    ws?: string;
    js?: string;
    awardText?: string;
    caseLabel?: string;
    isOrganic?: boolean;
    origin?: string;
  };
  highlights?: {
    rank?: string;
    rating?: string;
    reviewCount?: string;
    sold?: string;
    origin?: string;
  };
  specs?: {
    size: string;
    storage: string;
    origin: string;
    brandCategories: string[];
    grape?: string;
  };
  detailImages?: string[];
  searchTags?: string[];
  soldCount?: number;
}

export interface CartItem {
  key: string; // `${productId}::${variantId || 'default'}`
  productId: string;
  variantId?: string;
  qty: number;
  selected: boolean;
  section: 'main' | 'preorder';
}

export interface DeliveryAddress {
  id: string;
  title: string;
  tag?: string;
  address: string;
  recipient: string;
  phone: string;
  shortNavLabel: string;
}

export interface PickupStore {
  id: string;
  name: string;
  distance: string;
  address: string;
  region: string;
  shortNavLabel: string;
}

export type CouponChannel = 'online' | 'instore';

export interface Coupon {
  id: string;
  amount: number;
  minSpend: number;
  condition: string;
  brandLabel?: string;
  brandIcon?: string;
  claimed: boolean;
  title?: string;
  titleTc?: string;
  validPeriod?: string;
  validPeriodTc?: string;
  daysLeft?: number;
  channels?: CouponChannel[];
  combinable?: boolean;
  fulfillmentRestriction?: FulfillmentMode;
  description?: string;
  descriptionTc?: string;
  detail?: string;
  detailTc?: string;
  expired?: boolean;
  code?: string;
}

export type OrderStatus = 'To Pay' | 'To Ship' | 'Ready to pick up' | 'Completed';
export type OrderStatusTab = 'To Pay' | 'To Ship' | 'To Receive' | 'To Review';

export interface OrderLineItem {
  key: string;
  productId: string;
  variantId?: string;
  name: string;
  shortSpec?: string;
  image: string;
  unitPrice: number;
  originalPrice?: number;
  qty: number;
  giftItem?: {
    name: string;
    image: string;
    qty: number;
  };
  refundedQty?: number;
  refundStatus?: 'none' | 'processing' | 'refunded';
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  channel: 'online' | 'instore';
  title: string;
  fulfillmentMode: FulfillmentMode;
  destination: string;
  status: OrderStatus;
  statusTab: OrderStatusTab;
  lineItems: OrderLineItem[];
  itemCount: number;
  subtotal?: number;
  deliveryFee?: number;
  packagingFee?: number;
  discountTotal?: number;
  total: number;
  saved: number;
  deliverySlot?: string;
  paymentMethod?: string;
  remarks?: string;
  outOfStockPreference?: string;
  yuuPoints?: number;
  stamps?: number;
  reviewed?: boolean;
  refundCaseIds?: string[];
}

export interface RefundProofPhoto {
  id: string;
  label: string;
  bg: string;
}

export interface RefundLineItem {
  lineKey?: string;
  productId: string;
  name: string;
  shortSpec?: string;
  image: string;
  unitPrice: number;
  originalPrice?: number;
  qty: number;
  reason: string;
  issueDetails?: string;
  photos: RefundProofPhoto[];
}

export interface RefundRecord {
  caseNumber: string;
  orderId: string;
  createdAt: string;
  status: 'Processing' | 'Approved' | 'Refunded';
  reasonSummary: string;
  issueDetails: string;
  items: RefundLineItem[];
  itemSubtotal: number;
  packagingFee: number;
  pickupServiceFee: number;
  totalRefund: number;
}

export interface FeedbackRecord {
  id: string;
  orderId: string;
  createdAt: string;
  overallRating: number;
  deliveryRating: number;
  packingRating: number;
  tags: string[];
  comment: string;
  rewardPoints: number;
  anonymous?: boolean;
  productRatings?: {
    productId: string;
    rating: number;
    tags: string[];
    comment: string;
  }[];
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  yuuId: string;
  yuuPoints: number;
  stamps: number;
  memberTier: string;
}

export interface ShoppingListItem {
  id: string;
  productId: string;
  qty: number;
  checked: boolean;
}

export type PromoMechanicType =
  | 'percent_off_min_qty'
  | 'fixed_pair_price'
  | 'bundle_percent_off';

export interface PromoRule {
  id: PromoGroupId;
  mechanic: PromoMechanicType;
  tagLabel: string;
  tagLabelTc: string;
  minQty: number;
  discountRate?: number;
  bundlePrice?: number;
  bundleSize?: number;
  shortRuleEn: string;
  shortRuleTc: string;
}

export interface EvaluatedPromoGroup {
  key: string;
  promoGroupId?: PromoGroupId;
  tagLabel?: string;
  tagLabelTc?: string;
  met: boolean;
  shortfallQty: number;
  selectedQty: number;
  totalQty: number;
  rawSubtotal: number;
  savedAmount: number;
  statusTextEn: string;
  statusTextTc: string;
  items: CartItem[];
}

export interface CartPromoEvaluation {
  groups: EvaluatedPromoGroup[];
  lineSavingsByKey: Record<string, number>;
  totalPromoDiscount: number;
}

export type RecipeCategory =
  | 'Recommend'
  | 'One-person meal'
  | 'Quick dish'
  | 'Healthy eating';

export interface RecipeIngredientRow {
  productId: string;
  qty?: number;
  amountLabel?: string;
  amountLabelTc?: string;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  titleTc: string;
  description: string;
  descriptionTc: string;
  image: string;
}

export interface RecipeItem {
  id: string;
  title: string;
  titleTc: string;
  category: RecipeCategory;
  categories?: RecipeCategory[];
  heroImage: string;
  prepTime: string;
  prepTimeTc?: string;
  cookTime: string;
  cookTimeTc?: string;
  calories: string;
  caloriesTc?: string;
  difficulty: string;
  difficultyTc?: string;
  servingsTag: string;
  servingsTagTc?: string;
  tags?: string[];
  tagsTc?: string[];
  summary: string;
  summaryTc: string;
  ingredients: RecipeIngredientRow[];
  seasonings: RecipeIngredientRow[];
  steps: RecipeStep[];
  tutorialVideo?: {
    coverImage: string;
    duration: string;
  };
  pairingProductIds: string[];
}
