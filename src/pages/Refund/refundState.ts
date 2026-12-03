import type { OrderRecord, RefundProofPhoto } from '../../types';

export interface RefundItemDraft {
  id: string;
  lineKey: string;
  productId: string;
  name: string;
  subtitle?: string;
  image: string;
  unitPrice: number;
  originalPrice?: number;
  savedText?: string;
  qty: number;
  maxQty: number;
  selected: boolean;
  reason: string;
  issueDetails: string;
  photos: RefundProofPhoto[];
  gift?: {
    name: string;
    image: string;
    qty: number;
  };
}

export const REFUND_REASON_OPTIONS = [
  'Product issue › Damaged packaging',
  'Leaking after opening',
  'Wrong item delivered',
  'Expired or quality issue',
  'Missing item from parcel',
];

export const PHOTO_SWATCHES = [
  '#EFE4DD',
  '#E8EEF1',
  '#E9F2EA',
  '#F4ECEF',
  '#ECECF5',
  '#F5F0E4',
];

export function buildRefundDraftsFromOrder(order: OrderRecord): RefundItemDraft[] {
  const drafts: RefundItemDraft[] = [];
  for (const li of order.lineItems) {
    const remainingQty = Math.max(0, li.qty - (li.refundedQty ?? 0));
    if (remainingQty <= 0) continue;
    const unitSaved =
      li.originalPrice && li.originalPrice > li.unitPrice
        ? `Saved: $${((li.originalPrice - li.unitPrice) * remainingQty).toFixed(2)}`
        : undefined;
    drafts.push({
      id: li.key,
      lineKey: li.key,
      productId: li.productId,
      name: li.name,
      subtitle: li.shortSpec,
      image: li.image,
      unitPrice: li.unitPrice,
      originalPrice: li.originalPrice,
      savedText: unitSaved,
      qty: remainingQty,
      maxQty: remainingQty,
      selected: true,
      reason: REFUND_REASON_OPTIONS[0],
      issueDetails: 'Outer packaging arrived damaged during delivery.',
      photos: [{ id: `${li.key}-p1`, label: 'Photo 1', bg: PHOTO_SWATCHES[0] }],
      gift: li.giftItem ? { ...li.giftItem } : undefined,
    });
  }
  return drafts;
}
