import React from 'react';
import type { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';
import { PriceBlock } from './PriceBlock';
import { PromoTag } from './PromoTag';
import { ProductAddControl } from './ProductAddControl';
import { getRealisticSoldText } from '../../data/catalog';
import { tc } from '../../i18n/mpTc';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'compact' | 'waterfall' | 'row';
  showNewBadge?: boolean;
  actionSlot?: React.ReactNode;
  className?: string;
  onCardClick?: (product: Product) => void;
}

/**
 * 1:1 implementation of Wellcome Component Library `product card` (486:55467) & `price info` (490:55771),
 * tokenized across WE (rounded 8px + compact bottom-right red `+`) and MP (0px architectural sharp + stacked `+ Add`).
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = 'grid',
  showNewBadge = false,
  actionSlot,
  className = '',
  onCardClick,
}) => {
  const navigate = useAppStore((s) => s.navigate);
  const { brand, lang } = useEffectiveViewport();
  const isMp = brand === 'mp';
  const isTc = lang === 'tc';

  const handleOpen = () => {
    if (onCardClick) {
      onCardClick(product);
    } else {
      navigate('pdp', product.id);
    }
  };

  if (variant === 'row') {
    return (
      <div
        onClick={handleOpen}
        className={`flex items-center gap-2.5 py-2 px-2.5 bg-card rounded-card cursor-pointer active:bg-[#FAFAFA] transition-colors ${className}`}
      >
        <div className="w-[40px] h-[40px] rounded-sm-token bg-card flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain"
            loading="lazy"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] leading-[16px] font-medium text-[var(--color-text-primary)] line-clamp-2">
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
          <ProductAddControl productId={product.id} disabled={product.isOutOfStock} />
        </div>
      </div>
    );
  }

  const isCompact = variant === 'compact';
  const isWaterfall = variant === 'waterfall';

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
          className="w-full h-full object-contain"
          loading="lazy"
        />
        {showNewBadge && (
          <div className="absolute top-[4px] right-[4px] z-10">
            <PromoTag label="New" variant="new" />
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
                : 'h-[86px] overflow-hidden'
          }`}
        >
          <div className="flex flex-col gap-[2px] w-full">
            <p
              className={`font-normal text-[var(--color-text-primary)] line-clamp-2 ${
                isCompact
                  ? 'text-[12px] leading-[16px]'
                  : 'text-[14px] leading-[20px]'
              }`}
            >
              {tc(product.name, isTc)}
            </p>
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

        {/* Price Footer: MP uses stacked Price + full-width "+ Add" button; WE uses bottom-right red "+" */}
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
            <ProductAddControl
              productId={product.id}
              disabled={product.isOutOfStock}
              fullWidth
            />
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
            ) : (
              <ProductAddControl
                productId={product.id}
                disabled={product.isOutOfStock}
                className="absolute bottom-[4px] right-[4px] z-10"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
