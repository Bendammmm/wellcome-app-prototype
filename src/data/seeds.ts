import type {
  AuthUser,
  CartItem,
  Coupon,
  FeedbackRecord,
  FulfillmentMode,
  OrderLineItem,
  OrderRecord,
  RefundRecord,
  SeedPresetId,
  ShoppingListItem,
  UserProfile,
} from '../types';
import {
  DELIVERY_ADDRESSES,
  HOME_COUPONS,
  INITIAL_CART_ITEMS,
  PICKUP_STORES,
  getEffectiveItemMeta,
} from './catalog';

export interface SeedSnapshot {
  id: SeedPresetId;
  label: string;
  description: string;
  authUser: AuthUser | null;
  userProfile: UserProfile;
  fulfillmentMode: FulfillmentMode;
  selectedAddressId: string;
  selectedStoreId: string;
  cartItems: CartItem[];
  coupons: Coupon[];
  appliedPromoCode: string | null;
  promoCodeDiscount: number;
  wishlistIds: string[];
  orders: OrderRecord[];
  refunds: RefundRecord[];
  feedbacks: FeedbackRecord[];
  shoppingList: ShoppingListItem[];
  activeOrderId: string | null;
  activeRefundCaseNumber: string | null;
}

function makeLineItem(
  productId: string,
  qty: number,
  options?: {
    variantId?: string;
    refundedQty?: number;
    refundStatus?: 'none' | 'processing' | 'refunded';
  }
): OrderLineItem {
  const meta = getEffectiveItemMeta(productId, options?.variantId);
  return {
    key: `${productId}::${options?.variantId || 'default'}`,
    productId,
    variantId: options?.variantId,
    name: meta.title,
    shortSpec: meta.variant?.label ?? meta.product.shortSpec,
    image: meta.image,
    unitPrice: meta.price,
    originalPrice: meta.originalPrice,
    qty,
    giftItem: meta.product.giftItem ? { ...meta.product.giftItem } : undefined,
    refundedQty: options?.refundedQty ?? 0,
    refundStatus: options?.refundStatus ?? 'none',
  };
}

function summarizeLineItems(lineItems: OrderLineItem[]) {
  const itemCount = lineItems.reduce((sum, li) => sum + li.qty, 0);
  const subtotal = Number(
    lineItems.reduce((sum, li) => sum + li.unitPrice * li.qty, 0).toFixed(2)
  );
  const compareTotal = Number(
    lineItems
      .reduce((sum, li) => sum + (li.originalPrice ?? li.unitPrice) * li.qty, 0)
      .toFixed(2)
  );
  const retailSaved = Number(Math.max(0, compareTotal - subtotal).toFixed(2));
  return { itemCount, subtotal, retailSaved };
}

const LUCY_AUTH_USER: AuthUser = {
  method: 'phone',
  name: 'Lucy',
  phone: '+852 98717362',
  email: 'lucy.cheung@example.com',
  marketingOptIn: true,
  signedInAt: '2026-08-20T09:30:00.000Z',
};

const LUCY_PROFILE: UserProfile = {
  name: 'Lucy',
  phone: '+852 98717362',
  email: 'lucy.cheung@example.com',
  yuuId: '934480054661206',
  yuuPoints: 12480,
  stamps: 8,
  memberTier: 'yuu Member',
};

const GUEST_PROFILE: UserProfile = {
  name: 'Guest',
  phone: '',
  email: '',
  yuuId: '934480054661206',
  yuuPoints: 0,
  stamps: 0,
  memberTier: 'Guest',
};

const DEFAULT_SHOPPING_LIST: ShoppingListItem[] = [
  { id: 'sl-1', productId: 'wagyu-ribeye-200g', qty: 1, checked: true },
  { id: 'sl-2', productId: 'shine-muscat', qty: 1, checked: false },
  { id: 'sl-3', productId: 'atlantic-salmon', qty: 1, checked: false },
  { id: 'sl-4', productId: 'beef-burgers', qty: 1, checked: false },
];

