import React, { useState } from 'react';
import { ProductCard } from '../../components/shared/ProductCard';
import { PRODUCTS } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import type { Product } from '../../types';
import { INSTORE_ASSETS } from './inStoreAssets';

interface ShoppingListItem {
  id: string;
  name: string;
  image: string;
  priceInt: string;
  priceDec: string;
  originalPrice?: string;
  qty: number;
  checked: boolean;
}

const INITIAL_SHOPPING_LIST: ShoppingListItem[] = [
  {
    id: 'sl-1',
    name: 'YAMAGATA GYU Japan Yamagata Chilled A5 Grade Wagyu Beef Rib Eye  200g',
    image: INSTORE_ASSETS.prodBeef,
    priceInt: '126',
    priceDec: '.00',
    originalPrice: '$140.00',
    qty: 1,
    checked: true,
  },
  {
    id: 'sl-2',
    name: 'Japan Nagano Iwashita Shine Muscat Grape 600g)',
    image: INSTORE_ASSETS.prodBeef,
    priceInt: '126',
    priceDec: '.00',
    originalPrice: '$145.00',
    qty: 1,
    checked: false,
  },
  {
    id: 'sl-3',
    name: 'Kirkland Signature Fresh Farmed Atlantic Salmon Portions',
    image: INSTORE_ASSETS.prodBeef,
    priceInt: '85',
    priceDec: '.00',
    qty: 1,
    checked: false,
  },
  {
    id: 'sl-4',
    name: 'Peppercorn 6 Pack Extra Lean Beef Burgers 500g',
    image: INSTORE_ASSETS.prodBeef,
    priceInt: '80',
    priceDec: '.00',
    originalPrice: '$145.00',
    qty: 1,
    checked: false,
  },
];

const HISTORY_PRODUCT_IDS = [
  'belena-shiraz',
  'bin-180-wine',
  'nissin-bowl',
  'jumbo-blueberry',
  'fuji-apple',
  'zespri-kiwi',
];

