import React, { useMemo, useState } from 'react';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useI18n } from '../../i18n/mpTc';
import { useAppStore } from '../../store/useAppStore';

type CardNetwork = 'Visa' | 'Mastercard';
type BankKey = 'hangseng' | 'hsbc' | 'scb' | 'bochk' | 'citi';

interface SavedCardItem {
  id: string;
  bankKey: BankKey;
  bankNameEn: string;
  bankNameTc: string;
  cardNameEn: string;
  cardNameTc: string;
  network: CardNetwork;
  last4: string;
  expiry: string;
  holder: string;
  isDefault: boolean;
  perkEn: string;
  perkTc: string;
  gradient: string;
  badgeColor: string;
}

interface BankPreset {
  key: BankKey;
  nameEn: string;
  nameTc: string;
  defaultCardEn: string;
  defaultCardTc: string;
  defaultNetwork: CardNetwork;
  perkEn: string;
  perkTc: string;
  gradient: string;
  badgeColor: string;
}

const BANK_PRESETS: readonly BankPreset[] = [
  {
    key: 'hangseng',
    nameEn: 'Hang Seng Bank',
    nameTc: '恒生銀行',
    defaultCardEn: 'Hang Seng enJoy Visa Platinum',
    defaultCardTc: '恒生 enJoy Visa 白金卡',
    defaultNetwork: 'Visa',
    perkEn: 'Enjoy 8% off on 3rd, 13th & 23rd + 3x yuu Points',
    perkTc: '逢 3、13、23 號享 92 折 + 3 倍 yuu 積分',
    gradient: 'linear-gradient(135deg, #0E4D37 0%, #166A4D 60%, #1F845F 100%)',
    badgeColor: '#0E4D37',
  },
  {
    key: 'hsbc',
    nameEn: 'HSBC',
    nameTc: '滙豐銀行',
    defaultCardEn: 'HSBC Red Mastercard',
    defaultCardTc: 'HSBC Red Mastercard',
    defaultNetwork: 'Mastercard',
    perkEn: '4% RewardCash on online supermarket spend',
    perkTc: '網上超市簽賬享高達 4%「獎賞錢」',
    gradient: 'linear-gradient(135deg, #A40D1A 0%, #D91C2B 60%, #EE3E49 100%)',
    badgeColor: '#C41624',
  },
  {
    key: 'scb',
    nameEn: 'Standard Chartered',
    nameTc: '渣打銀行',
    defaultCardEn: 'Standard Chartered Simply Cash Visa',
    defaultCardTc: '渣打 Simply Cash Visa 卡',
    defaultNetwork: 'Visa',
    perkEn: '1.5% unlimited cash rebate',
    perkTc: '1.5% 無上限現金回贈',
    gradient: 'linear-gradient(135deg, #0D3A5F 0%, #185B8E 58%, #21765C 100%)',
    badgeColor: '#134D7B',
  },
  {
    key: 'bochk',
    nameEn: 'BOC Hong Kong',
    nameTc: '中銀香港',
    defaultCardEn: 'BOC Chill Card',
    defaultCardTc: '中銀 Chill Card',
    defaultNetwork: 'Mastercard',
    perkEn: 'Up to 5% cash rebate on mobile & online spend',
    perkTc: '手機及網上簽賬享高達 5% 現金回贈',
    gradient: 'linear-gradient(135deg, #6F1228 0%, #9E1B3A 62%, #B8354D 100%)',
    badgeColor: '#8D1734',
  },
  {
    key: 'citi',
    nameEn: 'Citibank HK',
    nameTc: '花旗銀行',
    defaultCardEn: 'Citi Cash Back Card',
    defaultCardTc: 'Citi Cash Back 信用卡',
    defaultNetwork: 'Mastercard',
    perkEn: '2% rebate on dining & local supermarket purchases',
    perkTc: '食肆及本地超市簽賬享 2% 回贈',
    gradient: 'linear-gradient(135deg, #12335C 0%, #1D4E89 65%, #2D6CB5 100%)',
    badgeColor: '#1D4E89',
  },
];