function buildDefaultOrdersAndRefunds(): {
  orders: OrderRecord[];
  refunds: RefundRecord[];
} {
  // 1. Click & Collect - Ready to pick up (To Receive)
  const ord1Items = [
    makeLineItem('zespri-kiwi', 2),
    makeLineItem('nissin-bowl', 2),
    makeLineItem('us-beef-blade', 1),
    makeLineItem('fuji-apple', 2),
  ];
  const ord1Sum = summarizeLineItems(ord1Items);

  // 2. Home Delivery - To Ship
  const ord2Items = [
    makeLineItem('us-beef-blade', 2),
    makeLineItem('ferrarini-ham', 1),
    makeLineItem('meadows-full-cream-milk', 2),
  ];
  const ord2Sum = summarizeLineItems(ord2Items);

  // 3. Home Delivery - Completed (To Review, unreviewed)
  const ord3Items = [
    makeLineItem('belena-shiraz', 1, { variantId: '6x750ml' }),
    makeLineItem('zespri-kiwi', 2),
    makeLineItem('fuji-apple', 2),
    makeLineItem('jumbo-blueberry', 1),
  ];
  const ord3Sum = summarizeLineItems(ord3Items);

  // 4. Fresh Pre-Order (Click & Collect) - Completed with 1 historical Refund
  const ord4Items = [
    makeLineItem('wagyu-ribeye-200g', 1),
    makeLineItem('emina-cheese', 1, { refundedQty: 1, refundStatus: 'refunded' }),
    makeLineItem('shine-muscat', 1),
  ];
  const ord4Sum = summarizeLineItems(ord4Items);

  // 5. In-Store Completed order
  const ord5Items = [
    makeLineItem('fuji-apple', 2),
    makeLineItem('jumbo-blueberry', 1),
    makeLineItem('nissin-bowl', 2),
  ];
  const ord5Sum = summarizeLineItems(ord5Items);

  const eminaMeta = getEffectiveItemMeta('emina-cheese');

  const historicalRefund: RefundRecord = {
    caseNumber: 'AS20260822000008',
    orderId: 'WE26082104',
    createdAt: '2026-08-22 14:15',
    status: 'Refunded',
    reasonSummary: 'Product issue › Damaged packaging',
    issueDetails: 'Outer chilled box was dented on arrival and cheese lid popped open.',
    items: [
      {
        lineKey: 'emina-cheese::default',
        productId: 'emina-cheese',
        name: eminaMeta.title,
        shortSpec: eminaMeta.product.shortSpec,
        image: eminaMeta.image,
        unitPrice: eminaMeta.price,
        originalPrice: eminaMeta.originalPrice,
        qty: 1,
        reason: 'Product issue › Damaged packaging',
        issueDetails: 'Outer chilled box was dented on arrival and cheese lid popped open.',
        photos: [
          { id: 'p1', label: 'Photo 1', bg: '#EFE4DD' },
          { id: 'p2', label: 'Photo 2', bg: '#E8EEF1' },
        ],
      },
    ],
    itemSubtotal: eminaMeta.price,
    packagingFee: 2,
    pickupServiceFee: 0,
    totalRefund: Number((eminaMeta.price + 2).toFixed(2)),
  };

  const orders: OrderRecord[] = [
    {
      id: 'WE26082701',
      createdAt: '2026-08-27 20:01',
      channel: 'online',
      title: 'Click & collect',
      fulfillmentMode: 'click_and_collect',
      destination: PICKUP_STORES[0].name,
      status: 'Ready to pick up',
      statusTab: 'To Receive',
      lineItems: ord1Items,
      itemCount: ord1Sum.itemCount,
      subtotal: ord1Sum.subtotal,
      deliveryFee: 0,
      packagingFee: 2,
      discountTotal: 0,
      total: Number((ord1Sum.subtotal + 2).toFixed(2)),
      saved: ord1Sum.retailSaved,
      deliverySlot: 'Today 14:00 - 21:00',
      paymentMethod: 'Hang Seng enJoy Card **** 8821',
      yuuPoints: Math.round(ord1Sum.subtotal / 10),
      stamps: Math.floor(ord1Sum.subtotal / 100),
      reviewed: false,
      refundCaseIds: [],
    },
    {
      id: 'WE26082602',
      createdAt: '2026-08-26 16:22',
      channel: 'online',
      title: 'Home delivery',
      fulfillmentMode: 'delivery',
      destination: DELIVERY_ADDRESSES[0].title,
      status: 'To Ship',
      statusTab: 'To Ship',
      lineItems: ord2Items,
      itemCount: ord2Sum.itemCount,
      subtotal: ord2Sum.subtotal,
      deliveryFee: 50,
      packagingFee: 2,
      discountTotal: 0,
      total: Number((ord2Sum.subtotal + 52).toFixed(2)),
      saved: ord2Sum.retailSaved,
      deliverySlot: 'Tomorrow 18:00 - 21:00',
      paymentMethod: 'AMEX Card (7833)',
      yuuPoints: Math.round((ord2Sum.subtotal + 52) / 10),
      stamps: Math.floor((ord2Sum.subtotal + 52) / 100),
      reviewed: false,
      refundCaseIds: [],
    },
    {
      id: 'WE26082403',
      createdAt: '2026-08-24 19:18',
      channel: 'online',
      title: 'Home delivery',
      fulfillmentMode: 'delivery',
      destination: DELIVERY_ADDRESSES[0].title,
      status: 'Completed',
      statusTab: 'To Review',
      lineItems: ord3Items,
      itemCount: ord3Sum.itemCount,
      subtotal: ord3Sum.subtotal,
      deliveryFee: 0,
      packagingFee: 2,
      discountTotal: 20,
      total: Number(Math.max(0, ord3Sum.subtotal + 2 - 20).toFixed(2)),
      saved: Number((ord3Sum.retailSaved + 20).toFixed(2)),
      deliverySlot: '24 Aug 18:00 - 21:00',
      paymentMethod: 'Hang Seng enJoy Card **** 8821',
      yuuPoints: Math.round(ord3Sum.subtotal / 10),
      stamps: Math.floor(ord3Sum.subtotal / 100),
      reviewed: false,
      refundCaseIds: [],
    },
    {
      id: 'WE26082104',
      createdAt: '2026-08-21 11:45',
      channel: 'online',
      title: 'Fresh Pre-Order',
      fulfillmentMode: 'click_and_collect',
      destination: PICKUP_STORES[2].name,
      status: 'Completed',
      statusTab: 'To Review',
      lineItems: ord4Items,
      itemCount: ord4Sum.itemCount,
      subtotal: ord4Sum.subtotal,
      deliveryFee: 0,
      packagingFee: 2,
      discountTotal: 0,
      total: Number((ord4Sum.subtotal + 2).toFixed(2)),
      saved: ord4Sum.retailSaved,
      deliverySlot: '21 Aug 15:00 - 18:00',
      paymentMethod: 'Visa **** 4029',
      yuuPoints: Math.round(ord4Sum.subtotal / 10),
      stamps: Math.floor(ord4Sum.subtotal / 100),
      reviewed: false,
      refundCaseIds: [historicalRefund.caseNumber],
    },
    {
      id: 'IN26082501',
      createdAt: '2026-08-25 18:42',
      channel: 'instore',
      title: 'Wellcome Superstore · Causeway Bay',
      fulfillmentMode: 'click_and_collect',
      destination: 'Wellcome Superstore · Causeway Bay',
      status: 'Completed',
      statusTab: 'To Review',
      lineItems: ord5Items,
      itemCount: ord5Sum.itemCount,
      subtotal: ord5Sum.subtotal,
      deliveryFee: 0,
      packagingFee: 0,
      discountTotal: 0,
      total: ord5Sum.subtotal,
      saved: ord5Sum.retailSaved,
      paymentMethod: 'Octopus · yuu ID Linked',
      yuuPoints: Math.round(ord5Sum.subtotal / 10),
      stamps: Math.floor(ord5Sum.subtotal / 100),
      reviewed: true,
      refundCaseIds: [],
    },
  ];

  return { orders, refunds: [historicalRefund] };
}

