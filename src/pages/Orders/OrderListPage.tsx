import React, { useMemo, useState } from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { CurvedFolderTabs } from '../../components/shared/CurvedFolderTabs';
import { ProductCard } from '../../components/shared/ProductCard';
import { PRODUCTS } from '../../data/catalog';
import { useI18n } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import type { OrderRecord } from '../../types';
import { BuyAgainDrawer } from './BuyAgainDrawer';
import { getOrdersWithOfflineFallback } from './orderDemoFallback';

const STATUS_TABS = ['All', 'To Pay', 'To Ship', 'To Receive', 'To Review'] as const;

function splitPriceParts(amount: number) {
  const [intPart, decPart] = amount.toFixed(2).split('.');
  return { intPart, decPart };
}

export const OrderListPage: React.FC = () => {
  const { isTc, isMp, t } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const navigate = useAppStore((s) => s.navigate);
  const openOrderDetail = useAppStore((s) => s.openOrderDetail);
  const openRefundForOrder = useAppStore((s) => s.openRefundForOrder);
  const openRefundDetail = useAppStore((s) => s.openRefundDetail);
  const openFeedbackForOrder = useAppStore((s) => s.openFeedbackForOrder);
  const showToast = useAppStore((s) => s.showToast);
  const storeOrders = useAppStore((s) => s.orders);

  const [channel, setChannel] = useState<'online' | 'instore'>('online');
  const [statusTab, setStatusTab] = useState<(typeof STATUS_TABS)[number]>('All');
  const [query, setQuery] = useState('');
  const [buyAgainOrder, setBuyAgainOrder] = useState<OrderRecord | null>(null);

  const orders = useMemo(
    () => getOrdersWithOfflineFallback(storeOrders),
    [storeOrders]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.channel !== channel) return false;
      if (statusTab !== 'All') {
        if (statusTab === 'To Review') {
          if (o.statusTab !== 'To Review' || (o.channel === 'online' && o.reviewed)) {
            return false;
          }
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
    [
      'nissin-case',
      'bin-180-wine',
      'belena-shiraz',
      'jumbo-blueberry',
      'zespri-kiwi',
      'fuji-apple',
    ].includes(p.id)
  );

  const formatOrderTitle = (title: string) => {
    const branded = isMp ? title.replace(/^Wellcome\b/i, 'Market Place') : title;
    return t(branded);
  };

  const smallBtnRadius = isMp ? 'rounded-none' : 'rounded-[4px]';

  const handleOpenBuyAgain = (e: React.MouseEvent, order: OrderRecord) => {
    e.stopPropagation();
    setBuyAgainOrder(order);
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[28px]">
      {/* Sticky Top Search Header (Figma 5981:285511) */}
      <header className="sticky top-0 z-30 bg-card pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={t('Back')}
            className="w-[32px] h-[32px] flex items-center justify-center shrink-0"
          >
            <BrandIcon name="chevron-left" size={24} color="#1A1A1A" />
          </button>

          <div className="h-[36px] flex-1 rounded-input border border-[#E0E0E0] bg-card flex items-center pl-[10px] pr-[4px] gap-[6px]">
            <BrandIcon
              name="search"
              size={16}
              color="#858585"
              className="shrink-0"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search products')}
              className="flex-1 min-w-0 text-[13px] text-[#1A1A1A] placeholder:text-[#858585] bg-transparent outline-none"
            />
            <button
              type="button"
              aria-label="Scan receipt QR"
              onClick={() =>
                showToast(
                  isTc
                    ? '已開啟收據二維碼掃描器'
                    : 'Receipt QR scanner opened'
                )
              }
              className="w-[26px] h-[26px] flex items-center justify-center shrink-0 active:opacity-70"
            >
              <BrandIcon name="qr-scan" size={16} color="#666666" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (query.trim()) {
                  showToast(
                    isTc
                      ? `已篩選「${query.trim()}」`
                      : `Filtered by "${query.trim()}"`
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
      </header>

      {/* Channel Switch: Online Order / In-store (scrolls naturally, non-sticky) */}
      <CurvedFolderTabs
        tabs={[
          { id: 'online', label: 'Online Order' },
          { id: 'instore', label: 'In-store' },
        ]}
        activeId={channel}
        onChange={(id) => {
          setChannel(id as 'online' | 'instore');
          setStatusTab('All');
        }}
      />

      {/* 5 Status Tabs — Sticky directly under top nav bar (Figma _Tabs states 1532:11897) */}
      <div className="sticky top-[calc(48px+env(safe-area-inset-top))] z-20 bg-card border-b border-[#EFEFEF] h-[48px] px-[12px] flex items-center justify-between overflow-x-auto no-scrollbar">
        {STATUS_TABS.map((tab) => {
          const active = statusTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`min-w-[52px] h-[48px] px-[10px] inline-flex flex-col items-center justify-center relative shrink-0 whitespace-nowrap text-[14px] leading-[20px] transition-colors ${
                active
                  ? 'text-brand font-bold'
                  : 'text-[#3D3D3D] font-normal'
              }`}
            >
              <span>{t(tab)}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 min-w-[28px] w-[60%] h-[2px] bg-brand"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Order Cards */}
      <div className="mp-edge-stack px-[8px] pt-[8px] flex flex-col gap-[8px]">
        {filteredOrders.map((order) => {
          const isOffline = order.channel === 'instore';
          const hasRefundCases = Boolean(
            order.refundCaseIds && order.refundCaseIds.length > 0
          );
          const hasRefundableItems = order.lineItems.some(
            (li) => li.qty > (li.refundedQty ?? 0)
          );
          const showReviewCta = isOffline
            ? true
            : (order.status === 'Completed' || order.statusTab === 'To Review') &&
              !order.reviewed;
          const totalParts = splitPriceParts(order.total);

          return (
            <article
              key={order.id}
              onClick={() => openOrderDetail(order.id)}
              className="bg-card rounded-card p-[16px] cursor-pointer active:opacity-95"
            >
              <div className="flex items-center justify-between gap-[8px]">
                <h2 className="text-[15px] leading-[20px] font-bold font-heading text-heading truncate">
                  {formatOrderTitle(order.title)}
                </h2>
                <span className="text-[12px] leading-[16px] text-[#3D3D3D] shrink-0">
                  {t(order.status)}
                </span>
              </div>

              {/* Fulfillment / Channel Capsule + Status Tags */}
              <div className="mt-[6px] flex items-center gap-[6px] flex-wrap">
                <span className="inline-flex items-center gap-[4px] bg-subtle px-[6px] py-[2px] rounded-xs-token text-[11px] leading-[14px] text-[#3D3D3D]">
                  <BrandIcon
                    name={
                      isOffline
                        ? 'store'
                        : order.fulfillmentMode === 'delivery'
                          ? 'truck'
                          : 'cnc-bag'
                    }
                    size={14}
                    color="var(--color-brand-primary)"
                  />
                  {t(
                    isOffline
                      ? 'In-store orders'
                      : order.fulfillmentMode === 'delivery'
                        ? 'Home Delivery'
                        : 'Click & collect'
                  )}
                </span>
                {hasRefundCases && (
                  <span className="inline-flex items-center bg-brand-50 text-brand px-[6px] py-[2px] rounded-xs-token text-[10px] leading-[14px] font-semibold">
                    {t('Refund Requested')}
                  </span>
                )}
                {!isOffline && order.reviewed && (
                  <span className="inline-flex items-center bg-[#EAF7EF] text-[#178A4A] px-[6px] py-[2px] rounded-xs-token text-[10px] leading-[14px] font-semibold">
                    {t('Reviewed')}
                  </span>
                )}
              </div>

              {/* 56x56 Borderless Thumbnails + Split Price */}
              <div className="mt-[12px] flex items-center justify-between gap-[8px]">
                <div className="flex items-center gap-[8px] overflow-x-auto no-scrollbar">
                  {order.lineItems.map((li) => (
                    <div
                      key={li.key}
                      className="relative w-[56px] h-[56px] rounded-sm-token bg-white flex items-center justify-center shrink-0 overflow-hidden"
                    >
                      <img
                        src={li.image}
                        alt={t(li.name)}
                        className="w-full h-full object-contain"
                      />
                      {li.qty > 1 && (
                        <span className="absolute bottom-0 right-0 px-[4px] h-[15px] rounded-xs-token bg-[#1A1A1A]/75 text-white text-[9px] leading-[15px] font-semibold tabular-nums">
                          x{li.qty}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="text-right shrink-0 pl-[6px]">
                  <p className="inline-flex items-baseline font-bold font-price text-heading tabular-nums">
                    <span className="text-[11px] leading-[13px]">&#36;</span>
                    <span className="text-[16px] leading-[18px]">
                      {totalParts.intPart}
                    </span>
                    <span className="text-[11px] leading-[13px]">
                      .{totalParts.decPart}
                    </span>
                  </p>
                  <p className="text-[11px] leading-[14px] text-[#858585] mt-[2px]">
                    {isTc
                      ? `${order.itemCount} 件貨品`
                      : `${order.itemCount} ${order.itemCount === 1 ? 'item' : 'items'}`}
                  </p>
                </div>
              </div>

              {/* Timestamp Row (order # removed per 1:1 spec) */}
              <div className="mt-[10px] flex items-center text-[11px] leading-[14px] text-[#858585] tabular-nums">
                <span>{order.createdAt}</span>
              </div>

              {/* Card Action Buttons */}
              <div className="mt-[12px] flex items-center justify-end gap-[6px] flex-wrap">
                {isOffline && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      showToast(
                        isTc
                          ? `正在查看電子發票 #${isMp ? order.id.replace(/^WE/, 'MP') : order.id}`
                          : `Viewing E-invoice #${isMp ? order.id.replace(/^WE/, 'MP') : order.id}`
                      );
                    }}
                    className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] text-[#1A1A1A] font-semibold active:bg-subtle`}
                  >
                    {t('E-invoice')}
                  </button>
                )}

                {hasRefundCases ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const latestCase =
                        order.refundCaseIds![order.refundCaseIds!.length - 1];
                      openRefundDetail(latestCase);
                    }}
                    className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] text-[#1A1A1A] font-semibold active:bg-subtle`}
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
                      className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] text-[#1A1A1A] font-semibold active:bg-subtle`}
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
                    className={`h-[32px] px-[12px] ${smallBtnRadius} border border-[#D6D6D6] bg-card text-[12px] text-[#1A1A1A] font-semibold active:bg-subtle`}
                  >
                    {t('Review')}
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => handleOpenBuyAgain(e, order)}
                  className={`h-[32px] px-[12px] ${smallBtnRadius} bg-brand text-on-brand text-[12px] font-semibold active:opacity-90`}
                >
                  {t('Buy Again')}
                </button>
              </div>
            </article>
          );
        })}

        {filteredOrders.length === 0 && (
          <div className="bg-card rounded-card p-10 text-center space-y-3">
            <p className="text-[13px] text-[#858585]">
              {t('No orders found in this tab.')}
            </p>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="h-[36px] px-[16px] rounded-btn bg-brand text-on-brand text-[13px] font-semibold active:opacity-90"
            >
              {t('Start Shopping')}
            </button>
          </div>
        )}

        {/* You May Like (6 Items) */}
        <section className="pt-[8px] px-[4px]">
          <div className="flex items-center justify-between mb-[8px]">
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

      {/* Design-System BuyAgainDrawer */}
      <BuyAgainDrawer
        open={Boolean(buyAgainOrder)}
        order={buyAgainOrder}
        onClose={() => setBuyAgainOrder(null)}
      />
    </div>
  );
};
