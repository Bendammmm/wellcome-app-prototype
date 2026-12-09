/**
 * Full-site Hong Kong idiomatic Traditional Chinese (香港繁體中文) i18n engine
 * serving both Wellcome (惠康) and Market Place (Market Place).
 *
 * - Keeps `tc(text, isTc)` 100% backward-compatible for shared components & existing callers.
 * - Exports `useI18n()` hook reading `lang` & `brand` from `useEffectiveViewport()` (SplitCompareStage-safe).
 * - Ad banner decorative English artwork headlines remain untranslated by design.
 */
import { useEffectiveViewport } from '../components/director/ViewportContext';
import { COMMON_TC } from './dictionaries/common';
import { CATALOG_TC } from './dictionaries/catalog';
import { FLOWS_TC } from './dictionaries/flows';

const EXACT_TC: Record<string, string> = {
  ...COMMON_TC,
  ...CATALOG_TC,
  ...FLOWS_TC,
};

/**
 * Translate an English UI string into HK Traditional Chinese when `isTc` is true.
 * Handles exact dictionary lookups plus common dynamic patterns.
 */
export function tc(text: string | undefined, isTc: boolean): string {
  if (!text) return '';
  if (!isTc) return text;

  const trimmed = text.trim();
  if (EXACT_TC[trimmed]) return EXACT_TC[trimmed];

  // Dynamic patterns:
  // "2k sold" / "3.5k sold" / "10k+ sold" / "128 sold"
  const soldMatch = trimmed.match(/^([0-9.]+k?\+?)\s+sold$/i);
  if (soldMatch) return `已售 ${soldMatch[1]}`;

  // "Saved $20.00" / "Saved: $66.10"
  const savedMatch = trimmed.match(/^Saved:?\s*\$([0-9.]+)$/i);
  if (savedMatch) return `已慳 $${savedMatch[1]}`;

  // "$100/Bottle"
  const bottleMatch = trimmed.match(/^\$([0-9.]+)\/Bottle$/i);
  if (bottleMatch) return `$${bottleMatch[1]}/支`;

  // "Includes delivery fee $50"
  const feeMatch = trimmed.match(/^Includes delivery fee\s*\$([0-9.]+)$/i);
  if (feeMatch) return `含運費 $${feeMatch[1]}`;

  // "Offer applied, Saved: $440.00"
  const offerSavedMatch = trimmed.match(/^Offer applied,\s*Saved:\s*\$([0-9.]+)$/i);
  if (offerSavedMatch) return `已享優惠，慳 $${offerSavedMatch[1]}`;

  // "X options"
  const optMatch = trimmed.match(/^(\d+)\s+options?$/i);
  if (optMatch) return `${optMatch[1]} 個規格`;

  // "off on $100"
  const offOnMatch = trimmed.match(/^off on \$([0-9.]+)$/i);
  if (offOnMatch) return `滿 $${offOnMatch[1]} 適用`;

  // "5 items" / "1 item"
  const itemsMatch = trimmed.match(/^(\d+)\s+items?$/i);
  if (itemsMatch) return `${itemsMatch[1]} 件貨品`;

  // "Qty: 2"
  const qtyMatch = trimmed.match(/^Qty:\s*(\d+)$/i);
  if (qtyMatch) return `數量：${qtyMatch[1]}`;

  // "Photo 1"
  const photoMatch = trimmed.match(/^Photo\s+(\d+)$/i);
  if (photoMatch) return `相片 ${photoMatch[1]}`;

  // "Order #WE26082701"
  const orderHashMatch = trimmed.match(/^Order #([A-Z0-9-]+)$/i);
  if (orderHashMatch) return `訂單 #${orderHashMatch[1]}`;

  // "100m away" / "102m away"
  const awayMatch = trimmed.match(/^([0-9.]+k?m)\s+away$/i);
  if (awayMatch) return `距離 ${awayMatch[1]}`;

  // "HK$10.00 returned"
  const returnedMatch = trimmed.match(/^HK\$([0-9.]+)\s+returned$/i);
  if (returnedMatch) return `已退回 HK$${returnedMatch[1]}`;

  // "to Smiling Plaza" / "· Lok Ma Chau Store"
  const toPlaceMatch = trimmed.match(/^to\s+(.+)$/i);
  if (toPlaceMatch) return `至 ${tc(toPlaceMatch[1], true)}`;

  const dotPlaceMatch = trimmed.match(/^·\s*(.+)$/);
  if (dotPlaceMatch) return `· ${tc(dotPlaceMatch[1], true)}`;

  // "Add to Cart (5)"
  const addCartCountMatch = trimmed.match(/^Add to Cart\s*\((\d+)\)$/i);
  if (addCartCountMatch) return `加入購物車 (${addCartCountMatch[1]})`;

  // "Selected: 5"
  const selectedCountMatch = trimmed.match(/^Selected:\s*(\d+)$/i);
  if (selectedCountMatch) return `已選：${selectedCountMatch[1]}`;

  // "Pick up at Lok Ma Chau"
  const pickUpAtMatch = trimmed.match(/^Pick up at\s+(.+)$/i);
  if (pickUpAtMatch) return `自取分店：${tc(pickUpAtMatch[1], true)}`;

  // "Add N more item(s) to get X% off"
  const addMorePctMatch = trimmed.match(/^Add\s+(\d+)\s+more\s+items?\s+to\s+get\s+(\d+)%\s+off$/i);
  if (addMorePctMatch) {
    const pct = Number(addMorePctMatch[2]);
    const fold = pct === 20 ? '8' : pct === 25 ? '75' : pct === 10 ? '9' : pct === 15 ? '85' : `${100 - pct}`;
    return `再買 ${addMorePctMatch[1]} 件即享 ${fold} 折`;
  }

  // "Add N (more) item(s) for Buy 2 for $30"
  const addMoreBuy2Match = trimmed.match(/^Add\s+(\d+)\s+(?:more\s+)?items?\s+for\s+Buy\s+2\s+for\s+\$(\d+)$/i);
  if (addMoreBuy2Match) {
    return `再買 ${addMoreBuy2Match[1]} 件即享 $${addMoreBuy2Match[2]} 優惠`;
  }

  return text;
}

/**
 * Convenience React Hook for all pages:
 * Reads `lang` and `brand` from `useEffectiveViewport()` (scoped to the enclosing
 * SplitCompareStage pane when comparing, falling back to `useAppStore`) and provides
 * `t(enText, tcOverride?)`.
 */
export function useI18n() {
  const { lang, brand } = useEffectiveViewport();
  const isTc = lang === 'tc';
  const isMp = brand === 'mp';
  const brandName = isMp ? 'Market Place' : isTc ? '惠康' : 'Wellcome';

  const t = (enText: string | undefined, tcOverride?: string): string => {
    if (!enText && !tcOverride) return '';
    if (isTc && tcOverride !== undefined) return tcOverride;
    return tc(enText, isTc);
  };

  return { lang, isTc, brand, isMp, brandName, t };
}