function buildAftersalesReadyOrder(): OrderRecord {
  const items = [
    makeLineItem('belena-shiraz', 1, { variantId: '6x750ml' }),
    makeLineItem('zespri-kiwi', 2),
    makeLineItem('fuji-apple', 2),
    makeLineItem('jumbo-blueberry', 1),
  ];
  const sum = summarizeLineItems(items);
  return {
    id: 'WE26082801',
    createdAt: '2026-08-28 15:30',
    channel: 'online',
    title: 'Home delivery',
    fulfillmentMode: 'delivery',
    destination: DELIVERY_ADDRESSES[0].title,
    status: 'Completed',
    statusTab: 'To Review',
    lineItems: items,
    itemCount: sum.itemCount,
    subtotal: sum.subtotal,
    deliveryFee: 0,
    packagingFee: 2,
    discountTotal: 0,
    total: Number((sum.subtotal + 2).toFixed(2)),
    saved: sum.retailSaved,
    deliverySlot: 'Today 12:00 - 15:00',
    paymentMethod: 'Hang Seng enJoy Card **** 8821',
    yuuPoints: Math.round(sum.subtotal / 10),
    stamps: Math.floor(sum.subtotal / 100),
    reviewed: false,
    refundCaseIds: [],
  };
}

// Cart totaling exactly $464.00 after promo -> $36 away from $500 free delivery
// ($240 wine case + ($120 beef + $80 ham) * 0.80 [2-for-20-off = $160] + $64 flash tea = $464.00)
const NEAR_FREE_CART_ITEMS: CartItem[] = [
  {
    key: 'belena-shiraz::6x750ml',
    productId: 'belena-shiraz',
    variantId: '6x750ml',
    qty: 1,
    selected: true,
    section: 'main',
  },
  {
    key: 'us-beef-blade::default',
    productId: 'us-beef-blade',
    qty: 2,
    selected: true,
    section: 'main',
  },
  {
    key: 'ferrarini-ham::default',
    productId: 'ferrarini-ham',
    qty: 1,
    selected: true,
    section: 'main',
  },
  {
    key: 'flash-tea::default',
    productId: 'flash-tea',
    qty: 8,
    selected: true,
    section: 'main',
  },
];

