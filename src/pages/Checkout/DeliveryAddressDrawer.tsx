import React, { useEffect, useState } from 'react';
import { useEffectiveViewport } from '../../components/director/ViewportContext';
import { BottomSheetDrawer } from '../../components/shared/BottomSheetDrawer';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { StorePickerContent } from '../../components/shared/StorePickerContent';
import { useI18n } from '../../i18n/mpTc';
import { useAppStore } from '../../store/useAppStore';
import type { DeliveryAddress } from '../../types';

function formatAddressTag(tag: string, isTc: boolean): string {
  if (!isTc) return tag;
  if (tag === 'Home') return '住宅';
  if (tag === 'Office' || tag === 'Work') return '公司';
  return tag;
}

interface DeliveryAddressDrawerProps {
  open: boolean;
  onClose: () => void;
  addresses: DeliveryAddress[];
  onAddressesChange: React.Dispatch<React.SetStateAction<DeliveryAddress[]>>;
  selectedAddressId: string;
  onConfirm: (addressId: string) => void;
}

export const DeliveryAddressDrawer: React.FC<DeliveryAddressDrawerProps> = ({
  open,
  onClose,
  addresses,
  onAddressesChange,
  selectedAddressId,
  onConfirm,
}) => {
  const showToast = useAppStore((s) => s.showToast);
  const { isFramed } = useEffectiveViewport();
  const { isTc, t: i18n } = useI18n();

  const [draftAddressId, setDraftAddressId] = useState(selectedAddressId);
  const [formMode, setFormMode] = useState<null | { editingId: string | null }>(null);
  const [formTag, setFormTag] = useState<'Home' | 'Office' | ''>('Home');
  const [formTitle, setFormTitle] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formRecipient, setFormRecipient] = useState('Miss Cheung');
  const [formPhone, setFormPhone] = useState('+852 98717362');

  useEffect(() => {
    if (open) {
      const exists = addresses.some((a) => a.id === selectedAddressId);
      setDraftAddressId(exists ? selectedAddressId : addresses[0]?.id ?? '');
      setFormMode(null);
    }
  }, [open, selectedAddressId, addresses]);

  const maxHeightClass = isFramed
    ? 'h-[calc(100%-92px)] max-h-[calc(100%-92px)] flex flex-col'
    : 'h-[calc(100dvh-92px)] max-h-[calc(100dvh-92px)] flex flex-col';

  const openAddForm = () => {
    setFormTag('Home');
    setFormTitle('');
    setFormAddress('');
    setFormRecipient('Miss Cheung');
    setFormPhone('+852 98717362');
    setFormMode({ editingId: null });
  };

  const openEditForm = (addr: DeliveryAddress) => {
    setFormTag(
      addr.tag === 'Home' || addr.tag === 'Office' ? addr.tag : ''
    );
    setFormTitle(addr.title);
    setFormAddress(addr.address);
    setFormRecipient(addr.recipient);
    setFormPhone(addr.phone);
    setFormMode({ editingId: addr.id });
  };

  const handleRemove = (addrId: string) => {
    if (addresses.length <= 1) {
      showToast(i18n('Cannot remove the only address'));
      return;
    }
    const next = addresses.filter((a) => a.id !== addrId);
    onAddressesChange(next);
    if (draftAddressId === addrId && next.length > 0) {
      setDraftAddressId(next[0].id);
    }
    showToast(i18n('Address removed'));
  };

  const handleSaveForm = () => {
    const trimmedTitle = formTitle.trim();
    const trimmedAddress = formAddress.trim();
    if (!trimmedTitle || !trimmedAddress) {
      showToast(i18n('Please fill in building and street address'));
      return;
    }

    const nextTag = formTag || undefined;
    const nextRecipient = formRecipient.trim() || 'Miss Cheung';
    const nextPhone = formPhone.trim() || '+852 98717362';

    if (formMode?.editingId) {
      onAddressesChange((prev) =>
        prev.map((item) =>
          item.id === formMode.editingId
            ? {
                ...item,
                tag: nextTag,
                title: trimmedTitle,
                address: trimmedAddress,
                recipient: nextRecipient,
                phone: nextPhone,
                shortNavLabel: trimmedTitle,
              }
            : item
        )
      );
      setDraftAddressId(formMode.editingId);
      showToast(i18n('Address updated'));
    } else {
      const newId = `addr-custom-${Date.now()}`;
      const newAddr: DeliveryAddress = {
        id: newId,
        tag: nextTag,
        title: trimmedTitle,
        address: trimmedAddress,
        recipient: nextRecipient,
        phone: nextPhone,
        shortNavLabel: trimmedTitle,
      };
      onAddressesChange((prev) => [newAddr, ...prev]);
      setDraftAddressId(newId);
      showToast(i18n('Address added'));
    }
    setFormMode(null);
  };

  const hasValidSelection = addresses.some((a) => a.id === draftAddressId);

  const handleConfirm = () => {
    if (!hasValidSelection) return;
    onConfirm(draftAddressId);
    onClose();
  };

  return (
    <BottomSheetDrawer
      open={open}
      onClose={onClose}
      hideHeader
      maxHeightClass={maxHeightClass}
      footer={
        formMode ? (
          <button
            type="button"
            onClick={handleSaveForm}
            className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90 transition-opacity"
          >
            {i18n('Save Address')}
          </button>
        ) : (
          <div>
            <p className="text-[12px] leading-[16px] text-[#858585] mb-2.5">
              {i18n(
                'Please note that the quantity and promotions may vary based on your chosen delivery method.'
              )}
            </p>
            <button
              type="button"
              disabled={!hasValidSelection}
              onClick={handleConfirm}
              className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold transition-colors active:opacity-90 disabled:bg-[#E0E0E0] disabled:text-white disabled:cursor-not-allowed"
            >
              {i18n('Confirm')}
            </button>
          </div>
        )
      }
    >
      <div className="h-full flex flex-col overflow-hidden">
        {/* Sans-serif 16px Bold #1A1A1A Drawer Header */}
        <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] shrink-0 border-b border-[var(--color-border-subtle)]">
          {formMode ? (
            <button
              type="button"
              aria-label={i18n('Back')}
              onClick={() => setFormMode(null)}
              className="w-[36px] h-[36px] flex items-center justify-center rounded-sm-token shrink-0 text-[#1A1A1A] active:bg-black/5"
            >
              <BrandIcon name="chevron-left" size={22} color="#1A1A1A" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={i18n('Close')}
              onClick={onClose}
              className="w-[36px] h-[36px] flex items-center justify-center rounded-sm-token shrink-0 text-[#1A1A1A] active:bg-black/5"
            >
              <BrandIcon name="close" size={20} color="#1A1A1A" />
            </button>
          )}
          <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold font-sans text-[#1A1A1A] truncate">
            {formMode
              ? formMode.editingId
                ? i18n('Edit address')
                : i18n('Add address')
              : isTc
                ? '送貨地址'
                : i18n('Delivery')}
          </h3>
          <div className="w-[36px] h-[36px] shrink-0" aria-hidden="true" />
        </div>

        {formMode ? (
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 space-y-4">
            <div className="space-y-1.5">
              <span className="block text-[13px] leading-[18px] font-semibold text-[#1A1A1A]">
                {i18n('Address Tag (Optional)')}
              </span>
              <div className="flex items-center gap-2">
                {(['Home', 'Office', ''] as const).map((tagOpt) => {
                  const selected = formTag === tagOpt;
                  const label =
                    tagOpt === ''
                      ? i18n('None')
                      : formatAddressTag(tagOpt, isTc);
                  return (
                    <button
                      key={tagOpt || 'none'}
                      type="button"
                      onClick={() => setFormTag(tagOpt)}
                      className={`h-[32px] px-3 rounded-btn border text-[13px] font-semibold transition-colors ${
                        selected
                          ? 'border-[var(--color-brand-primary)] bg-brand-50 text-brand'
                          : 'border-[var(--color-border-default)] bg-card text-[#3D3D3D]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-addr-title"
                className="block text-[13px] leading-[18px] font-semibold text-[#1A1A1A]"
              >
                {i18n('Building / Estate')}
              </label>
              <input
                id="checkout-addr-title"
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Laguna Verde Tower 3 18/F"
                className="w-full h-[42px] rounded-input border border-[var(--color-border-default)] focus:border-brand bg-card px-3 text-[14px] text-[#1A1A1A] outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-addr-street"
                className="block text-[13px] leading-[18px] font-semibold text-[#1A1A1A]"
              >
                {i18n('Street Address')}
              </label>
              <input
                id="checkout-addr-street"
                type="text"
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                placeholder="e.g. 174-188 Un Chau Street, Sham Shui Po"
                className="w-full h-[42px] rounded-input border border-[var(--color-border-default)] focus:border-brand bg-card px-3 text-[14px] text-[#1A1A1A] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-addr-recipient"
                  className="block text-[13px] leading-[18px] font-semibold text-[#1A1A1A]"
                >
                  {i18n('Recipient')}
                </label>
                <input
                  id="checkout-addr-recipient"
                  type="text"
                  value={formRecipient}
                  onChange={(e) => setFormRecipient(e.target.value)}
                  className="w-full h-[42px] rounded-input border border-[var(--color-border-default)] focus:border-brand bg-card px-3 text-[14px] text-[#1A1A1A] outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-addr-phone"
                  className="block text-[13px] leading-[18px] font-semibold text-[#1A1A1A]"
                >
                  {i18n('Phone Number')}
                </label>
                <input
                  id="checkout-addr-phone"
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full h-[42px] rounded-input border border-[var(--color-border-default)] focus:border-brand bg-card px-3 text-[14px] text-[#1A1A1A] tabular-nums outline-none"
                />
              </div>
            </div>

            {formMode.editingId && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const idToRemove = formMode.editingId!;
                    handleRemove(idToRemove);
                    setFormMode(null);
                  }}
                  className="w-full h-[42px] rounded-btn border border-[var(--color-border-default)] bg-card text-[14px] font-semibold text-[#CC2B1E] active:bg-black/5 transition-colors"
                >
                  {isTc ? '刪除此地址' : 'Remove this address'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Top Action Subtitle Bar */}
            <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between shrink-0">
              <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
                {i18n('Select delivery address')}
              </span>
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center gap-[4px] text-[13px] font-medium text-[var(--color-text-muted)] active:opacity-75"
              >
                <BrandIcon name="plus" size={14} />
                <span>{i18n('Add')}</span>
              </button>
            </div>

            {/* Scrollable Address Card List (1:1 aligned with Home FulfillmentSheet) */}
            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pb-4 space-y-3">
              {addresses.map((addr) => {
                const active = draftAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    onClick={() => setDraftAddressId(addr.id)}
                    className="rounded-lg-token p-3.5 border transition-colors cursor-pointer flex items-start gap-3 bg-[#FFFFFF]"
                    style={{
                      borderColor: active
                        ? 'var(--color-brand-primary)'
                        : 'var(--color-border-default)',
                      backgroundColor: '#FFFFFF',
                    }}
                  >
                    <div className="pt-[1px] shrink-0">
                      <BrandIcon
                        name={active ? 'radio-checked' : 'radio-blank'}
                        size={22}
                        color={
                          active
                            ? 'var(--color-brand-primary)'
                            : 'var(--color-icon-placeholder)'
                        }
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-1.5">
                        {addr.tag && (
                          <span
                            className="mt-[3px] text-[10px] font-semibold border rounded-sm-token px-1.5 py-[0.5px] leading-[14px] shrink-0"
                            style={{
                              color: 'var(--color-brand-primary)',
                              borderColor: 'var(--color-brand-primary)',
                              backgroundColor: '#FFFFFF',
                            }}
                          >
                            {formatAddressTag(addr.tag, isTc)}
                          </span>
                        )}
                        <p className="text-[16px] leading-[24px] font-bold text-[var(--color-text-primary)] line-clamp-2">
                          {i18n(addr.title)}
                        </p>
                      </div>
                      <p className="text-[13px] text-[var(--color-text-secondary)] mt-1 leading-[18px]">
                        {i18n(addr.address)}
                      </p>
                      <p className="text-[12px] text-[var(--color-text-placeholder)] mt-1 tabular-nums">
                        {i18n(addr.recipient)} &nbsp; {addr.phone}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Edit address"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditForm(addr);
                      }}
                      className="w-[28px] h-[28px] flex items-center justify-center shrink-0 text-[var(--color-icon-secondary)] active:opacity-70"
                    >
                      <BrandIcon name="edit" size={20} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </BottomSheetDrawer>
  );
};

interface PickupStoreDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedStoreId: string;
  onConfirm: (storeId: string) => void;
}

export const PickupStoreDrawer: React.FC<PickupStoreDrawerProps> = ({
  open,
  onClose,
  selectedStoreId,
  onConfirm,
}) => {
  const { isFramed } = useEffectiveViewport();
  const { isTc, t: i18n } = useI18n();
  const [draftStoreId, setDraftStoreId] = useState(selectedStoreId);

  useEffect(() => {
    if (open) {
      setDraftStoreId(selectedStoreId);
    }
  }, [open, selectedStoreId]);

  const maxHeightClass = isFramed
    ? 'h-[calc(100%-92px)] max-h-[calc(100%-92px)] flex flex-col'
    : 'h-[calc(100dvh-92px)] max-h-[calc(100dvh-92px)] flex flex-col';

  return (
    <BottomSheetDrawer
      open={open}
      onClose={onClose}
      hideHeader
      maxHeightClass={maxHeightClass}
      footer={
        <button
          type="button"
          onClick={() => {
            onConfirm(draftStoreId);
            onClose();
          }}
          className="w-full h-[48px] rounded-btn bg-brand text-on-brand text-[16px] leading-[24px] font-bold active:opacity-90 transition-opacity"
        >
          {i18n('Confirm')}
        </button>
      }
    >
      <div className="h-full flex flex-col overflow-hidden">
        <div className="bg-card h-[48px] px-[12px] flex items-center gap-[8px] shrink-0 border-b border-[var(--color-border-subtle)]">
          <button
            type="button"
            aria-label={i18n('Close')}
            onClick={onClose}
            className="w-[36px] h-[36px] flex items-center justify-center rounded-sm-token shrink-0 text-[#1A1A1A] active:bg-black/5"
          >
            <BrandIcon name="close" size={20} color="#1A1A1A" />
          </button>
          <h3 className="flex-1 text-center text-[16px] leading-[24px] font-bold font-sans text-[#1A1A1A] truncate">
            {isTc ? '選擇自取分店' : 'Click & Collect'}
          </h3>
          <div className="w-[36px] h-[36px] shrink-0" aria-hidden="true" />
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          <StorePickerContent
            selectedStoreId={draftStoreId}
            onSelectStore={setDraftStoreId}
            fillHeight
          />
        </div>
      </div>
    </BottomSheetDrawer>
  );
};
