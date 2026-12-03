import React from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { ProductCard } from '../../components/shared/ProductCard';
import { PRODUCTS, getProductById } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import type { Product } from '../../types';
import { useI18n } from '../../i18n';

const HISTORY_PRODUCT_IDS = [
  'belena-shiraz',
  'bin-180-wine',
  'nissin-bowl',
  'jumbo-blueberry',
  'fuji-apple',
  'zespri-kiwi',
];

export const ShoppingListPage: React.FC = () => {
  const { isTc, t } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const showToast = useAppStore((s) => s.showToast);
  const shoppingList = useAppStore((s) => s.shoppingList);
  const toggleShoppingListItem = useAppStore((s) => s.toggleShoppingListItem);
  const setShoppingListItemQty = useAppStore((s) => s.setShoppingListItemQty);
  const addProductToShoppingList = useAppStore((s) => s.addProductToShoppingList);
  const moveCheckedShoppingListToCart = useAppStore((s) => s.moveCheckedShoppingListToCart);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);

  const historyProducts = HISTORY_PRODUCT_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is Product => Boolean(p));

  const checkedCount = shoppingList.filter((i) => i.checked).length;

  const handleAddFromHistory = (prod: Product) => {
    addProductToShoppingList(prod.id, 1);
  };

  const handleMoveCheckedToCart = () => {
    const moved = moveCheckedShoppingListToCart();
    if (moved > 0) {
      navigate('cart');
    }
  };

  const handleConfirm = () => {
    showToast(
      isTc
        ? `已儲存購物清單（已勾選 ${checkedCount}/${shoppingList.length} 件貨品）`
        : `Shopping list saved (${checkedCount}/${shoppingList.length} items checked)`
    );
    navigate('in-store');
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[104px] flex flex-col gap-[8px]">
      {/* Top White Navigation Bar */}
      <header className="sticky top-0 z-20 bg-card pt-[env(safe-area-inset-top)] border-b border-[#F2F2F2]">
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            aria-label="Go back"
            onClick={goBack}
            className="w-[36px] h-[36px] flex items-center justify-center rounded-full active:bg-subtle shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>
          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold font-heading text-heading truncate">
            {t('Shopping List')}
          </h1>
          <div className="w-[36px] h-[36px] shrink-0" />
        </div>
      </header>

      {/* Checklist Items Container */}
      <section className="bg-card px-[16px]">
        {shoppingList.length === 0 ? (
          <div className="py-[28px] text-center space-y-[6px]">
            <p className="text-[14px] font-semibold text-[#1A1A1A]">
              {t('Your shopping list is empty')}
            </p>
            <p className="text-[12px] text-[#666666]">
              {t('Tap any product from Shopping history below to add it here.')}
            </p>
          </div>
        ) : (
          shoppingList.map((item, idx) => {
            const product = getProductById(item.productId);
            const [priceInt, decRaw] = product.price.toFixed(2).split('.');
            const originalPriceStr = product.originalPrice
              ? `$${product.originalPrice.toFixed(2)}`
              : undefined;
            const isLast = idx === shoppingList.length - 1;

            return (
              <div
                key={item.id}
                className={`py-[12px] ${!isLast ? 'border-b border-[#EEEEEE]' : ''}`}
              >
                <div className="flex items-start gap-[8px] py-[8px]">
                  {/* Product Thumbnail 76x76 */}
                  <button
                    type="button"
                    onClick={() => navigate('pdp', product.id)}
                    className="w-[76px] h-[76px] rounded-sm-token bg-white overflow-hidden shrink-0"
                  >
                    <img
                      src={product.image}
                      alt={t(product.name)}
                      className={`w-full h-full object-contain transition-opacity ${
                        item.checked ? 'opacity-65' : 'opacity-100'
                      }`}
                    />
                  </button>

                  {/* Product Name + Price + Qty */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[76px] gap-[8px]">
                    <p
                      onClick={() => navigate('pdp', product.id)}
                      className={`text-[14px] leading-[20px] font-normal cursor-pointer ${
                        item.checked ? 'text-[#A8A8A8]' : 'text-[#1A1A1A]'
                      }`}
                    >
                      {t(product.name)}
                    </p>

                    <div className="flex items-end justify-between gap-[12px]">
                      <div className="flex items-end gap-[4px]">
                        <div
                          className={`flex items-start font-bold font-price leading-none ${
                            item.checked ? 'text-[#A8A8A8]' : 'text-price'
                          }`}
                        >
                          <span className="text-[10px] leading-[12px] mt-[1px]">$</span>
                          <span className="text-[16px] leading-[16px]">{priceInt}</span>
                          <span className="text-[10px] leading-[12px] mt-[1px]">.{decRaw}</span>
                        </div>
                        {originalPriceStr && (
                          <span
                            className={`text-[10px] leading-[12px] line-through ${
                              item.checked ? 'text-[#A8A8A8]' : 'text-[#666666]'
                            }`}
                          >
                            {originalPriceStr}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setShoppingListItemQty(item.id, item.qty >= 9 ? 1 : item.qty + 1)
                        }
                        title="Tap to change quantity"
                        className={`w-[32px] text-center text-[16px] leading-[20px] font-normal rounded-xs-token active:bg-subtle tabular-nums ${
                          item.checked ? 'text-[#A8A8A8]' : 'text-[#1A1A1A]'
                        }`}
                      >
                        x{item.qty}
                      </button>
                    </div>
                  </div>

                  {/* Right Check / Checked Control */}
                  <button
                    type="button"
                    onClick={() => toggleShoppingListItem(item.id)}
                    className="w-[44px] self-stretch flex flex-col items-center justify-center gap-[2px] shrink-0 active:scale-95 transition-transform"
                  >
                    <div className="w-[24px] h-[24px] flex items-center justify-center">
                      <BrandIcon
                        name={item.checked ? 'radio-checked' : 'radio-blank'}
                        size={22}
                        color={item.checked ? 'var(--color-brand-primary)' : '#C7C7C7'}
                      />
                    </div>
                    <span className="text-[10px] leading-[14px] font-medium text-[#666666]">
                      {t(item.checked ? 'Checked' : 'Check')}
                    </span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Shopping History — Shared Adaptive 2-Column Waterfall */}
      <section className="px-[8px] flex flex-col gap-[8px]">
        <div className="px-[8px] py-[12px]">
          <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
            {t('Shopping history')}
          </h2>
        </div>

        <div className="flex gap-[8px] items-start">
          {[0, 1].map((col) => (
            <div key={col} className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {historyProducts
                .filter((_, idx) => idx % 2 === col)
                .map((prod) => {
                  const isLiked = wishlistIds.includes(prod.id);
                  return (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      variant="waterfall"
                      onCardClick={handleAddFromHistory}
                      actionSlot={
                        <button
                          type="button"
                          aria-label="Favourite product"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(prod.id);
                          }}
                          className={`w-[32px] h-[32px] flex items-center justify-center rounded-xs-token active:scale-90 ${
                            isLiked ? 'bg-brand-50' : ''
                          }`}
                        >
                          <BrandIcon
                            name={isLiked ? 'heart-solid' : 'heart-outline'}
                            size={20}
                            color={isLiked ? 'var(--color-brand-primary)' : '#1A1A1A'}
                          />
                        </button>
                      }
                    />
                  );
                })}
            </div>
          ))}
        </div>
      </section>

      {/* Fixed Bottom Action Bar */}
      <div className="app-fixed-bar bottom-0 z-30 bg-card shadow-[0_-2px_6px_rgba(0,0,0,0.08)] px-[12px] pt-[12px] pb-[max(12px,env(safe-area-inset-bottom))] flex items-center gap-[8px]">
        <button
          type="button"
          onClick={handleConfirm}
          className="h-[48px] px-[16px] rounded-btn border border-[#C7C7C7] bg-card text-[#1A1A1A] text-[14px] leading-[20px] font-bold flex items-center justify-center active:bg-subtle shrink-0"
        >
          {t('Confirm')}
        </button>
        <button
          type="button"
          onClick={handleMoveCheckedToCart}
          className="flex-1 h-[48px] rounded-btn bg-brand text-on-brand text-[15px] leading-[22px] font-bold flex items-center justify-center active:opacity-90 transition-opacity"
        >
          {t('Add Checked to Cart')}
          {checkedCount > 0 ? ` (${checkedCount})` : ''}
        </button>
      </div>
    </div>
  );
};