// Full-feature showcase cart for 'demo-cart' preset:
// - Unmet '2-for-20-off' (1x US Beef Blade -> "Add 1 more item to get 20% off")
// - Met 'buy2-30' mix & match (1x Zespri Kiwi + 1x Jumbo Blueberry -> $30 pair)
// - Free-gift wine row (Grant Burge Shiraz + Blueberry sample gift)
// - 3-item gourmet bundle row (A5 Wagyu + Shiraz + Emina Cheese -> Bundle save 15%)
// - Pre-order case section item (Nissin 30-pack case)
const DEMO_CART_ITEMS: CartItem[] = [
  {
    key: 'us-beef-blade::default',
    productId: 'us-beef-blade',
    qty: 1,
    selected: true,
    section: 'main',
  },
  {
    key: 'zespri-kiwi::default',
    productId: 'zespri-kiwi',
    qty: 1,
    selected: true,
    section: 'main',
  },
  {
    key: 'jumbo-blueberry::default',
    productId: 'jumbo-blueberry',
    qty: 1,
    selected: true,
    section: 'main',
  },
  {
    key: 'belena-shiraz::1lt',
    productId: 'belena-shiraz',
    variantId: '1lt',
    qty: 1,
    selected: true,
    section: 'main',
  },
  {
    key: 'wagyu-shiraz-dinner-bundle::default',
    productId: 'wagyu-shiraz-dinner-bundle',
    qty: 1,
    selected: true,
    section: 'main',
  },
  {
    key: 'nissin-case::default',
    productId: 'nissin-case',
    qty: 1,
    selected: false,
    section: 'preorder',
  },
];

const defaultData = buildDefaultOrdersAndRefunds();
const aftersalesLeadOrder = buildAftersalesReadyOrder();

