import React, { useMemo, useState } from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { FilterPill } from '../../components/shared/FilterPill';
import { SearchBar } from '../../components/shared/SearchBar';
import { useI18n } from '../../i18n/mpTc';
import { useAppStore } from '../../store/useAppStore';

type FaqCategoryId = 'all' | 'delivery' | 'orders' | 'payment' | 'promos';

interface FaqCategory {
  id: FaqCategoryId;
  labelEn: string;
  labelTc: string;
}

interface FaqItem {
  id: string;
  category: Exclude<FaqCategoryId, 'all'>;
  categoryLabelEn: string;
  categoryLabelTc: string;
  questionEn: string;
  questionTc: string;
  answerEn: string;
  answerTc: string;
  keywords: string[];
}

const FAQ_CATEGORIES: readonly FaqCategory[] = [
  { id: 'all', labelEn: 'All', labelTc: '全部' },
  { id: 'delivery', labelEn: 'Delivery & Pick-up', labelTc: '送貨及自取' },
  { id: 'orders', labelEn: 'Orders & Refunds', labelTc: '訂單及退款' },
  { id: 'payment', labelEn: 'yuu & Payment', labelTc: 'yuu 積分及付款' },
  { id: 'promos', labelEn: 'Promotions', labelTc: '優惠活動' },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-free-delivery',
    category: 'delivery',
    categoryLabelEn: 'Delivery & Pick-up',
    categoryLabelTc: '送貨及自取',
    questionEn: 'What are the free delivery and Click & Collect thresholds?',
    questionTc: '送貨上門及網購店取的免運費門檻是多少？',
    answerEn:
      'Orders of $399 or above enjoy free standard home delivery (otherwise a $50 delivery fee applies). For Click & Collect store pick-up, orders of $150 or above waive the pick-up service fee.',
    answerTc:
      '網上購物滿 $399 即享免費送貨上門服務（未滿門檻將收取 $50 運費）；選擇「網購店取」滿 $150 即可免除門市自取服務費。',
    keywords: ['free delivery', 'threshold', '399', '150', 'click & collect', '免運', '門檻', '自取'],
  },
  {
    id: 'faq-delivery-slot',
    category: 'delivery',
    categoryLabelEn: 'Delivery & Pick-up',
    categoryLabelTc: '送貨及自取',
    questionEn: 'How can I change my delivery time slot after placing an order?',
    questionTc: '下單後如何更改送貨時段？',
    answerEn:
      'Go to Me > My Orders, open the order under "To Ship", and tap "Change Time Slot" at least 4 hours before your scheduled window. Once the order is packed for dispatch, slots can no longer be edited.',
    answerTc:
      '請前往「我的帳戶 > 我的訂單」打開「待發貨」訂單詳情，於原定送貨時段開始前最少 4 小時點擊「更改送貨時段」；若貨品已進入分揀派送階段則無法更改。',
    keywords: ['time slot', 'reschedule', 'delivery', '改時間', '送貨時段', '訂單'],
  },
  {
    id: 'faq-cnc-qr',
    category: 'delivery',
    categoryLabelEn: 'Delivery & Pick-up',
    categoryLabelTc: '送貨及自取',
    questionEn: 'How do I use my Click & Collect QR code at the store?',
    questionTc: '門市自取二維碼如何使用？',
    answerEn:
      'Once you receive the "Ready to pick up" notification, visit the designated Click & Collect counter at your selected store and present the Pick-up QR Code inside Order Detail for instant collection.',
    answerTc:
      '當您收到「可於門市取貨」通知後，請前往所選門市的「網購店取」專櫃，出示訂單詳情頁內的取貨二維碼，店員掃描後即可快速領取貨品。',
    keywords: ['qr', 'pickup', 'pick up', 'in store', '自取', '二維碼', '門市'],
  },
  {
    id: 'faq-fresh-refund',
    category: 'orders',
    categoryLabelEn: 'Orders & Refunds',
    categoryLabelTc: '訂單及退款',
    questionEn: 'How do I request a refund if fresh items are missing or damaged?',
    questionTc: '生鮮商品缺貨或破損如何申請退款？',
    answerEn:
      'Tap Me > Refund (or open the completed order and select "Request Refund") within 24 hours of delivery. Select the affected items, upload up to 6 photos, and our team will process your refund within 1–3 working days.',
    answerTc:
      '如發現生鮮貨品缺漏或品質破損，請於收貨後 24 小時內前往「我的帳戶 > 退款 / 售後」或訂單詳情點擊「申請退款」，選擇受影響貨品並上傳照片，我們將於 1 至 3 個工作天內完成審核及退款。',
    keywords: ['refund', 'damaged', 'missing', 'fresh', '退款', '生鮮', '破損', '缺貨'],
  },
  {
    id: 'faq-multi-buy',
    category: 'promos',
    categoryLabelEn: 'Promotions',
    categoryLabelTc: '優惠活動',
    questionEn: 'How do mix-and-match multi-buy promotions (e.g., 20% Off 2+ or Buy 2 for $30) work?',
    questionTc: '多件優惠（如 2 件 8 折 / 買 2 件 $30）如何跨商品湊單？',
    answerEn:
      'Products carrying the same promotion tag can be mixed and matched freely. Tap the promotion banner in Cart or use Smart Tips to view all eligible items; the discount applies automatically once the required quantity is selected.',
    answerTc:
      '凡附有相同優惠標籤的商品均可自由跨款混搭湊單。您可在購物車點擊優惠橫幅或進入「湊單推薦」瀏覽所有適用貨品，選購達指定件數即自動扣減優惠。',
    keywords: ['promo', 'multi-buy', 'mix and match', '20% off', 'smart tips', '湊單', '多件優惠', '8折'],
  },
  {
    id: 'faq-enjoy-card',
    category: 'payment',
    categoryLabelEn: 'yuu & Payment',
    categoryLabelTc: 'yuu 積分及付款',
    questionEn: 'How do I link my Hang Seng enJoy Card to enjoy 8% off on enJoy Day?',
    questionTc: '恒生 enJoy 卡如何綁定並享 92 折優惠？',
    answerEn:
      'Add your Hang Seng enJoy Card under Me > My Card and set it as your default payment card, and ensure your yuu ID is linked in Me > yuu ID. On the 3rd, 13th, and 23rd of each month, qualifying orders enjoy 8% off plus 3x yuu Points.',
    answerTc:
      '請於「我的帳戶 > 我的銀行卡」新增您的恒生 enJoy 卡並設為預設付款卡，同時確認已於「yuu ID」頁完成綁定。逢每月 3、13、23 號消費達指定金額即可享 92 折及 3 倍 yuu 積分。',
    keywords: ['enjoy', 'hang seng', '8% off', '92折', '恒生', '銀行卡', 'my card'],
  },
  {
    id: 'faq-yuu-points',
    category: 'payment',
    categoryLabelEn: 'yuu & Payment',
    categoryLabelTc: 'yuu 積分及付款',
    questionEn: 'When are yuu Points credited after checkout and how can I use them?',
    questionTc: 'yuu 積分何時到賬及如何使用？',
    answerEn:
      'Base yuu Points are credited within 24 hours after your order is completed or picked up, while bonus campaign points arrive within 7 days. Every 200 yuu Points equals $1 and can be redeemed as cash vouchers or directly at checkout.',
    answerTc:
      '基本 yuu 積分一般於訂單完成送貨或門市取貨後 24 小時內入賬，額外推廣積分將於 7 天內發放。每 200 yuu 積分等值 $1，可於結帳時直接折抵現金或兌換獎賞。',
    keywords: ['yuu', 'points', 'credit', 'redeem', '積分', '到賬', '兌換'],
  },
  {
    id: 'faq-e-receipt',
    category: 'orders',
    categoryLabelEn: 'Orders & Refunds',
    categoryLabelTc: '訂單及退款',
    questionEn: 'Where can I view or download my digital e-receipt?',
    questionTc: '電子收據如何查看及下載？',
    answerEn:
      'Open Me > My Orders and tap any completed online or in-store order to view the itemized breakdown, applied promotions, and yuu Points earned. You can also access recent in-store receipts via the In-Store mode order tab.',
    answerTc:
      '您可於「我的帳戶 > 我的訂單」點選任何已完成之網購或門市訂單，查看商品明細、折扣金額及所賺取的 yuu 積分；線下門市電子收據亦可於「門市模式」訂單分頁隨時查閱。',
    keywords: ['receipt', 'invoice', 'e-receipt', '收據', '電子收據', '發票'],
  },
];