const INITIAL_CARDS: SavedCardItem[] = [
  {
    id: 'card-hangseng-8821',
    bankKey: 'hangseng',
    bankNameEn: 'Hang Seng Bank',
    bankNameTc: '恒生銀行',
    cardNameEn: 'Hang Seng enJoy Visa Platinum',
    cardNameTc: '恒生 enJoy Visa 白金卡',
    network: 'Visa',
    last4: '8821',
    expiry: '09/29',
    holder: 'LUCY CHAN',
    isDefault: true,
    perkEn: 'Enjoy 8% off on 3rd, 13th & 23rd + 3x yuu Points',
    perkTc: '逢 3、13、23 號享 92 折 + 3 倍 yuu 積分',
    gradient: 'linear-gradient(135deg, #0E4D37 0%, #166A4D 60%, #1F845F 100%)',
    badgeColor: '#0E4D37',
  },
  {
    id: 'card-hsbc-4920',
    bankKey: 'hsbc',
    bankNameEn: 'HSBC',
    bankNameTc: '滙豐銀行',
    cardNameEn: 'HSBC Red Mastercard',
    cardNameTc: 'HSBC Red Mastercard',
    network: 'Mastercard',
    last4: '4920',
    expiry: '11/28',
    holder: 'LUCY CHAN',
    isDefault: false,
    perkEn: '4% RewardCash on online supermarket spend',
    perkTc: '網上超市簽賬享高達 4%「獎賞錢」',
    gradient: 'linear-gradient(135deg, #A40D1A 0%, #D91C2B 60%, #EE3E49 100%)',
    badgeColor: '#C41624',
  },
  {
    id: 'card-scb-1065',
    bankKey: 'scb',
    bankNameEn: 'Standard Chartered',
    bankNameTc: '渣打銀行',
    cardNameEn: 'Standard Chartered Simply Cash Visa',
    cardNameTc: '渣打 Simply Cash Visa 卡',
    network: 'Visa',
    last4: '1065',
    expiry: '05/28',
    holder: 'LUCY CHAN',
    isDefault: false,
    perkEn: '1.5% unlimited cash rebate',
    perkTc: '1.5% 無上限現金回贈',
    gradient: 'linear-gradient(135deg, #0D3A5F 0%, #185B8E 58%, #21765C 100%)',
    badgeColor: '#134D7B',
  },
];

function formatCardInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function detectNetworkFromDigits(digits: string): CardNetwork | null {
  if (digits.startsWith('4')) return 'Visa';
  if (digits.startsWith('5') || digits.startsWith('2')) return 'Mastercard';
  return null;
}