export const SEED_PRESETS: Record<SeedPresetId, SeedSnapshot> = {
  default: {
    id: 'default',
    label: 'Default Member (Lucy · Empty Cart)',
    description:
      'Signed-in member Lucy (12,480 yuu pts) starting with a clean empty cart, 5 realistic orders, 1 refund record, and 4 in-store shopping list items.',
    authUser: LUCY_AUTH_USER,
    userProfile: LUCY_PROFILE,
    fulfillmentMode: 'delivery',
    selectedAddressId: DELIVERY_ADDRESSES[0].id,
    selectedStoreId: PICKUP_STORES[0].id,
    cartItems: [],
    coupons: HOME_COUPONS,
    appliedPromoCode: null,
    promoCodeDiscount: 0,
    wishlistIds: ['belena-shiraz', 'zespri-kiwi'],
    orders: defaultData.orders,
    refunds: defaultData.refunds,
    feedbacks: [],
    shoppingList: DEFAULT_SHOPPING_LIST,
    activeOrderId: defaultData.orders[0].id,
    activeRefundCaseNumber: defaultData.refunds[0].caseNumber,
  },
  'demo-cart': {
    id: 'demo-cart',
    label: 'Demo Cart (Multi-Buy & Bundle)',
    description:
      'Showcase cart with applied Buy 2 for $30 mix-and-match, 1-item unmet 2 for 20% off prompt, a free-gift wine row, and an A5 Wagyu 3-item bundle.',
    authUser: LUCY_AUTH_USER,
    userProfile: LUCY_PROFILE,
    fulfillmentMode: 'delivery',
    selectedAddressId: DELIVERY_ADDRESSES[0].id,
    selectedStoreId: PICKUP_STORES[0].id,
    cartItems: DEMO_CART_ITEMS,
    coupons: HOME_COUPONS,
    appliedPromoCode: null,
    promoCodeDiscount: 0,
    wishlistIds: ['belena-shiraz', 'zespri-kiwi', 'wagyu-ribeye-200g'],
    orders: defaultData.orders,
    refunds: defaultData.refunds,
    feedbacks: [],
    shoppingList: DEFAULT_SHOPPING_LIST,
    activeOrderId: defaultData.orders[0].id,
    activeRefundCaseNumber: defaultData.refunds[0].caseNumber,
  },
  'fresh-guest': {
    id: 'fresh-guest',
    label: 'Fresh Guest',
    description:
      'Signed-out guest with empty cart, no historical orders, and unclaimed coupons for onboarding & first-order flows.',
    authUser: null,
    userProfile: GUEST_PROFILE,
    fulfillmentMode: 'delivery',
    selectedAddressId: DELIVERY_ADDRESSES[0].id,
    selectedStoreId: PICKUP_STORES[0].id,
    cartItems: [],
    coupons: HOME_COUPONS.map((c) => ({ ...c, claimed: false })),
    appliedPromoCode: null,
    promoCodeDiscount: 0,
    wishlistIds: [],
    orders: [],
    refunds: [],
    feedbacks: [],
    shoppingList: [],
    activeOrderId: null,
    activeRefundCaseNumber: null,
  },
  'smart-tips-near-free': {
    id: 'smart-tips-near-free',
    label: 'Near Free Delivery ($464)',
    description:
      'Home Delivery cart at $464.00 — just $36 short of $500 free delivery, ideal for Smart Tips upsell demos.',
    authUser: LUCY_AUTH_USER,
    userProfile: LUCY_PROFILE,
    fulfillmentMode: 'delivery',
    selectedAddressId: DELIVERY_ADDRESSES[0].id,
    selectedStoreId: PICKUP_STORES[0].id,
    cartItems: NEAR_FREE_CART_ITEMS,
    coupons: HOME_COUPONS,
    appliedPromoCode: null,
    promoCodeDiscount: 0,
    wishlistIds: ['belena-shiraz'],
    orders: defaultData.orders,
    refunds: defaultData.refunds,
    feedbacks: [],
    shoppingList: DEFAULT_SHOPPING_LIST,
    activeOrderId: defaultData.orders[0].id,
    activeRefundCaseNumber: defaultData.refunds[0].caseNumber,
  },
  'aftersales-ready': {
    id: 'aftersales-ready',
    label: 'After-sales & Review Ready',
    description:
      'Leads with a freshly delivered mixed case order (wine + kiwi + Fuji apples + blueberry gift) ready for Refund or Feedback.',
    authUser: LUCY_AUTH_USER,
    userProfile: LUCY_PROFILE,
    fulfillmentMode: 'delivery',
    selectedAddressId: DELIVERY_ADDRESSES[0].id,
    selectedStoreId: PICKUP_STORES[0].id,
    cartItems: INITIAL_CART_ITEMS,
    coupons: HOME_COUPONS,
    appliedPromoCode: null,
    promoCodeDiscount: 0,
    wishlistIds: ['belena-shiraz', 'fuji-apple'],
    orders: [aftersalesLeadOrder, ...defaultData.orders.slice(0, 2)],
    refunds: defaultData.refunds,
    feedbacks: [],
    shoppingList: DEFAULT_SHOPPING_LIST,
    activeOrderId: aftersalesLeadOrder.id,
    activeRefundCaseNumber: defaultData.refunds[0].caseNumber,
  },
};

export function cloneSeedSnapshot(seedId: SeedPresetId): SeedSnapshot {
  const source = SEED_PRESETS[seedId] ?? SEED_PRESETS.default;
  return JSON.parse(JSON.stringify(source)) as SeedSnapshot;
}
