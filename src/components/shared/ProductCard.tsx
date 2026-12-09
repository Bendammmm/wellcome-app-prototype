import React from 'react';
import type { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';
import { BrandIcon } from './BrandIcon';
import { PriceBlock } from './PriceBlock';
import { ProductAddControl } from './ProductAddControl';
import {
  ProductBadge,
  type ProductBadgeType,
  resolveProductBadgeSpec,
} from './ProductBadge';
import { PromoTag } from './PromoTag';
import { getRealisticSoldText } from '../../data/catalog';
import { tc } from '../../i18n/mpTc';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'compact' | 'waterfall' | 'row';
  showNewBadge?: boolean;
  /** Optional explicit badge override (any of the 8 ProductBadgeType values, 'Signature', 'Coming soon', or 'Out of stock') */
  badge?: ProductBadgeType | string;
  badgePosition?: 'top-right' | 'top-left';
  /** Controls the `4.8 ★ (1,932)` score row; defaults to true on `grid` when `product.highlights?.rating` exists */
  showRating?: boolean;
  actionSlot?: React.ReactNode;
  className?: string;
  onCardClick?: (product: Product) => void;
}

/**
 * 1:1 implementation of Wellcome Component Library `product card` (486:55467) & `price info` (490:55771),
 * tokenized across WE (rounded 8px + SemiBold 600 title + compact bottom-right red `+`)
 * and MP (0px architectural sharp + Regular 400 title + stacked 32px `+ Add` / `♡ Favorite`).
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'grid',
  showNewBadge = false,
  badge: badgeProp,
  badgePosition = 'top-right',
  showRating,
  actionSlot,
  className = '',
  onCardClick,
}) => {
  const navigate = useAppStore((s) => s.navigate);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const showToast = useAppStore((s) => s.showToast);

  const { brand, lang } = useEffectiveViewport();
  const isMp = brand === 'mp';
  const isTc = lang === 'tc';

  const rawBadge =
    badgeProp ??
    (product.badge as string | undefined) ??
    (showNewBadge ? 'New' : undefined);
  const normalizedBadge = rawBadge?.trim().toLowerCase();

  const isOutOfStock = Boolean(
    product.isOutOfStock || normalizedBadge === 'out of stock'
  );
  const isComingSoon = !isOutOfStock && normalizedBadge === 'coming soon';
  const standardBadgeSpec =
    !isOutOfStock && !isComingSoon ? resolveProductBadgeSpec(rawBadge) : null;

  const isFavorited = wishlistIds.includes(product.id);
  const shouldShowRating =
    (showRating ?? variant === 'grid') && Boolean(product.highlights?.rating);

  const handleOpen = () => {
    if (onCardClick) {
      onCardClick(product);
    } else {
      navigate('pdp', product.id);
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
    showToast(
      isFavorited
        ? isTc
          ? '已取消收藏'
          : 'Removed from favorites'
        : isTc
          ? '已加入收藏，到貨將通知你'
          : 'Added to favorites'
    );
  };

  if (variant === 'row') {
    return (
      <div
        onClick={handleOpen}
        className={`flex items-center gap-2.5 py-2 px-2.5 bg-card rounded-card cursor-pointer active:bg-[#FAFAFA] transition-colors ${className}`}
      >
        <div className="relative w-[40px] h-[40px] rounded-sm-token bg-card flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-contain ${isOutOfStock ? 'opacity-55' : ''}`}
            loading="lazy"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] leading-[16px] font-product-name text-[var(--color-text-primary)] line-clamp-2">
            {tc(product.name, isTc)}
          </p>
        </div>
        <div className="relative flex items-center gap-1.5 shrink-0">
          <PriceBlock
            price={product.price}
            originalPrice={product.originalPrice}
            size="sm"
            alignColumns
          />
          <ProductAddControl
            productId={product.id}
            disabled={isOutOfStock || isComingSoon}
          />
        </div>
      </div>
    );
  }

  const isCompact = variant === 'compact';
  const isWaterfall = variant === 'waterfall';

  const cornerPosClass =
    badgePosition === 'top-left'
      ? isMp
        ? 'top-0 left-0'
        : 'top-[4px] left-[4px]'
      : isMp
        ? 'top-0 right-0'
        : 'top-[4px] right-[4px]';

  return (
    <div
      onClick={handleOpen}
      className={`bg-card rounded-card flex flex-col overflow-hidden relative cursor-pointer ${
        isCompact ? '' : 'shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
      } active:scale-[0.99] transition-transform ${className}`}
    >
      {/* Square Product Image (full-bleed edge-to-edge) */}
      <div className="w-full aspect-square relative rounded-sm-token bg-card flex items-center justify-center overflow-hidden shrink-0">
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-contain transition-opacity ${
            isOutOfStock ? 'opacity-55' : ''
          }`}
          loading="lazy"
        />

        {/* Standard 8-type Product Badge */}
        {standardBadgeSpec && rawBadge && (
          <div className={`absolute ${cornerPosClass} z-10`}>
            <ProductBadge type={rawBadge} />
          </div>
        )}

        {/* Coming Soon top 24px warm notice strip */}
        {isComingSoon && (
          <div className="absolute inset-x-0 top-0 z-10 h-[24px] bg-[#FFFCF4] text-[#B37E14] text-[10px] leading-[14px] font-medium flex items-center justify-center px-2 select-none">
            {isTc ? '即將登場' : 'Coming soon'}
          </div>
        )}

        {/* Out of Stock semi-transparent overlay + centered pill */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-10 bg-white/35 flex items-center justify-center px-2 select-none">
            <span className="h-[24px] px-[8px] rounded-full bg-black/45 text-white text-[10px] leading-[14px] font-medium inline-flex items-center justify-center whitespace-nowrap">
              {tc('Out of stock', isTc)}
            </span>
          </div>
        )}
      </div>

      {/* Product Info Container */}
      <div className="flex flex-col flex-1 w-full">
        <div
          className={`flex flex-col gap-[4px] px-[8px] pt-[4px] pb-[4px] w-full shrink-0 ${
            isWaterfall
              ? ''
              : isCompact
                ? 'h-[80px] overflow-hidden'
                : 'min-h-[86px]'
          }`}
        >
          <div className="flex flex-col gap-[2px] w-full">
            <p
              className={`font-product-name text-[var(--color-text-primary)] line-clamp-2 ${
                isCompact
                  ? 'text-[12px] leading-[16px]'
                  : 'text-[14px] leading-[20px]'
              }`}
            >
              {tc(product.name, isTc)}
            </p>

            {shouldShowRating && product.highlights?.rating && (
              <div className="flex items-center gap-[3px] text-[11px] leading-[16px] whitespace-nowrap">
                <span className="font-medium text-[var(--color-text-primary)] tabular-nums">
                  {product.highlights.rating}
                </span>
                <BrandIcon name="star-solid" size={11} color="#F5A623" />
                {product.highlights.reviewCount && (
                  <span className="text-[var(--color-text-placeholder)] tabular-nums">
                    ({product.highlights.reviewCount})
                  </span>
                )}
              </div>
            )}

            {product.soldText && (
              <span className="text-[12px] leading-[16px] text-[var(--color-text-muted)] whitespace-nowrap">
                {tc(getRealisticSoldText(product.id), isTc)}
              </span>
            )}
          </div>

          {product.promoTags && product.promoTags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {product.promoTags.slice(0, 1).map((tag) => (
                <PromoTag key={tag} label={tag} />
              ))}
            </div>
          )}
        </div>

        {/* Price Footer: MP uses stacked Price + full-width 32px "+ Add" (or "♡ Favorite" when Coming soon); WE uses bottom-right red "+" */}
        {isMp ? (
          <div
            className={`flex flex-col justify-end gap-[6px] pt-[8px] pb-[8px] px-[8px] w-full shrink-0 ${
              isWaterfall ? '' : 'mt-auto'
            }`}
          >
            <PriceBlock
              price={product.price}
              originalPrice={product.originalPrice}
              unitPriceText={product.unitPriceText}
              size={isCompact ? 'sm' : 'md'}
            />
            {isComingSoon ? (
              <button
                type="button"
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                onClick={handleToggleFavorite}
                className="w-full h-[32px] rounded-btn border text-[12px] font-medium inline-flex items-center justify-center gap-1.5 active:opacity-80 transition-colors"
                style={{
                  borderColor: 'var(--color-brand-primary)',
                  color: 'var(--color-brand-primary)',
                  backgroundColor: isFavorited
                    ? 'var(--color-brand-50)'
                    : 'var(--color-surface-card)',
                }}
              >
                <BrandIcon
                  name={isFavorited ? 'heart-solid' : 'heart-outline'}
                  size={14}
                  color="var(--color-brand-primary)"
                />
                <span>
                  {isFavorited
                    ? isTc
                      ? '已收藏'
                      : 'Favorited'
                    : isTc
                      ? '收藏'
                      : 'Favorite'}
                </span>
              </button>
            ) : (
              <ProductAddControl
                productId={product.id}
                disabled={isOutOfStock}
                fullWidth
              />
            )}
          </div>
        ) : (
          <div
            className={`relative flex items-end pb-[4px] pl-[8px] pr-[4px] w-full shrink-0 ${
              isWaterfall ? 'min-h-[36px]' : 'mt-auto h-[46px]'
            }`}
          >
            <div className="flex flex-col items-start justify-end py-[4px] pr-[36px] min-w-0">
              <PriceBlock
                price={product.price}
                originalPrice={product.originalPrice}
                unitPriceText={product.unitPriceText}
                size={isCompact ? 'sm' : 'md'}
              />
            </div>

            {actionSlot ? (
              <div className="absolute bottom-[4px] right-[4px] z-10">{actionSlot}</div>
            ) : isComingSoon ? (
              <button
                type="button"
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                onClick={handleToggleFavorite}
                className="absolute bottom-[4px] right-[4px] z-10 w-[32px] h-[32px] rounded-btn inline-flex items-center justify-center shrink-0 active:scale-90 transition-transform"
              >
                <span
                  className="w-[24px] h-[24px] rounded-sm-token border inline-flex items-center justify-center"
                  style={{
                    borderColor: 'var(--color-brand-primary)',
                    backgroundColor: isFavorited
                      ? 'var(--color-brand-50)'
                      : 'var(--color-surface-card)',
                  }}
                >
                  <BrandIcon
                    name={isFavorited ? 'heart-solid' : 'heart-outline'}
                    size={13}
                    color="var(--color-brand-primary)"
                  />
                </span>
              </button>
            ) : (
              <ProductAddControl
                productId={product.id}
                disabled={isOutOfStock}
                className="absolute bottom-[4px] right-[4px] z-10"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
