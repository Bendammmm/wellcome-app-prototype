import type {
  CartItem,
  CartPromoEvaluation,
  EvaluatedPromoGroup,
  Product,
  PromoGroupId,
  PromoRule,
} from '../types';
import { PRODUCTS, getEffectiveItemMeta } from './catalog';

/**
 * Active storefront promo tags are converged to 2 standard forms:
 * - Type A (2-for-price): e.g. "Buy 2 for $30" / "Buy 2 for $100"
 * - Type B (percentage off): e.g. "20% Off" / "2 for 20% off" / "10% Off"
 * All `PromoGroupId` keys remain registered below for cart engine compatibility.
 */
export const PROMO_RULES: Record<PromoGroupId, PromoRule> = {
  '2-for-20-off': {
    id: '2-for-20-off',
    mechanic: 'percent_off_min_qty',
    tagLabel: '2 for 20% off',
    tagLabelTc: '買 2 件 8 折',
    minQty: 2,
    discountRate: 0.2,
    shortRuleEn: 'Mix & match any 2 eligible items for 20% off',
    shortRuleTc: '同區任選 2 件或以上即享 8 折優惠',
  },
  'buy2-30': {
    id: 'buy2-30',
    mechanic: 'fixed_pair_price',
    tagLabel: 'Buy 2 for $30',
    tagLabelTc: '任選 2 件 $30',
    minQty: 2,
    bundlePrice: 30,
    bundleSize: 2,
    shortRuleEn: 'Mix & match any 2 eligible items for $30',
    shortRuleTc: '同區任選每滿 2 件即享優惠價 $30',
  },
  '3-for-25-off': {
    id: '3-for-25-off',
    mechanic: 'percent_off_min_qty',
    tagLabel: '3 for 25% off',
    tagLabelTc: '買 3 件 75 折',
    minQty: 3,
    discountRate: 0.25,
    shortRuleEn: 'Mix & match any 3 eligible items for 25% off',
    shortRuleTc: '同區任選 3 件或以上即享 75 折優惠',
  },
  '10-off': {
    id: '10-off',
    mechanic: 'percent_off_min_qty',
    tagLabel: '10% off',
    tagLabelTc: '單件 9 折',
    minQty: 1,
    discountRate: 0.1,
    shortRuleEn: 'Instant 10% off on eligible items',
    shortRuleTc: '指定貨品單件即享 9 折優惠',
  },
  'bundle-wagyu-wine': {
    id: 'bundle-wagyu-wine',
    mechanic: 'bundle_percent_off',
    tagLabel: 'Bundle save 15%',
    tagLabelTc: '組合優惠 85 折',
    minQty: 1,
    discountRate: 0.15,
    shortRuleEn: 'Curated gourmet bundle saves 15%',
    shortRuleTc: '精選美饌美酒組合立享 85 折',
  },
};

export function getPromoRule(promoGroupId?: PromoGroupId): PromoRule | undefined {
  if (!promoGroupId) return undefined;
  return PROMO_RULES[promoGroupId];
}

export function getParticipatingProducts(promoGroupId: PromoGroupId): Product[] {
  return PRODUCTS.filter(
    (product) =>
      product.promoGroupId === promoGroupId &&
      !product.isOutOfStock &&
      product.badge !== 'Out of stock' &&
      product.badge !== 'Coming soon'
  );
}

function roundCurrency(value: number): number {
  return Number(Math.max(0, value).toFixed(2));
}

