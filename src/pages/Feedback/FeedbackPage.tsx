import React, { useEffect, useMemo, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { getProductById } from '../../data/catalog';
import { useI18n } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { OrderRecord } from '../../types';
import { getOrdersWithOfflineFallback } from '../Orders/orderDemoFallback';
import { FEEDBACK_ASSETS } from './feedbackAssets';

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Awesome',
};

interface ProductFeedbackDraft {
  id: string;
  productId: string;
  name: string;
  image: string;
  rating: number;
  expanded: boolean;
  tags: string[];
  selectedTags: string[];
  comment: string;
  photos: { id: string; src: string }[];
}

function getTagsForProduct(productId: string): string[] {
  const category = getProductById(productId).category;
  switch (category) {
    case 'Fruit & Vegetable':
      return ['Delicious', 'Fresh', 'Sweet and sour', 'Juicy'];
    case 'Meat & Seafood':
      return ['Tender', 'Fresh', 'Good value', 'Well chilled'];
    case 'Wine & Spirits':
      return ['Rich aroma', 'Smooth', 'Sweet and sour', 'Great value'];
    case 'Noodles & Pantry':
      return ['Delicious', 'Convenient', 'Good value', 'Fresh stock'];
    default:
      return ['Great taste', 'Fresh', 'Sweet and sour', 'Well packed'];
  }
}

function buildProductFeedbackDrafts(order: OrderRecord): ProductFeedbackDraft[] {
  return order.lineItems.map((li, idx) => {
    const tags = getTagsForProduct(li.productId);
    return {
      id: li.key,
      productId: li.productId,
      name: li.name,
      image: li.image,
      rating: 0,
      expanded: idx === 0,
      tags,
      selectedTags: [],
      comment: '',
      photos: [],
    };
  });
}

interface StarRowProps {
  value: number;
  onChange: (next: number) => void;
  t: (text: string) => string;
}

const StarRow: React.FC<StarRowProps> = ({ value, onChange, t }) => (
  <div className="flex items-center gap-[8px]">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onChange(star);
        }}
        className="w-[24px] h-[24px] shrink-0 flex items-center justify-center active:scale-90 transition-transform"
      >
        <BrandIcon
          name="star-solid"
          size={22}
          color={star <= value ? '#F59E0B' : '#E0E0E0'}
        />
      </button>
    ))}
    {value > 0 && (
      <span className="text-[12px] leading-[16px] text-[#3D3D3D] whitespace-nowrap">
        {t(RATING_LABELS[value])}
      </span>
    )}
  </div>
);

