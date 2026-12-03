import React from 'react';
import { getTotalCartCount, useAppStore } from '../../store/useAppStore';
import { useEffectiveViewport } from '../director/ViewportContext';
import { tc } from '../../i18n/mpTc';
import { BrandIcon, type BrandIconName } from './BrandIcon';

export const AppTabBar: React.FC = () => {
  const activePage = useAppStore((s) => s.activePage);
  const navigate = useAppStore((s) => s.navigate);
  const showToast = useAppStore((s) => s.showToast);
  const cartCount = useAppStore((s) => getTotalCartCount(s.cartItems));
  const { brand, lang } = useEffectiveViewport();

  const isMp = brand === 'mp';
  const isTc = lang === 'tc';

  const tabs: {
    id: 'home' | 'categories' | 'yuuid' | 'ai' | 'cart' | 'me';
    label: string;
    iconName: BrandIconName;
    active: boolean;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', iconName: 'tab-home', active: activePage === 'home' },
    {
      id: 'categories',
      label: 'Categories',
      iconName: 'tab-categories',
      active: activePage === 'categories',
    },
    {
      id: 'yuuid',
      label: isMp ? 'yuu ID' : 'yuuID',
      iconName: 'tab-yuuid',
      active: activePage === 'yuu-id',
    },
    { id: 'ai', label: 'AI', iconName: 'tab-ai', active: false },
    {
      id: 'cart',
      label: 'Cart',
      iconName: 'tab-cart',
      active: activePage === 'cart',
      badge: cartCount,
    },
    {
      id: 'me',
      label: 'Me',
      iconName: 'tab-me',
      active:
        activePage === 'me' ||
        activePage === 'order-list' ||
        activePage === 'order-detail',
    },
  ];

  return (
    <nav
      className="w-full pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-tabbar-bg)',
        borderTop: '1px solid var(--color-tabbar-border)',
      }}
    >
      <div className="grid grid-cols-6">
        {tabs.map((tab) => {
          const tabColor = tab.active
            ? 'var(--color-tabbar-active)'
            : 'var(--color-tabbar-inactive)';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'home') navigate('home');
                else if (tab.id === 'categories') navigate('categories');
                else if (tab.id === 'yuuid') navigate('yuu-id');
                else if (tab.id === 'cart') navigate('cart');
                else if (tab.id === 'me') navigate('me');
                else showToast(`${tab.label} assistant coming soon`);
              }}
              className="flex flex-col items-center justify-center gap-0.5 py-0.5 relative active:opacity-75"
            >
              <div
                className={`relative flex items-center justify-center ${
                  isMp ? 'w-[24px] h-[24px]' : 'w-[28px] h-[28px]'
                }`}
              >
                <BrandIcon
                  name={tab.iconName}
                  size={isMp ? 20 : 28}
                  color={tabColor}
                  label={tab.label}
                />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center leading-none tabular-nums"
                    style={{
                      backgroundColor: 'var(--color-tabbar-badge-bg)',
                      color: 'var(--color-tabbar-badge-fg)',
                      border: '1px solid var(--color-tabbar-bg)',
                    }}
                  >
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] leading-[14px] ${
                  tab.active ? 'font-semibold' : 'font-medium'
                }`}
                style={{ color: tabColor }}
              >
                {tc(tab.label, isTc)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
