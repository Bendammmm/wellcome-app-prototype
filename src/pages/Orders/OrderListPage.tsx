import React, { useMemo, useState } from 'react';
import { PRODUCTS } from '../../data/catalog';
import { useAppStore } from '../../store/useAppStore';
import type { OrderRecord } from '../../types';
import { ProductCard } from '../../components/shared/ProductCard';
import { CurvedFolderTabs } from '../../components/shared/CurvedFolderTabs';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n';

const STATUS_TABS = ['All', 'To Pay', 'To Ship', 'To Receive', 'To Review'] as const;

export const OrderListPage: React.FC = () => {
  const { isTc, isMp, t } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const openOrderDetail = useAppStore((s) => s.openOrderDetail);
  const openRefundForOrder = useAppStore((s) => s.openRefundForOrder);
  const openRefundDetail = useAppStore((s) => s.openRefundDetail);
  const openFeedbackForOrder = useAppStore((s) => s.openFeedbackForOrder);
  const addToCart = useAppStore((s) => s.addToCart);
  const showToast = useAppStore((s) => s.showToast);
  const orders = useAppStore((s) => s.orders);

  const [channel, setChannel] = useState<'online' | 'instore'>('online');
  const [statusTab, setStatusTab] = useState<(typeof STATUS_TABS)[number]>('All');
  const [query, setQuery] = useState('');

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.channel !== channel) return false;
      if (channel === 'online' && statusTab !== 'All') {
        if (statusTab === 'To Review') {
          if (o.statusTab !== 'To Review' || o.reviewed) return false;
        } else if (o.statusTab !== statusTab) {
          return false;
        }
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const matchesHeader =
          o.title.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q) ||
          o.destination.toLowerCase().includes(q);
        const matchesLine = o.lineItems.some((li) =>
          li.name.toLowerCase().includes(q)
        );
        if (!matchesHeader && !matchesLine) {
          return false;
        }
      }
      return true;
    });
  }, [orders, channel, statusTab, query]);

  const youMayLike = PRODUCTS.filter((p) =>
    ['nissin-case', 'bin-180-wine', 'belena-shiraz', 'jumbo-blueberry'].includes(p.id)
  );

  const formatOrderTitle = (title: string) => {
    const branded = isMp ? title.replace(/^Wellcome\b/i, 'Market Place') : title;
    return t(branded);
  };

  const handleBuyAgain = (e: React.MouseEvent, order: OrderRecord) => {
    e.stopPropagation();
    order.lineItems.forEach((li) =>
      addToCart(li.productId, li.qty, li.variantId, true)
    );
    showToast(
      isTc
        ? `已將 ${order.itemCount} 件貨品重新加入購物車`
        : `${order.itemCount} item${order.itemCount > 1 ? 's' : ''} added back to cart`
    );
    navigate('cart');
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[28px]">
      {/* Sticky Top Search Header (Figma 5981:285511) */}
      <header className="sticky top-0 z-30 bg-card pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label="Back"
            className="w-[32px] h-[32px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <div className="h-[36px] flex-1 rounded-input border border-[#E0E0E0] bg-card flex items-center pl-[10px] pr-[4px] gap-[6px]">
            <BrandIcon name="search" size={16} color="#858585" className="shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search orders or products')}
              className="flex-1 min-w-0 text-[13px] text-[#1A1A1A] placeholder:text-[#858585] bg-transparent outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (query.trim()) {
                  showToast(
                    isTc ? `已篩選「${query.trim()}」` : `Filtered by "${query.trim()}"`
                  );
                }
              }}
              className="h-[28px] px-[10px] rounded-xs-token bg-brand-50 text-brand text-[12px] font-semibold shrink-0"
            >
              {t('Search')}
            </button>
          </div>

          <button
            type="button"
            onClick={() => showToast(t('Customer support connected'))}
            aria-label="Support"
            className="w-[32px] h-[32px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="help-agent" size={22} color="#1A1A1A" />
          </button>
        </div>

        {/* Channel Switch: Online Order / In-store */}
        <CurvedFolderTabs
          tabs={[
            { id: 'online', label: t('Online Order') },
            { id: 'instore', label: t('In-store') },
          ]}
          activeId={channel}
          onChange={(id) => setChannel(id as 'online' | 'instore')}
        />

        {/* Status Tabs */}
        {channel === 'online' && (
          <div className="flex items-center justify-between px-[12px] border-b border-[#EFEFEF]">
            {STATUS_TABS.map((tab) => {
              const active = statusTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusTab(tab)}
                  className={`py-[10px] text-[13px] leading-[18px] border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'border-brand text-brand font-bold'
                      : 'border-transparent text-[#3D3D3D] font-normal'
                  }`}
                >
                  {t(tab)}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Order Cards */}
      <div className="px-[8px] pt-[8px] space-y-[8px]">
        {filteredOrders.map((order) => {
          const hasRefundCases = Boolean(order.refundCaseIds && order.refundCaseIds.length > 0);
          const hasRefundableItems =
            order.channel === 'online' &&
            order.lineItems.some((li) => li.qty > (li.refundedQty ?? 0));
          const showReviewCta =
            order.channel === 'online' &&
            (order.status === 'Completed' || order.statusTab === 'To Review') &&
            !order.reviewed;

          return (
            <article
              key={order.id}
              onClick={() => openOrderDetail(order.id)}
              className="bg-card rounded-lg-token p-[12px] space-y-[10px] cursor-pointer active:opacity-95"
            >
              <div className="flex items-center justify-between gap-[8px]">
                <h2 className="text-[15px] leading-[20px] font-bold font-heading text-heading truncate">
                  {formatOrderTitle(order.title)}
                </h2>
                <span className="text-[12px] leading-[16px] text-[#3D3D3D] shrink-0">
                  {t(order.status)}
                </span>
              </div>

              {order.channel !== 'instore' && (
                <div className="flex items-center gap-[6px] flex-wrap">
                  <span className="inline-flex items-center gap-[4px] bg-subtle px-[6px] py-[2px] rounded-xs-token text-[11px] leading-[14px] text-[#3D3D3D]">
                    <BrandIcon
                      name={order.fulfillmentMode === 'delivery' ? 'truck' : 'cnc-bag'}
                      size={14}
                      color="var(--color-brand-primary)"
                    />
                    {t(order.fulfillmentMode === 'delivery' ? 'Home Delivery' : 'Click & collect')}
                  </span>
                  {hasRefundCases && (
                    <span className="inline-flex items-center bg-brand-50 text-brand px-[6px] py-[2px] rounded-xs-token text-[10px] leading-[14px] font-semibold">
                      {t('Refund Requested')}
                    </span>
                  )}
                  {order.reviewed && (
                    <span className="inline-flex items-center bg-[#EAF7EF] text-[#178A4A] px-[6px] py-[2px] rounded-xs-token text-[10px] leading-[14px] font-semibold">
                      {t('Reviewed')}
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-[8px]">
                <div className="flex items-center gap-[8px] overflow-x-auto no-scrollbar">
                  {order.lineItems.map((li) => (
                    <div
                      key={li.key}
                      className="relative w-[48px] h-[48px] rounded-sm-token bg-white border border-[#F2F2F2] p-0.5 flex items-center justify-center shrink-0"
                    >
                      <img
                        src={li.image}
                        alt={t(li.name)}
                        className="w-full h-full object-contain"
                      />
                      {li.qty > 1 && (
                        <span className="absolute -bottom-0.5 -right-0.5 px-[4px] h-[14px] rounded-xs-token bg-[#1A1A1A]/75 text-white text-[9px] leading-[14px] font-semibold tabular-nums">
                          x{li.qty}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="text-right shrink-0 pl-[6px]">
                  <p className="text-[14px] leading-[18px] font-bold font-price text-heading tabular-nums">
                    &#36;{order.total.toFixed(2)}
                  </p>
                  <p className="text-[11px] leading-[14px] text-[#858585] mt-[2px]">
                    {isTc
                      ? `${order.itemCount} 件貨品`
                      : `${order.itemCount} ${order.itemCount === 1 ? 'item' : 'items'}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] leading-[14px] text-[#858585]">
                <span>{order.createdAt}</span>
                <span className="tabular-nums">#{order.id}</span>
              </div>

              <div className="flex items-center justify-end gap-[6px] pt-[2px] flex-wrap">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showToast(
                      isTc
                        ? `正在查看電子收據 #${order.id}`
                        : `Viewing E-Receipt #${order.id}`
                    );
                  }}
                  className="h-[30px] px-[10px] rounded-sm-token border border-[#E0E0E0] text-[12px] text-[#1A1A1A] font-medium active:bg-subtle"
                >
                  {t('E-Receipt')}
                </button>
                {hasRefundCases ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const latestCase = order.refundCaseIds![order.refundCaseIds!.length - 1];
                      openRefundDetail(latestCase);
                    }}
                    className="h-[30px] px-[10px] rounded-sm-token border border-[#E0E0E0] text-[12px] text-[#1A1A1A] font-medium active:bg-subtle"
                  >
                    {t('Refund Details')}
                  </button>
                ) : (
                  hasRefundableItems && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openRefundForOrder(order.id);
                      }}
                      className="h-[30px] px-[10px] rounded-sm-token border border-[#E0E0E0] text-[12px] text-[#1A1A1A] font-medium active:bg-subtle"
                    >
                      {t('Refund')}
                    </button>
                  )
                )}
                {showReviewCta && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openFeedbackForOrder(order.id);
                    }}
                    className="h-[30px] px-[10px] rounded-sm-token border border-[#E0E0E0] text-[12px] text-[#1A1A1A] font-medium active:bg-subtle"
                  >
                    {t('Review')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => handleBuyAgain(e, order)}
                  className="h-[30px] px-[12px] rounded-btn bg-brand text-on-brand text-[12px] font-semibold active:opacity-90"
                >
                  {t('Buy Again')}
                </button>
              </div>
            </article>
          );
        })}

        {filteredOrders.length === 0 && (
          <div className="bg-card rounded-lg-token p-10 text-center space-y-3">
            <p className="text-[13px] text-[#858585]">{t('No orders found in this tab.')}</p>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="h-[36px] px-[16px] rounded-btn bg-brand text-on-brand text-[13px] font-semibold active:opacity-90"
            >
              {t('Start Shopping')}
            </button>
          </div>
        )}

        {/* You May Like */}
        <section className="pt-[8px]">
          <div className="flex items-center justify-between px-[4px] mb-[8px]">
            <h2 className="text-[16px] leading-[24px] font-bold font-heading text-heading">
              {t('You May Like')}
            </h2>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-[2px] text-[12px] text-[#666666]"
            >
              <span>{t('See all')}</span>
              <BrandIcon name="chevron-right" size={14} color="#666666" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-[8px]">
            {youMayLike.map((p) => (
              <ProductCard key={p.id} product={p} variant="grid" />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