function buildGroupStatusCopy(
  rule: PromoRule,
  met: boolean,
  shortfallQty: number,
  savedAmount: number
): { statusTextEn: string; statusTextTc: string } {
  const savedFormatted = savedAmount.toFixed(2);

  switch (rule.id) {
    case '2-for-20-off': {
      if (met) {
        return {
          statusTextEn: `Offer applied, Saved: $${savedFormatted}`,
          statusTextTc: `已享 2 件 8 折，已省 $${savedFormatted}`,
        };
      }
      return {
        statusTextEn:
          shortfallQty === 1
            ? 'Add 1 more item to get 20% off'
            : `Add ${shortfallQty} more items to get 20% off`,
        statusTextTc: `再買 ${shortfallQty} 件即享 8 折`,
      };
    }

    case 'buy2-30': {
      if (met) {
        return {
          statusTextEn: `Offer applied, Saved: $${savedFormatted}`,
          statusTextTc: `已享 2 件 $30，已省 $${savedFormatted}`,
        };
      }
      return {
        statusTextEn:
          shortfallQty === 1
            ? 'Add 1 more item for Buy 2 for $30'
            : `Add ${shortfallQty} items for Buy 2 for $30`,
        statusTextTc:
          shortfallQty === 1
            ? '再買 1 件即享 $30 優惠'
            : '任選 2 件即享 $30 優惠',
      };
    }

    case '3-for-25-off': {
      if (met) {
        return {
          statusTextEn: `Offer applied, Saved: $${savedFormatted}`,
          statusTextTc: `已享 3 件 75 折，已省 $${savedFormatted}`,
        };
      }
      return {
        statusTextEn: `Add ${shortfallQty} more ${
          shortfallQty === 1 ? 'item' : 'items'
        } to get 25% off`,
        statusTextTc: `再買 ${shortfallQty} 件即享 75 折`,
      };
    }

    case '10-off': {
      if (met) {
        return {
          statusTextEn: `Offer applied, Saved: $${savedFormatted}`,
          statusTextTc: `已享 9 折優惠，已省 $${savedFormatted}`,
        };
      }
      return {
        statusTextEn: 'Select item to get 10% off',
        statusTextTc: '勾選商品即享 9 折',
      };
    }

    case 'bundle-wagyu-wine': {
      if (met) {
        return {
          statusTextEn: `Offer applied, Saved: $${savedFormatted}`,
          statusTextTc: `已享組合 85 折，已省 $${savedFormatted}`,
        };
      }
      return {
        statusTextEn: 'Select bundle to save 15%',
        statusTextTc: '勾選組合即享 85 折',
      };
    }
  }
}

/**
 * Deterministically evaluates all multi-buy, mix-and-match, single-item discount,
 * and bundle rules across cart items in cart display order.
 *
 * Supports both:
 * 1. Single SKU with `qty >= minQty` (e.g. 2x US Beef Blade)
 * 2. Cross-SKU mix & match within the same `promoGroupId` (e.g. 1x US Beef Blade + 1x Emina Cheese)
 */