export const FeedbackPage: React.FC = () => {
  const { isTc, isMp, t } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const openOrderDetail = useAppStore((s) => s.openOrderDetail);
  const showToast = useAppStore((s) => s.showToast);
  const storeOrders = useAppStore((s) => s.orders);
  const activeOrderId = useAppStore((s) => s.activeOrderId);
  const submitOrderFeedback = useAppStore((s) => s.submitOrderFeedback);

  const orders = useMemo(
    () => getOrdersWithOfflineFallback(storeOrders),
    [storeOrders]
  );

  const targetOrder =
    orders.find((o) => o.id === activeOrderId) ??
    orders.find((o) => !o.reviewed) ??
    orders[0] ??
    null;

  const [overallRating, setOverallRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [packagingRating, setPackagingRating] = useState(0);
  const [products, setProducts] = useState<ProductFeedbackDraft[]>(() =>
    targetOrder ? buildProductFeedbackDrafts(targetOrder) : []
  );
  const [anonymous, setAnonymous] = useState(false);
  const [submittedModalOpen, setSubmittedModalOpen] = useState(false);

  useEffect(() => {
    setOverallRating(5);
    setDeliveryRating(0);
    setPackagingRating(0);
    setProducts(targetOrder ? buildProductFeedbackDrafts(targetOrder) : []);
  }, [targetOrder?.id]);

  const ratedProductCount = products.filter((p) => p.rating > 0).length;

  const handleAllPraise = () => {
    setOverallRating(5);
    setDeliveryRating(5);
    setPackagingRating(5);
    setProducts((prev) =>
      prev.map((p) => ({
        ...p,
        rating: 5,
        selectedTags: p.selectedTags.length > 0 ? p.selectedTags : [p.tags[0]],
      }))
    );
    showToast(t('All order & product ratings set to 5 stars!'));
  };

  const handleProductRate = (id: string, rating: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, rating, expanded: true } : p))
    );
  };

  const handleToggleExpand = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, expanded: !p.expanded } : p))
    );
  };

  const handleToggleTag = (id: string, tag: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const exists = p.selectedTags.includes(tag);
        return {
          ...p,
          selectedTags: exists
            ? p.selectedTags.filter((tg) => tg !== tag)
            : [...p.selectedTags, tag],
        };
      })
    );
  };

  const handleCommentChange = (id: string, comment: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, comment } : p))
    );
  };

  const handleAddPhoto = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (p.photos.length >= 9) {
          showToast(t('Maximum 9 images per product'));
          return p;
        }
        return {
          ...p,
          photos: [...p.photos, { id: `ph-${Date.now()}`, src: p.image }],
        };
      })
    );
  };

  const handleRemovePhoto = (productId: string, photoId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, photos: p.photos.filter((ph) => ph.id !== photoId) }
          : p
      )
    );
  };

  const handleSubmit = () => {
    if (!targetOrder) {
      showToast(t('No order available to review'));
      return;
    }
    if (overallRating === 0) {
      showToast(t('Please rate your overall satisfaction first'));
      return;
    }

    const allTags = Array.from(
      new Set(products.flatMap((p) => p.selectedTags))
    );
    const combinedComment = products
      .map((p) => p.comment.trim())
      .filter(Boolean)
      .join(' | ');

    submitOrderFeedback(targetOrder.id, {
      overallRating,
      deliveryRating,
      packingRating: packagingRating,
      tags: allTags,
      comment: combinedComment,
      anonymous,
      productRatings: products.map((p) => ({
        productId: p.productId,
        rating: p.rating,
        tags: p.selectedTags,
        comment: p.comment.trim(),
      })),
    });
    setSubmittedModalOpen(true);
  };

  if (!targetOrder) {
    return (
      <div className="min-h-dvh bg-canvas flex flex-col">
        <header className="sticky top-0 z-20 bg-card pt-[env(safe-area-inset-top)] border-b border-[#EFEFEF]">
          <div className="h-[48px] px-[16px] flex items-center">
            <button
              type="button"
              aria-label="Go back"
              onClick={goBack}
              className="w-[32px] h-[32px] flex items-center justify-center rounded-full shrink-0"
            >
              <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
            </button>
            <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold app-nav-title text-heading pr-[32px]">
              {t('Feedback')}
            </h1>
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
          <p className="text-[14px] text-[#666666]">
            {t('Place an order first to share feedback and earn yuu points.')}
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="h-[40px] px-6 rounded-btn bg-brand text-on-brand text-[14px] font-bold"
          >
            {t('Start Shopping')}
          </button>
        </div>
      </div>
    );
  }

  const isDelivery =
    targetOrder.channel === 'online' &&
    targetOrder.fulfillmentMode === 'delivery';
  const fulfillmentText = t(
    targetOrder.channel === 'instore'
      ? 'In-store orders'
      : isDelivery
        ? 'Home Delivery'
        : 'Click & collect'
  );

  return (
    <div className="min-h-dvh bg-canvas pb-[118px] flex flex-col">
      {/* Top White Navigation Bar */}
      <header className="sticky top-0 z-20 bg-card pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[16px] flex items-center">
          <button
            type="button"
            aria-label="Go back"
            onClick={goBack}
            className="w-[32px] h-[32px] flex items-center justify-center rounded-full active:bg-subtle shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>
          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold app-nav-title text-heading pr-[32px]">
            {t('Feedback')}
          </h1>
        </div>
      </header>

      {/* Order Info Row */}
      <div className="bg-card px-[20px] py-[12px] flex items-center justify-between">
        <div className="bg-subtle px-[8px] py-[4px] rounded-xs-token flex items-center gap-[4px]">
          <BrandIcon
            name={
              targetOrder.channel === 'instore'
                ? 'store'
                : isDelivery
                  ? 'truck'
                  : 'cnc-bag'
            }
            size={15}
            color="var(--color-brand-primary)"
            className="shrink-0"
          />
          <span className="text-[12px] leading-[16px] text-[#1A1A1A]">
            {fulfillmentText}
          </span>
        </div>
        <div className="flex items-center gap-[4px] text-[12px] leading-[16px] text-[#3D3D3D]">
          <span>{t('Order No:')}</span>
          <span className="tabular-nums font-medium">
            {isMp ? targetOrder.id.replace(/^WE/, 'MP') : targetOrder.id}
          </span>
        </div>
      </div>

      {/* Yuu Points Reward Banner (`500 yuu points` + `--color-brand-50` token fix) */}
      <div className="p-[8px]">
        <button
          type="button"
          onClick={() =>
            showToast(
              t('Complete your order & product feedback to earn 500 yuu points!')
            )
          }
          className="w-full h-[52px] rounded-card border-2 border-white bg-gradient-to-r from-white to-[var(--color-brand-50)] relative overflow-hidden flex items-center pl-[104px] pr-[8px] text-left active:opacity-90"
        >
          <div className="absolute left-px top-[-2px] w-[91px] h-[52px] rounded-card overflow-hidden pointer-events-none">
            <img
              src={FEEDBACK_ASSETS.yuuBannerArtwork}
              alt=""
              className="absolute h-[256.18%] left-[-10%] max-w-none top-[-78.09%] w-[431.66%]"
            />
          </div>
          <div className="flex-1 min-w-0 flex flex-col">
            <span className="text-[12px] leading-[16px] text-[#1A1A1A]">
              {t('Share your feedback and earn')}
            </span>
            <span className="text-[14px] leading-[20px] font-bold text-[#1A1A1A]">
              {t('500 yuu points')}
            </span>
          </div>
          <BrandIcon
            name="chevron-right"
            size={16}
            color="#666666"
            className="shrink-0"
          />
        </button>
      </div>

      {/* Order Feedback Section */}
      <section className="mp-edge-stack px-[8px] py-[8px] flex flex-col gap-[8px]">
        <div className="px-[12px] pt-[8px] pb-[4px] flex flex-col gap-[4px]">
          <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
            {t('Order Feedback')}
          </h2>
          <p className="text-[12px] leading-[16px] text-[#666666]">
            {t(
              'Rate the overall service of the order. Your feedback helps us improve our service.'
            )}
          </p>
        </div>

        <div className="bg-card rounded-card px-[12px] py-[12px] flex flex-col gap-[16px]">
          <div className="flex flex-col gap-[8px]">
            <p className="text-[14px] leading-[20px] text-[#1A1A1A]">
              {t('Overall satisfaction')}
            </p>
            <StarRow value={overallRating} onChange={setOverallRating} t={t} />
          </div>

          <div className="flex flex-col gap-[8px]">
            <p className="text-[14px] leading-[20px] text-[#1A1A1A]">
              {t('Delivery service')}
            </p>
            <StarRow value={deliveryRating} onChange={setDeliveryRating} t={t} />
          </div>

          <div className="flex flex-col gap-[8px]">
            <p className="text-[14px] leading-[20px] text-[#1A1A1A]">
              {t('Intact packaging')}
            </p>
            <StarRow
              value={packagingRating}
              onChange={setPackagingRating}
              t={t}
            />
          </div>

          {/* Unified Store Manager Emily Low-Rating Card (Figma 6036:44125) */}
          {[overallRating, deliveryRating, packagingRating].some(
            (r) => r === 1 || r === 2
          ) && (
            <div className="relative min-h-[168px] rounded-card bg-[#FFF6F5] overflow-hidden p-[14px] flex items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-[24px] -bottom-[28px] w-[191px] h-[191px] rounded-full"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,245,204,1) 0%, rgba(255,255,255,1) 100%)',
                }}
              />
              <img
                src="/assets/figma/feedback/emily-manager.png"
                alt="Store Manager Emily"
                className="pointer-events-none absolute right-[4px] bottom-0 w-[143px] h-[156px] object-contain object-bottom z-10"
              />
              <div className="relative z-20 max-w-[58%] flex flex-col items-start gap-[8px]">
                <p className="text-[15px] leading-[20px] font-bold text-[#1A1A1A]">
                  {t("Hello, I'm Emily!")}
                </p>
                <p className="text-[12px] leading-[17px] text-[#3D3D3D]">
                  {t(
                    "I'm your store manager. Was something not quite right? I'd love to hear from you."
                  )}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      t(
                        "Message sent to Store Manager Emily. We'll follow up shortly!"
                      )
                    )
                  }
                  className="mt-[4px] h-[32px] px-[12px] rounded-btn bg-brand text-on-brand text-[12px] leading-[16px] font-semibold inline-flex items-center justify-center active:opacity-90"
                >
                  {t('Share with me')}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Product Feedback Section */}
      <section className="mp-edge-stack px-[8px] py-[8px] flex flex-col gap-[8px]">
        <div className="px-[12px] pt-[8px] pb-[4px] flex items-center justify-between">
          <div className="flex items-center gap-[4px]">
            <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
              {t('Product Feedback')}
            </h2>
            <span className="text-[14px] leading-[20px] tabular-nums">
              <span className="text-[#1A1A1A]">{ratedProductCount}</span>
              <span className="text-[#666666]">/{products.length}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleAllPraise}
            className="bg-brand text-on-brand h-[32px] px-[12px] rounded-btn text-[12px] leading-[16px] font-bold flex items-center justify-center active:opacity-90"
          >
            {t('All praise')}
          </button>
        </div>

        <div className="flex flex-col gap-[8px]">
          {products.map((prod) => (
            <div
              key={prod.id}
              className="bg-card rounded-card px-[12px] py-[12px] flex flex-col gap-[12px]"
            >
              {/* Product Header + Star Row */}
              <div
                onClick={() => handleToggleExpand(prod.id)}
                className="flex items-center gap-[9px] cursor-pointer"
              >
                <div className="w-[64px] h-[64px] rounded-sm-token bg-white overflow-hidden shrink-0">
                  <img
                    src={prod.image}
                    alt={t(prod.name)}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                  <p className="text-[14px] leading-[20px] font-product-name text-[#1A1A1A] truncate">
                    {t(prod.name)}
                  </p>
                  <StarRow
                    value={prod.rating}
                    onChange={(r) => handleProductRate(prod.id, r)}
                    t={t}
                  />
                </div>
              </div>

              {/* Expanded Detail Panel — Tags powered by `<FilterPill />` */}
              {prod.expanded && (
                <div className="flex flex-col gap-[12px]">
                  <div className="flex flex-wrap gap-[8px]">
                    {prod.tags.map((tag) => {
                      const active = prod.selectedTags.includes(tag);
                      return (
                        <FilterPill
                          key={tag}
                          label={tag}
                          selected={active}
                          onClick={() => handleToggleTag(prod.id, tag)}
                        />
                      );
                    })}
                  </div>

                  <textarea
                    value={prod.comment}
                    onChange={(e) =>
                      handleCommentChange(prod.id, e.target.value)
                    }
                    placeholder={t('Share your feedback of the product')}
                    className="w-full h-[120px] rounded-input border border-[#E0E0E0] bg-card px-[12px] py-[8px] text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#666666] resize-none outline-none focus:border-brand"
                  />

                  <div className="flex flex-wrap gap-[8px]">
                    {prod.photos.map((ph) => (
                      <div
                        key={ph.id}
                        className="relative w-[78px] h-[78px] rounded-card bg-white overflow-hidden shrink-0 border border-[#F0F0F0]"
                      >
                        <img
                          src={ph.src}
                          alt="Uploaded product feedback"
                          className="w-full h-full object-contain"
                        />
                        <button
                          type="button"
                          aria-label="Remove photo"
                          onClick={() => handleRemovePhoto(prod.id, ph.id)}
                          className="absolute right-[4px] top-[4px] w-[20px] h-[20px] rounded-full bg-[#1A1A1A]/70 flex items-center justify-center active:scale-90"
                        >
                          <BrandIcon name="close" size={12} color="#FFFFFF" />
                        </button>
                      </div>
                    ))}

                    {prod.photos.length < 9 && (
                      <button
                        type="button"
                        onClick={() => handleAddPhoto(prod.id)}
                        className="w-[82px] h-[82px] rounded-card border border-[#E0E0E0] bg-card flex flex-col items-center justify-center gap-[2px] active:bg-subtle"
                      >
                        <BrandIcon name="plus" size={20} color="#666666" />
                        <span className="text-[12px] leading-[16px] font-semibold text-[#666666]">
                          {t('Add image')}
                        </span>
                        <span className="text-[10px] leading-[14px] text-[#666666]">
                          ({prod.photos.length}/9)
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Fixed Bottom Sticky Footer (`Continue` CTA + `checkbox-checked` anonymous toggle) */}
      <div className="app-fixed-bar bottom-0 z-30 bg-card shadow-[0_-2px_6px_rgba(0,0,0,0.08)] px-[12px] pt-[12px] pb-[max(14px,env(safe-area-inset-bottom))] flex flex-col gap-[8px]">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold flex items-center justify-center active:opacity-90 transition-opacity"
        >
          {t('Continue')}
        </button>
        <button
          type="button"
          role="checkbox"
          aria-checked={anonymous}
          onClick={() => setAnonymous((prev) => !prev)}
          className="flex items-center gap-[6px] self-start active:opacity-75"
        >
          <BrandIcon
            name={anonymous ? 'checkbox-checked' : 'checkbox-blank'}
            size={20}
            color={anonymous ? 'var(--color-brand-primary)' : '#C7C7C7'}
          />
          <span className="text-[14px] leading-[20px] text-[#666666]">
            {t('Anonymous feedback')}
          </span>
        </button>
      </div>

      {/* Submission Confirmation Sheet */}
      <BottomSheetDrawer
        open={submittedModalOpen}
        onClose={() => setSubmittedModalOpen(false)}
        title={t('Thank You for Your Feedback!')}
      >
        <div className="p-[20px] flex flex-col items-center text-center gap-[14px]">
          <div className="w-[56px] h-[56px] rounded-full bg-[#EAF7EF] text-[#178A4A] flex items-center justify-center">
            <BrandIcon name="check" size={28} color="#178A4A" />
          </div>
          <div className="flex flex-col gap-[4px]">
            <p className="text-[16px] font-bold font-heading text-heading">
              {t('+500 yuu points credited!')}
            </p>
            <p className="text-[13px] text-[#666666]">
              {isTc
                ? `你為訂單 #${isMp ? targetOrder.id.replace(/^WE/, 'MP') : targetOrder.id}（已評價 ${ratedProductCount} 款貨品）提交的${anonymous ? '匿名' : ''}評價已儲存。`
                : `Your ${anonymous ? 'anonymous ' : ''}review for Order #${isMp ? targetOrder.id.replace(/^WE/, 'MP') : targetOrder.id} (${ratedProductCount} ${ratedProductCount === 1 ? 'product' : 'products'} rated) has been saved.`}
            </p>
          </div>
          <div className="w-full flex flex-col gap-[8px]">
            <button
              type="button"
              onClick={() => {
                setSubmittedModalOpen(false);
                navigate('home');
              }}
              className="w-full h-[44px] rounded-btn bg-brand text-on-brand text-[15px] font-bold"
            >
              {t('Continue Shopping')}
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedModalOpen(false);
                openOrderDetail(targetOrder.id);
              }}
              className="w-full h-[42px] rounded-btn border border-[#E0E0E0] bg-card text-[#1A1A1A] text-[14px] font-semibold"
            >
              {t('View Order Details')}
            </button>
          </div>
        </div>
      </BottomSheetDrawer>
    </div>
  );
};