export const HelpCenterPage: React.FC = () => {
  const { isTc, isMp } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const showToast = useAppStore((s) => s.showToast);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FaqCategoryId>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'faq-free-delivery': true,
  });

  const filteredFaqs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        item.questionEn,
        item.questionTc,
        item.answerEn,
        item.answerTc,
        ...item.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [searchQuery, selectedCategory]);

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[32px]">
      {/* Sticky 48px White Navigation Bar */}
      <header className="sticky top-0 z-30 bg-card pt-[env(safe-area-inset-top)] border-b border-[var(--color-border-subtle)]">
        <div className="h-[48px] px-[12px] flex items-center justify-between gap-[8px]">
          <button
            type="button"
            onClick={goBack}
            aria-label={isTc ? '返回' : 'Go back'}
            className="w-[36px] h-[36px] flex items-center justify-center rounded-full active:bg-subtle shrink-0"
          >
            <BrandIcon
              name="chevron-left"
              size={24}
              color="var(--color-icon-primary)"
            />
          </button>

          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading app-nav-title truncate">
            {isTc ? '幫助中心' : 'Help Center'}
          </h1>

          <div className="w-[36px] h-[36px] shrink-0" aria-hidden="true" />
        </div>
      </header>

      {/* Search + Category Filter Header */}
      <section className="bg-card px-[12px] pt-[12px] pb-[12px] border-b border-[var(--color-border-subtle)] space-y-[10px]">
        <SearchBar
          state="activate"
          showScanIcon={false}
          showSearchButton={false}
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery('')}
          onSubmit={(val) => setSearchQuery(val)}
          placeholder={
            isTc
              ? '搜尋常見問題、送貨、退款、yuu 積分…'
              : 'Search FAQs, delivery, refunds, yuu...'
          }
          inputAriaLabel={isTc ? '搜尋常見問題' : 'Search FAQs'}
        />

        <div className="flex items-center gap-[8px] overflow-x-auto no-scrollbar pb-[2px]">
          {FAQ_CATEGORIES.map((cat) => (
            <FilterPill
              key={cat.id}
              size="sm"
              selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {isTc ? cat.labelTc : cat.labelEn}
            </FilterPill>
          ))}
        </div>
      </section>

      <div className={`pt-[12px] space-y-[12px] ${isMp ? '' : 'px-[12px]'}`}>
        {/* Section Title + Count */}
        <div className={`flex items-center justify-between ${isMp ? 'px-[16px]' : 'px-[2px]'}`}>
          <h2 className="text-[14px] leading-[20px] font-bold text-heading font-heading">
            {isTc ? '常見問題 Q&A' : 'Frequently Asked Questions'}
          </h2>
          <span className="text-[11px] leading-[16px] text-[#666666] tabular-nums">
            {isTc ? `共 ${filteredFaqs.length} 項` : `${filteredFaqs.length} topics`}
          </span>
        </div>

        {/* Accordion Q&A List */}
        {filteredFaqs.length === 0 ? (
          <section className="bg-card rounded-card border border-[var(--color-border-subtle)] px-[20px] py-[32px] text-center space-y-[8px]">
            <div
              className="w-[44px] h-[44px] mx-auto rounded-card flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-brand-tint)' }}
            >
              <BrandIcon
                name="search"
                size={22}
                color="var(--color-brand-primary)"
              />
            </div>
            <p className="text-[14px] leading-[20px] font-semibold text-[#1A1A1A]">
              {isTc ? '找不到相符的常見問題' : 'No matching questions found'}
            </p>
            <p className="text-[12px] leading-[18px] text-[#666666]">
              {isTc
                ? '請嘗試其他關鍵字或切換分類查看全部解答。'
                : 'Try a different keyword or reset the category filter.'}
            </p>
            <div className="pt-[4px]">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="h-[34px] px-[14px] rounded-btn border border-[var(--color-border-default)] bg-white text-[12px] font-semibold text-[#1A1A1A] active:bg-subtle"
              >
                {isTc ? '顯示全部問題' : 'Reset Filters'}
              </button>
            </div>
          </section>
        ) : (
          <section className="bg-card rounded-card border border-[var(--color-border-subtle)] divide-y divide-[var(--color-border-subtle)] overflow-hidden">
            {filteredFaqs.map((item) => {
              const isExpanded = Boolean(expandedIds[item.id]);
              return (
                <div key={item.id} className="bg-card">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleItem(item.id)}
                    className="w-full px-[14px] py-[14px] flex items-start justify-between gap-[10px] text-left active:bg-subtle/60 transition-colors"
                  >
                    <div className="flex-1 min-w-0 space-y-[4px]">
                      <span
                        className="inline-block px-[6px] py-[1px] text-[10px] leading-[14px] font-semibold"
                        style={{
                          backgroundColor: isMp ? '#F3F8F5' : '#FFF0F2',
                          color: 'var(--color-brand-primary)',
                          borderRadius: isMp ? '0px' : '4px',
                        }}
                      >
                        {isTc ? item.categoryLabelTc : item.categoryLabelEn}
                      </span>
                      <p className="text-[13.5px] leading-[19px] font-semibold text-[#1A1A1A]">
                        {isTc ? item.questionTc : item.questionEn}
                      </p>
                    </div>
                    <span
                      className={`w-[24px] h-[24px] flex items-center justify-center shrink-0 mt-[2px] transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    >
                      <BrandIcon
                        name="chevron-down"
                        size={18}
                        color="#666666"
                      />
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-[14px] pb-[14px] pt-[2px]">
                      <div
                        className="px-[12px] py-[10px] rounded-card text-[12.5px] leading-[19px] text-[#3D3D3D]"
                        style={{
                          backgroundColor: isMp ? '#F7F5F0' : '#F7F7F7',
                        }}
                      >
                        {isTc ? item.answerTc : item.answerEn}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Bottom Online Customer Service Card */}
        <section
          className="bg-card rounded-card border p-[16px] space-y-[12px]"
          style={{
            borderColor: isMp ? '#DDB97D' : 'var(--color-border-subtle)',
          }}
        >
          <div className="flex items-start gap-[10px]">
            <div
              className="w-[40px] h-[40px] rounded-card flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isMp ? '#28443C' : '#FFF0F2',
              }}
            >
              <BrandIcon
                name="help-agent"
                size={22}
                color={isMp ? '#DDB97D' : '#E40032'}
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[15px] leading-[20px] font-bold text-heading font-heading">
                {isTc ? '仍需協助？' : 'Still need help?'}
              </h3>
              <p className="mt-[2px] text-[12px] leading-[17px] text-[#666666]">
                {isTc
                  ? '如有任何訂單、送貨或帳戶查詢，歡迎聯絡我們的客服團隊。'
                  : 'Our customer care specialists are happy to assist with your order or account.'}
              </p>
              <div className="mt-[6px] inline-flex items-center gap-[5px] text-[11px] leading-[15px] font-medium text-[#3D3D3D]">
                <BrandIcon name="time-outline" size={13} color="#666666" />
                <span>
                  {isTc
                    ? '服務時間：每日 09:00 - 22:00'
                    : 'Service Hours: Daily 09:00 - 22:00'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              showToast(
                isTc
                  ? '正在為您接通線上客服（服務時間 09:00 - 22:00）'
                  : 'Connecting to Online Chat (09:00 - 22:00)...'
              )
            }
            className="w-full h-[42px] rounded-btn bg-brand text-on-brand text-[14px] leading-[20px] font-bold inline-flex items-center justify-center gap-[6px] active:opacity-90 transition-opacity"
          >
            <BrandIcon name="help-agent" size={18} color="#FFFFFF" />
            <span>{isTc ? '聯絡線上客服' : 'Online Chat'}</span>
          </button>
        </section>
      </div>
    </div>
  );
};