export const MyCardPage: React.FC = () => {
  const { isTc, isMp } = useI18n();
  const goBack = useAppStore((s) => s.goBack);
  const showToast = useAppStore((s) => s.showToast);
  const userProfile = useAppStore((s) => s.userProfile);

  const [cards, setCards] = useState<SavedCardItem[]>(INITIAL_CARDS);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Add card form state
  const [selectedBankKey, setSelectedBankKey] = useState<BankKey>('hangseng');
  const [selectedNetwork, setSelectedNetwork] = useState<CardNetwork>('Visa');
  const [cardNumberInput, setCardNumberInput] = useState('');
  const [expiryInput, setExpiryInput] = useState('');
  const [holderInput, setHolderInput] = useState(
    (userProfile.name || 'LUCY CHAN').toUpperCase() === 'LUCY'
      ? 'LUCY CHAN'
      : (userProfile.name || 'LUCY CHAN').toUpperCase()
  );
  const [setAsDefaultNew, setSetAsDefaultNew] = useState(true);

  const selectedBankPreset = useMemo(
    () => BANK_PRESETS.find((b) => b.key === selectedBankKey) ?? BANK_PRESETS[0],
    [selectedBankKey]
  );

  const openAddDrawer = () => {
    setSelectedBankKey('hangseng');
    setSelectedNetwork('Visa');
    setCardNumberInput('');
    setExpiryInput('');
    setHolderInput('LUCY CHAN');
    setSetAsDefaultNew(true);
    setDrawerOpen(true);
  };

  const handleCardNumberChange = (value: string) => {
    const formatted = formatCardInput(value);
    setCardNumberInput(formatted);
    const digits = formatted.replace(/\D/g, '');
    const detected = detectNetworkFromDigits(digits);
    if (detected) {
      setSelectedNetwork(detected);
    }
  };

  const handleSelectBank = (preset: BankPreset) => {
    setSelectedBankKey(preset.key);
    const digits = cardNumberInput.replace(/\D/g, '');
    if (!detectNetworkFromDigits(digits)) {
      setSelectedNetwork(preset.defaultNetwork);
    }
  };

  const handleSetDefault = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => ({
        ...c,
        isDefault: c.id === cardId,
      }))
    );
    showToast(isTc ? '已更新預設付款銀行卡' : 'Default payment card updated');
  };

  const handleRemoveCard = (cardId: string) => {
    setCards((prev) => {
      const target = prev.find((c) => c.id === cardId);
      const remaining = prev.filter((c) => c.id !== cardId);
      if (target?.isDefault && remaining.length > 0) {
        return remaining.map((c, idx) => ({
          ...c,
          isDefault: idx === 0,
        }));
      }
      return remaining;
    });
    showToast(isTc ? '已移除該銀行卡' : 'Card removed');
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardNumberInput.replace(/\D/g, '');
    if (digits.length < 4) {
      showToast(
        isTc
          ? '請輸入卡號（最少輸入最後 4 位數字）'
          : 'Please enter at least the last 4 digits of the card'
      );
      return;
    }

    const expiryValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryInput.trim());
    if (!expiryValid) {
      showToast(
        isTc
          ? '請輸入正確的有效期格式 (MM/YY)'
          : 'Please enter a valid expiry date (MM/YY)'
      );
      return;
    }

    const cleanHolder = holderInput.trim().toUpperCase() || 'LUCY CHAN';
    const last4 = digits.slice(-4);
    const shouldBeDefault = setAsDefaultNew || cards.length === 0;
    const preset = selectedBankPreset;

    const newCard: SavedCardItem = {
      id: `card-${preset.key}-${last4}-${Date.now()}`,
      bankKey: preset.key,
      bankNameEn: preset.nameEn,
      bankNameTc: preset.nameTc,
      cardNameEn:
        preset.key === 'hangseng' && selectedNetwork === 'Mastercard'
          ? 'Hang Seng Mastercard'
          : preset.defaultCardEn,
      cardNameTc:
        preset.key === 'hangseng' && selectedNetwork === 'Mastercard'
          ? '恒生 Mastercard'
          : preset.defaultCardTc,
      network: selectedNetwork,
      last4,
      expiry: expiryInput.trim(),
      holder: cleanHolder,
      isDefault: shouldBeDefault,
      perkEn: preset.perkEn,
      perkTc: preset.perkTc,
      gradient: preset.gradient,
      badgeColor: preset.badgeColor,
    };

    setCards((prev) => {
      const base = shouldBeDefault
        ? prev.map((c) => ({ ...c, isDefault: false }))
        : prev;
      return [newCard, ...base];
    });

    setDrawerOpen(false);
    showToast(isTc ? '銀行卡已成功新增' : 'New card added successfully');
  };

  return (
    <div className="min-h-dvh bg-canvas pb-[118px]">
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

          <h1 className="flex-1 text-center text-[16px] leading-[24px] font-bold text-heading font-heading truncate">
            {isTc ? '我的銀行卡' : 'My Card'}
          </h1>

          <button
            type="button"
            onClick={openAddDrawer}
            className="h-[32px] px-[8px] text-[13px] leading-[18px] font-semibold shrink-0 active:opacity-75"
            style={{ color: 'var(--color-brand-primary)' }}
          >
            {isTc ? '+ 新增' : '+ Add'}
          </button>
        </div>
      </header>

      <div className={`py-[12px] space-y-[12px] ${isMp ? '' : 'px-[12px]'}`}>
        {/* Summary Strip */}
        <div
          className={`bg-card rounded-card px-[14px] py-[10px] flex items-center justify-between gap-[8px] border border-[var(--color-border-subtle)] ${
            isMp ? '' : ''
          }`}
        >
          <div className="flex items-center gap-[8px] min-w-0">
            <span
              className="w-[28px] h-[28px] rounded-sm-token flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--color-brand-tint)' }}
            >
              <BrandIcon
                name="credit-card"
                size={16}
                color="var(--color-brand-primary)"
              />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] leading-[18px] font-semibold text-[#1A1A1A] truncate">
                {isTc
                  ? `已綁定 ${cards.length} 張香港銀行卡`
                  : `${cards.length} Saved Payment Card${cards.length === 1 ? '' : 's'}`}
              </p>
              <p className="text-[11px] leading-[15px] text-[#666666] truncate">
                {isTc
                  ? '結帳自動套用預設卡及專屬獎賞優惠'
                  : 'Auto-selected at checkout with eligible bank perks'}
              </p>
            </div>
          </div>
          {isMp && (
            <span
              className="px-[8px] py-[2px] text-[10px] font-bold tracking-[0.04em] uppercase shrink-0"
              style={{
                backgroundColor: '#28443C',
                color: '#DDB97D',
              }}
            >
              MP PAY
            </span>
          )}
        </div>

        {/* Saved Cards List or Empty State */}
        {cards.length === 0 ? (
          <section className="bg-card rounded-card border border-[var(--color-border-subtle)] px-[20px] py-[36px] text-center space-y-[10px]">
            <div
              className="w-[52px] h-[52px] mx-auto rounded-card flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-brand-tint)' }}
            >
              <BrandIcon
                name="credit-card"
                size={28}
                color="var(--color-brand-primary)"
              />
            </div>
            <h2 className="text-[15px] leading-[22px] font-bold text-heading font-heading">
              {isTc ? '尚未綁定任何銀行卡' : 'No saved cards yet'}
            </h2>
            <p className="text-[12px] leading-[18px] text-[#666666] max-w-[260px] mx-auto">
              {isTc
                ? '新增恒生 enJoy 卡或其他 Visa / Mastercard，結帳更快捷並可賺取積分與現金回贈。'
                : 'Add your Hang Seng enJoy Card or another Visa / Mastercard for faster checkout and cardholder rewards.'}
            </p>
            <div className="pt-[4px]">
              <button
                type="button"
                onClick={openAddDrawer}
                className="h-[40px] px-[20px] rounded-btn bg-brand text-on-brand text-[13px] font-semibold inline-flex items-center justify-center gap-[6px] active:opacity-85"
              >
                <BrandIcon name="plus" size={16} color="#FFFFFF" />
                <span>{isTc ? '立即新增銀行卡' : 'Add Your First Card'}</span>
              </button>
            </div>
          </section>
        ) : (
          <div className="space-y-[12px]">
            {cards.map((card) => (
              <article
                key={card.id}
                className="bg-card rounded-card overflow-hidden border transition-colors"
                style={{
                  borderColor: card.isDefault
                    ? isMp
                      ? '#DDB97D'
                      : '#E40032'
                    : 'var(--color-border-subtle)',
                  boxShadow: card.isDefault
                    ? '0 4px 14px rgba(0, 0, 0, 0.06)'
                    : '0 1px 3px rgba(0, 0, 0, 0.04)',
                }}
              >
                {/* Visual Card Face */}
                <div
                  className="p-[16px] text-white relative overflow-hidden"
                  style={{ background: card.gradient }}
                >
                  {/* Subtle decorative geometric shine */}
                  <div
                    aria-hidden="true"
                    className="absolute -right-[24px] -top-[28px] w-[120px] h-[120px] rounded-full bg-white/10 pointer-events-none"
                  />

                  <div className="flex items-start justify-between gap-[8px] relative">
                    <div className="min-w-0">
                      <p className="text-[11px] leading-[14px] text-white/80 uppercase tracking-[0.06em]">
                        {isTc ? card.bankNameTc : card.bankNameEn}
                      </p>
                      <h2 className="mt-[2px] text-[15px] leading-[20px] font-bold text-white truncate">
                        {isTc ? card.cardNameTc : card.cardNameEn}
                      </h2>
                    </div>

                    <div className="flex items-center gap-[6px] shrink-0">
                      {card.isDefault && (
                        <span
                          className={`px-[8px] py-[2px] text-[10px] leading-[14px] font-bold ${
                            isMp ? 'rounded-none' : 'rounded-full'
                          }`}
                          style={{
                            backgroundColor: isMp ? '#DDB97D' : '#FFFFFF',
                            color: isMp ? '#1A1A1A' : '#E40032',
                          }}
                        >
                          {isTc ? '預設' : 'Default'}
                        </span>
                      )}
                      <span
                        className={`px-[7px] py-[2px] text-[10px] leading-[14px] font-bold tracking-wider uppercase bg-black/25 text-white border border-white/25 ${
                          isMp ? 'rounded-none' : 'rounded-[4px]'
                        }`}
                      >
                        {card.network}
                      </span>
                    </div>
                  </div>

                  {/* Masked Card Number */}
                  <p className="mt-[16px] text-[17px] leading-[22px] font-semibold tracking-[0.14em] tabular-nums text-white">
                    •••• •••• •••• {card.last4}
                  </p>

                  {/* Holder + Expiry */}
                  <div className="mt-[12px] flex items-end justify-between text-[11px] leading-[14px] text-white/85">
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-white/60">
                        {isTc ? '持卡人' : 'CARDHOLDER'}
                      </span>
                      <span className="font-semibold tracking-wide">
                        {card.holder}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[9px] uppercase tracking-wider text-white/60">
                        {isTc ? '有效期' : 'EXPIRES'}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {card.expiry}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Exclusive Card Perk Strip */}
                <div
                  className="px-[14px] py-[9px] flex items-center gap-[8px] border-b border-[var(--color-border-subtle)]"
                  style={{
                    backgroundColor: isMp
                      ? card.bankKey === 'hangseng'
                        ? '#F3F8F5'
                        : '#FAF8F3'
                      : card.bankKey === 'hangseng'
                        ? '#F2FAF5'
                        : '#FFF7F8',
                  }}
                >
                  <BrandIcon
                    name="award"
                    size={15}
                    color={
                      card.bankKey === 'hangseng'
                        ? '#155D2D'
                        : 'var(--color-brand-primary)'
                    }
                    className="shrink-0"
                  />
                  <p className="text-[12px] leading-[16px] font-medium text-[#2C2C2C]">
                    {isTc ? card.perkTc : card.perkEn}
                  </p>
                </div>

                {/* Card Management Actions */}
                <div className="px-[14px] py-[10px] flex items-center justify-between gap-[8px] bg-card">
                  {card.isDefault ? (
                    <span
                      className="inline-flex items-center gap-[5px] text-[12px] leading-[16px] font-semibold"
                      style={{ color: 'var(--color-brand-primary)' }}
                    >
                      <BrandIcon
                        name="check"
                        size={14}
                        color="var(--color-brand-primary)"
                      />
                      {isTc ? '預設付款銀行卡' : 'Primary payment card'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(card.id)}
                      className="h-[30px] px-[10px] rounded-btn border border-[var(--color-border-default)] text-[12px] leading-[16px] font-medium text-[#1A1A1A] hover:bg-subtle active:opacity-75"
                    >
                      {isTc ? '設為預設' : 'Set as Default'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveCard(card.id)}
                    className="h-[30px] px-[10px] rounded-btn inline-flex items-center gap-[4px] text-[12px] leading-[16px] font-medium text-[#666666] hover:text-[#CC2B1E] active:opacity-75"
                  >
                    <BrandIcon name="trash" size={14} color="currentColor" />
                    <span>{isTc ? '移除' : 'Remove'}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* PCI-DSS Security Footnote */}
        <div className="px-[12px] pt-[4px] flex items-center justify-center gap-[6px] text-center">
          <BrandIcon name="shield-check" size={15} color="#2C8232" />
          <p className="text-[11px] leading-[16px] text-[#666666]">
            {isTc
              ? 'PCI-DSS 安全加密保護 · 卡號資料已代幣化儲存'
              : 'PCI-DSS Encrypted · Card details are securely tokenized'}
          </p>
        </div>
      </div>

      {/* Fixed Bottom CTA Bar */}
      <div className="app-fixed-bar bottom-0 z-30 bg-card border-t border-[var(--color-border-subtle)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)] px-[12px] pt-[10px] pb-[max(14px,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={openAddDrawer}
          className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] leading-[22px] font-bold inline-flex items-center justify-center gap-[6px] active:opacity-90 transition-opacity"
        >
          <BrandIcon name="plus" size={18} color="#FFFFFF" />
          <span>{isTc ? '+ 新增銀行卡' : '+ Add New Card'}</span>
        </button>
      </div>

      {/* Add New Card Drawer */}
      <BottomSheetDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={isTc ? '新增銀行卡' : 'Add New Card'}
        footer={
          <button
            type="submit"
            form="add-card-form"
            className="w-full h-[46px] rounded-btn bg-brand text-on-brand text-[15px] leading-[22px] font-bold flex items-center justify-center active:opacity-90"
          >
            {isTc ? '儲存銀行卡' : 'Save Card'}
          </button>
        }
      >
        <form
          id="add-card-form"
          onSubmit={handleSaveCard}
          className="px-[16px] py-[16px] space-y-[14px]"
        >
          {/* Issuing Bank Selector */}
          <div className="space-y-[6px]">
            <label className="block text-[12px] leading-[16px] font-semibold text-[#1A1A1A]">
              {isTc ? '選擇發卡銀行' : 'Issuing Bank'}
            </label>
            <div className="flex flex-wrap gap-[8px]">
              {BANK_PRESETS.map((preset) => {
                const active = selectedBankKey === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => handleSelectBank(preset)}
                    className={`h-[32px] px-[12px] text-[12px] leading-[16px] font-medium border transition-colors ${
                      isMp ? 'rounded-none' : 'rounded-full'
                    }`}
                    style={{
                      backgroundColor: active
                        ? 'var(--color-pill-selected-bg)'
                        : 'var(--color-pill-default-bg)',
                      borderColor: active
                        ? 'var(--color-pill-selected-border)'
                        : 'var(--color-border-default)',
                      color: active
                        ? 'var(--color-pill-selected-fg)'
                        : '#1A1A1A',
                    }}
                  >
                    {isTc ? preset.nameTc : preset.nameEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card Number */}
          <div className="space-y-[6px]">
            <div className="flex items-center justify-between">
              <label
                htmlFor="new-card-number"
                className="text-[12px] leading-[16px] font-semibold text-[#1A1A1A]"
              >
                {isTc
                  ? '銀行卡號碼（支援完整卡號或後 4 位）'
                  : 'Card Number (full or last 4 digits)'}
              </label>
              <div className="flex items-center gap-[4px]">
                {(['Visa', 'Mastercard'] as CardNetwork[]).map((net) => {
                  const active = selectedNetwork === net;
                  return (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setSelectedNetwork(net)}
                      className={`px-[7px] py-[2px] text-[10px] font-bold border ${
                        isMp ? 'rounded-none' : 'rounded-[4px]'
                      }`}
                      style={{
                        backgroundColor: active
                          ? 'var(--color-brand-primary)'
                          : '#FFFFFF',
                        borderColor: active
                          ? 'var(--color-brand-primary)'
                          : 'var(--color-border-default)',
                        color: active ? '#FFFFFF' : '#666666',
                      }}
                    >
                      {net}
                    </button>
                  );
                })}
              </div>
            </div>
            <input
              id="new-card-number"
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              value={cardNumberInput}
              onChange={(e) => handleCardNumberChange(e.target.value)}
              placeholder={
                isTc ? '例如：4532 •••• •••• 6789 或 6789' : 'e.g. 4532 8810 2234 6789 or 6789'
              }
              className="w-full h-[42px] px-[12px] rounded-input border border-[var(--color-border-default)] bg-white text-[14px] text-[#1A1A1A] placeholder:text-[#858585] tabular-nums focus:outline-none focus:border-[var(--color-brand-primary)]"
            />
          </div>

          {/* Expiry & Cardholder Row */}
          <div className="grid grid-cols-2 gap-[10px]">
            <div className="space-y-[6px]">
              <label
                htmlFor="new-card-expiry"
                className="block text-[12px] leading-[16px] font-semibold text-[#1A1A1A]"
              >
                {isTc ? '有效期 (MM/YY)' : 'Expiry (MM/YY)'}
              </label>
              <input
                id="new-card-expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={expiryInput}
                onChange={(e) => setExpiryInput(formatExpiryInput(e.target.value))}
                placeholder="08/29"
                className="w-full h-[42px] px-[12px] rounded-input border border-[var(--color-border-default)] bg-white text-[14px] text-[#1A1A1A] placeholder:text-[#858585] tabular-nums focus:outline-none focus:border-[var(--color-brand-primary)]"
              />
            </div>

            <div className="space-y-[6px]">
              <label
                htmlFor="new-card-holder"
                className="block text-[12px] leading-[16px] font-semibold text-[#1A1A1A]"
              >
                {isTc ? '持卡人姓名' : 'Cardholder Name'}
              </label>
              <input
                id="new-card-holder"
                type="text"
                autoComplete="cc-name"
                value={holderInput}
                onChange={(e) => setHolderInput(e.target.value)}
                placeholder="LUCY CHAN"
                className="w-full h-[42px] px-[12px] rounded-input border border-[var(--color-border-default)] bg-white text-[14px] text-[#1A1A1A] placeholder:text-[#858585] uppercase focus:outline-none focus:border-[var(--color-brand-primary)]"
              />
            </div>
          </div>

          {/* Default Card Toggle */}
          <button
            type="button"
            onClick={() => setSetAsDefaultNew((v) => !v)}
            className="w-full flex items-center justify-between px-[12px] py-[10px] rounded-card bg-subtle border border-[var(--color-border-subtle)] text-left"
          >
            <span className="text-[13px] leading-[18px] font-medium text-[#1A1A1A]">
              {isTc ? '設為預設付款銀行卡' : 'Set as default payment card'}
            </span>
            <BrandIcon
              name={setAsDefaultNew ? 'checkbox-checked' : 'checkbox-blank'}
              size={20}
              color={
                setAsDefaultNew ? 'var(--color-brand-primary)' : '#858585'
              }
            />
          </button>

          {/* Selected Bank Perk Preview */}
          <div className="px-[12px] py-[10px] rounded-card bg-brand-50 flex items-center gap-[8px]">
            <BrandIcon
              name="info"
              size={16}
              color="var(--color-brand-primary)"
              className="shrink-0"
            />
            <p className="text-[11.5px] leading-[16px] text-[#3D3D3D]">
              {isTc ? selectedBankPreset.perkTc : selectedBankPreset.perkEn}
            </p>
          </div>
        </form>
      </BottomSheetDrawer>
    </div>
  );
};