export const ShoppingListPage: React.FC = () => {
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const showToast = useAppStore((s) => s.showToast);

  const [items, setItems] = useState<ShoppingListItem[]>(INITIAL_SHOPPING_LIST);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const historyProducts = HISTORY_PRODUCT_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is Product => Boolean(p));

  const toggleChecked = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const incrementQty = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: item.qty >= 9 ? 1 : item.qty + 1 } : item
      )
    );
  };

  const handleAddFromHistory = (prod: Product) => {
    const [priceInt, decRaw] = prod.price.toFixed(2).split('.');
    const existing = items.find((i) => i.name === prod.name);
    if (existing) {
      setItems((prev) =>
        prev.map((i) =>
          i.name === prod.name ? { ...i, qty: i.qty + 1, checked: false } : i
        )
      );
      showToast(`Increased "${prod.name}" quantity in Shopping List`);
    } else {
      setItems((prev) => [
        ...prev,
        {
          id: `sl-${Date.now()}`,
          name: prod.name,
          image: prod.image,
          priceInt,
          priceDec: `.${decRaw}`,
          originalPrice: prod.originalPrice ? `$${prod.originalPrice.toFixed(2)}` : undefined,
          qty: 1,
          checked: false,
        },
      ]);
      showToast(`Added "${prod.name}" to Shopping List`);
    }
  };

  const handleConfirm = () => {
    const checkedCount = items.filter((i) => i.checked).length;
    showToast(
      `Shopping list saved (${checkedCount}/${items.length} items checked)`
    );
    navigate('in-store');
  };

  return (
    <div className="min-h-dvh bg-[#F7F7F7] pb-[92px] flex flex-col gap-[8px]">
      {/* Top White Navigation Bar (Figma 5999:299274 -> 8593:61905) */}
      <header className="sticky top-0 z-20 bg-white pt-[env(safe-area-inset-top)] border-b border-[#F2F2F2]">
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            aria-label="Go back"
            onClick={goBack}
            className="w-[36px] h-[36px] flex items-center justify-center rounded-full active:bg-[#F5F5F5] shrink-0"
          >
            <img
              src={INSTORE_ASSETS.chevronLeftDark}
              alt=""
              className="w-[28px] h-[28px] object-contain"
            />
          </button>
          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-[#1A1A1A] truncate">
            Shopping List
          </h1>
          <div className="w-[36px] h-[36px] shrink-0" />
        </div>
      </header>

      {/* Checklist Items Container (Figma 5999:298810) */}
      <section className="bg-white px-[16px]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <div
              key={item.id}
              className={`py-[12px] ${!isLast ? 'border-b border-[#EEEEEE]' : ''}`}
            >
              <div className="flex items-start gap-[8px] py-[8px]">
                {/* Product Thumbnail 76x76 */}
                <div className="w-[76px] h-[76px] rounded-[4px] bg-white overflow-hidden shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className={`w-full h-full object-contain transition-opacity ${
                      item.checked ? 'opacity-65' : 'opacity-100'
                    }`}
                  />
                </div>

                {/* Product Name + Price + Qty */}
                <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[76px] gap-[8px]">
                  <p
                    className={`text-[14px] leading-[20px] font-normal ${
                      item.checked ? 'text-[#A8A8A8]' : 'text-[#1A1A1A]'
                    }`}
                  >
                    {item.name}
                  </p>

                  <div className="flex items-end justify-between gap-[12px]">
                    <div className="flex items-end gap-[4px]">
                      <div
                        className={`flex items-start font-bold leading-none ${
                          item.checked ? 'text-[#A8A8A8]' : 'text-[#E40032]'
                        }`}
                      >
                        <span className="text-[10px] leading-[12px] mt-[1px]">$</span>
                        <span className="text-[16px] leading-[16px]">{item.priceInt}</span>
                        <span className="text-[10px] leading-[12px] mt-[1px]">{item.priceDec}</span>
                      </div>
                      {item.originalPrice && (
                        <span
                          className={`text-[10px] leading-[12px] line-through ${
                            item.checked ? 'text-[#A8A8A8]' : 'text-[#666666]'
                          }`}
                        >
                          {item.originalPrice}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => incrementQty(item.id)}
                      title="Tap to change quantity"
                      className={`w-[32px] text-center text-[16px] leading-[20px] font-normal rounded-[4px] active:bg-[#F5F5F5] ${
                        item.checked ? 'text-[#A8A8A8]' : 'text-[#1A1A1A]'
                      }`}
                    >
                      x{item.qty}
                    </button>
                  </div>
                </div>

                {/* Right Check / Checked Control (44px wide) */}
                <button
                  type="button"
                  onClick={() => toggleChecked(item.id)}
                  className="w-[44px] self-stretch flex flex-col items-center justify-center gap-[2px] shrink-0 active:scale-95 transition-transform"
                >
                  <div className="w-[24px] h-[24px] flex items-center justify-center">
                    <img
                      src={
                        item.checked
                          ? INSTORE_ASSETS.radioChecked
                          : INSTORE_ASSETS.radioOutlineCheck
                      }
                      alt={item.checked ? 'Checked' : 'Check'}
                      className={item.checked ? 'w-[24px] h-[24px]' : 'w-[20px] h-[20px]'}
                    />
                  </div>
                  <span className="text-[10px] leading-[14px] font-medium text-[#666666]">
                    {item.checked ? 'Checked' : 'Check'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Shopping History — Shared Adaptive 2-Column Waterfall (reuses ProductCard) */}
      <section className="px-[8px] flex flex-col gap-[8px]">
        <div className="px-[8px] py-[12px]">
          <h2 className="text-[16px] leading-[24px] font-bold text-[#1A1A1A]">
            Shopping history
          </h2>
        </div>

        <div className="flex gap-[8px] items-start">
          {[0, 1].map((col) => (
            <div key={col} className="flex-1 min-w-0 flex flex-col gap-[8px]">
              {historyProducts
                .filter((_, idx) => idx % 2 === col)
                .map((prod) => {
                  const isLiked = likedIds.includes(prod.id);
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
                            setLikedIds((prev) =>
                              prev.includes(prod.id)
                                ? prev.filter((id) => id !== prod.id)
                                : [...prev, prod.id]
                            );
                          }}
                          className={`w-[32px] h-[32px] flex items-center justify-center rounded-[4px] active:scale-90 ${
                            isLiked ? 'bg-[#FFF0F2]' : ''
                          }`}
                        >
                          <img
                            src={INSTORE_ASSETS.heartOutline}
                            alt=""
                            className="w-[20px] h-[20px] object-contain"
                            style={
                              isLiked
                                ? {
                                    filter:
                                      'invert(15%) sepia(96%) saturate(5850%) hue-rotate(342deg) brightness(91%) contrast(106%)',
                                  }
                                : undefined
                            }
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

      {/* Fixed Bottom Confirm Bar (.app-fixed-bar) */}
      <div className="app-fixed-bar bottom-0 z-30 bg-white shadow-[0_-2px_6px_rgba(0,0,0,0.08)] px-[12px] pt-[12px] pb-[max(12px,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full h-[48px] rounded-[8px] bg-[#E40032] text-white text-[16px] leading-[24px] font-bold flex items-center justify-center active:opacity-90 transition-opacity"
        >
          Confirm
        </button>
      </div>
    </div>
  );
};
