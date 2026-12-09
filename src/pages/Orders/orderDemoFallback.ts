import { getEffectiveItemMeta } from '../../data/catalog';
import type { OrderLineItem, OrderRecord } from '../../types';

function buildFallbackLine(productId: string, qty: number): OrderLineItem {
  const meta = getEffectiveItemMeta(productId);
  return {
    key: `${productId}::default`,
    productId,
    name: meta.title,
    shortSpec: meta.product.shortSpec,
    image: meta.image,
    unitPrice: meta.price,
    originalPrice: meta.originalPrice,
    qty,
    refundedQty: 0,
    refundStatus: 'none',
  };
}

const FALLBACK_INSTORE_ITEMS: OrderLineItem[] = [
  buildFallbackLine('fuji-apple', 2),
  buildFallbackLine('jumbo-blueberry', 1),
  buildFallbackLine('nissin-bowl', 2),
];

const FALLBACK_INSTORE_SUBTOTAL = Number(
  FALLBACK_INSTORE_ITEMS.reduce((sum, li) => sum + li.unitPrice * li.qty, 0).toFixed(2)
);

const FALLBACK_INSTORE_SAVED = Number(
  Math.max(
    0,
    FALLBACK_INSTORE_ITEMS.reduce(
      (sum, li) => sum + ((li.originalPrice ?? li.unitPrice) - li.unitPrice) * li.qty,
      0
    )
  ).toFixed(2)
);

export const FALLBACK_INSTORE_ORDER: OrderRecord = {
  id: 'IN26082501',
  createdAt: '2026-08-25 18:42',
  channel: 'instore',
  title: 'Wellcome Superstore · Causeway Bay',
  fulfillmentMode: 'click_and_collect',
  destination: 'Wellcome Superstore · Causeway Bay',
  status: 'Completed',
  statusTab: 'To Review',
  lineItems: FALLBACK_INSTORE_ITEMS,
  itemCount: 5,
  subtotal: FALLBACK_INSTORE_SUBTOTAL,
  deliveryFee: 0,
  packagingFee: 0,
  discountTotal: 0,
  total: FALLBACK_INSTORE_SUBTOTAL,
  saved: FALLBACK_INSTORE_SAVED,
  paymentMethod: 'Octopus · yuu ID Linked',
  yuuPoints: Math.round(FALLBACK_INSTORE_SUBTOTAL / 10),
  stamps: Math.floor(FALLBACK_INSTORE_SUBTOTAL / 100),
  reviewed: false,
  refundCaseIds: [],
};

/**
 * Ensures all 4 Figma Order variants (Active Delivery, Active Click & Collect,
 * Delivery Completed, Offline In-Store) are reachable whenever the user has orders
 * (preserving the empty list on `fresh-guest`).
 */
export function getOrdersWithOfflineFallback(orders: OrderRecord[]): OrderRecord[] {
  if (orders.length === 0) return orders;
  if (orders.some((o) => o.channel === 'instore')) return orders;
  return [...orders, FALLBACK_INSTORE_ORDER];
}