export function evaluateCartPromotions(cartItems: CartItem[]): CartPromoEvaluation {
  const activeCartItems = cartItems.filter((item) => item.qty > 0);
  const lineSavingsByKey: Record<string, number> = {};

  interface DraftBucket {
    key: string;
    promoGroupId?: PromoGroupId;
    items: CartItem[];
  }

  const orderedBuckets: DraftBucket[] = [];
  const promoBucketMap = new Map<string, DraftBucket>();

  for (const item of activeCartItems) {
    lineSavingsByKey[item.key] = 0;
    const meta = getEffectiveItemMeta(item.productId, item.variantId);
    const promoId = meta.product.promoGroupId;

    if (promoId && PROMO_RULES[promoId]) {
      const bucketKey = `promo-${item.section}-${promoId}`;
      let existing = promoBucketMap.get(bucketKey);
      if (!existing) {
        existing = {
          key: bucketKey,
          promoGroupId: promoId,
          items: [],
        };
        promoBucketMap.set(bucketKey, existing);
        orderedBuckets.push(existing);
      }
      existing.items.push(item);
    } else {
      orderedBuckets.push({
        key: item.key,
        items: [item],
      });
    }
  }

  let totalPromoDiscount = 0;
  const groups: EvaluatedPromoGroup[] = [];

  for (const bucket of orderedBuckets) {
    const totalQty = bucket.items.reduce((sum, i) => sum + i.qty, 0);
    const selectedItems = bucket.items.filter((i) => i.selected && i.qty > 0);
    const selectedQty = selectedItems.reduce((sum, i) => sum + i.qty, 0);
    const rawSubtotal = roundCurrency(
      selectedItems.reduce((sum, i) => {
        const meta = getEffectiveItemMeta(i.productId, i.variantId);
        return sum + meta.price * i.qty;
      }, 0)
    );

    if (!bucket.promoGroupId) {
      groups.push({
        key: bucket.key,
        promoGroupId: undefined,
        met: false,
        shortfallQty: 0,
        selectedQty,
        totalQty,
        rawSubtotal,
        savedAmount: 0,
        statusTextEn: '',
        statusTextTc: '',
        items: bucket.items,
      });
      continue;
    }

    const rule = PROMO_RULES[bucket.promoGroupId];
    let savedAmount = 0;
    let met = false;

    if (
      (rule.mechanic === 'percent_off_min_qty' ||
        rule.mechanic === 'bundle_percent_off') &&
      rule.discountRate !== undefined
    ) {
      met = selectedQty >= rule.minQty;
      if (met) {
        for (const item of selectedItems) {
          const meta = getEffectiveItemMeta(item.productId, item.variantId);
          const lineRaw = meta.price * item.qty;
          const lineSave = roundCurrency(lineRaw * rule.discountRate);
          lineSavingsByKey[item.key] = roundCurrency(
            (lineSavingsByKey[item.key] ?? 0) + lineSave
          );
          savedAmount = roundCurrency(savedAmount + lineSave);
        }
      }
    } else if (
      rule.mechanic === 'fixed_pair_price' &&
      rule.bundlePrice !== undefined &&
      rule.bundleSize !== undefined
    ) {
      const bundleSize = rule.bundleSize;
      const bundlePrice = rule.bundlePrice;

      if (selectedQty >= rule.minQty) {
        // Expand selected items into individual units sorted highest-to-lowest price
        // so cross-SKU mix-and-match pairs maximize customer savings deterministically.
        const units: { key: string; unitPrice: number }[] = [];
        for (const item of selectedItems) {
          const meta = getEffectiveItemMeta(item.productId, item.variantId);
          for (let q = 0; q < item.qty; q += 1) {
            units.push({ key: item.key, unitPrice: meta.price });
          }
        }
        units.sort((a, b) => b.unitPrice - a.unitPrice);

        const bundleCount = Math.floor(units.length / bundleSize);
        for (let b = 0; b < bundleCount; b += 1) {
          const slice = units.slice(b * bundleSize, (b + 1) * bundleSize);
          const sliceRaw = slice.reduce((sum, u) => sum + u.unitPrice, 0);
          const sliceSaving = roundCurrency(Math.max(0, sliceRaw - bundlePrice));
          if (sliceSaving <= 0 || sliceRaw <= 0) continue;

          let allocated = 0;
          slice.forEach((unit, idx) => {
            const share =
              idx === slice.length - 1
                ? roundCurrency(sliceSaving - allocated)
                : roundCurrency((sliceSaving * unit.unitPrice) / sliceRaw);
            allocated = roundCurrency(allocated + share);
            lineSavingsByKey[unit.key] = roundCurrency(
              (lineSavingsByKey[unit.key] ?? 0) + share
            );
          });
          savedAmount = roundCurrency(savedAmount + sliceSaving);
        }
        met = bundleCount > 0;
      }
    }

    const shortfallQty = met ? 0 : Math.max(1, rule.minQty - selectedQty);
    const { statusTextEn, statusTextTc } = buildGroupStatusCopy(
      rule,
      met,
      shortfallQty,
      savedAmount
    );

    totalPromoDiscount = roundCurrency(totalPromoDiscount + savedAmount);

    groups.push({
      key: bucket.key,
      promoGroupId: rule.id,
      tagLabel: rule.tagLabel,
      tagLabelTc: rule.tagLabelTc,
      met,
      shortfallQty,
      selectedQty,
      totalQty,
      rawSubtotal,
      savedAmount,
      statusTextEn,
      statusTextTc,
      items: bucket.items,
    });
  }

  return {
    groups,
    lineSavingsByKey,
    totalPromoDiscount,
  };
}
