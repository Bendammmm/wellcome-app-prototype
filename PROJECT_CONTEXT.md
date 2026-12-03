# Wellcome & Market Place App Prototype — Architecture & Maintenance Handbook (v2.0)

> **Single Source of Truth for Every Future AI Conversation & Designer:**
> Read this file first before writing any code. All 21 pages, both brands (`Wellcome` & `Market Place`), both design variants (`Baseline` & `Proposal`), both languages (`EN` & `HK TC`), the relational state engine, URL deep-linking, Director Dock, Split Compare Stage, and Multi-Env QA workflow follow the exact contracts documented below.

---

## 1. Project Overview, Stack & Environments

- **Workspace Directory**: `wellcome-app/`
- **GitHub Repository**: `https://github.com/Bendammmm/wellcome-app-prototype`
- **Tech Stack**: React 18 + TypeScript 5.6 + Vite 6 + Tailwind CSS v4 + Zustand 5 (`persist` to `localStorage`) + Lucide React + PWA (`index.html` / `mp.html` dual-entry).
- **Commands**:
  - `npm run dev` — Local development server (`http://localhost:5173/`, env = `dev`)
  - `npm run build` — Default type-check + production bundle (`tsc -b && vite build`)
  - `npm run build:test` — Feature preview build (`--mode test`, env = `test`)
  - `npm run build:uat` — Designer UAT build (`--mode uat`, env = `uat`, Visual QA Inspector open by default)
  - `npm run build:prod` — Frozen stakeholder build (`--mode production`, env = `prod`, Visual QA hidden unless `?qa=1`)
  - `npm run preview` — Preview latest `dist/` locally
- **Branch & Environment Lifecycle**: See `../docs/environments-and-deployment.md` (`feat/*` → `dev` [Test] → `uat` [UAT] → `main` [Prod]).

---

## 2. Complete 21-Page Architecture Map & Directory Index

### 2.1 Directory Structure

```text
wellcome-app/
├── .env.development / .env.test / .env.uat / .env.production
├── index.html & mp.html             # Dual PWA entry points (WE & MP manifests/titles)
├── vercel.json                      # SPA + /flow/:id + legacy /mp* rewrites
├── scripts/visual-diff.mjs          # Pixelmatch [Figma | Actual | Diff Heatmap] triptych CLI
├── public/assets/
│   ├── products/                    # Product photography
│   └── figma/
│       ├── icons-we/                # 46 Wellcome Figma SVG icons (currentColor)
│       ├── icons-mp/                # 46 Market Place Proposal Figma SVG icons
│       ├── icons-mp-before/         # 13 Market Place Baseline override icons
│       └── mp/ | categories/ | ...  # 3x raster banners & page artwork
└── src/
    ├── main.tsx                     # Calls hydrateStoreFromUrl() before mounting React
    ├── App.tsx                      # 21-page router, iOS push/pop/modal transitions, single vs split stage
    ├── index.css                    # 393px shell, framed split-view containing-block, iOS keyframes
    ├── config/env.ts                # Multi-env resolver (dev/test/uat/prod) & ?qa=1 visibility gate
    ├── styles/tokens.css            # Multi-dimensional CSS semantic tokens (zero !important)
    ├── theme/themeConfig.ts         # BrandThemeTokens + useEffectiveTheme() (Split-Compare safe)
    ├── types/index.ts               # Shared TypeScript contracts (21 RoutePages, relational entities)
    ├── data/
    │   ├── catalog.ts               # Master product catalog, addresses, stores, coupons, pricing helpers
    │   └── seeds.ts                 # 4 deterministic scenario seed datasets (zero orphan mocks)
    ├── store/useAppStore.ts         # Relational Zustand store + pricing/threshold/order/refund/feedback engine
    ├── router/useUrlSync.ts         # Bidirectional URL <-> Store hydration, history sync, buildShareUrl()
    ├── flows/flowRegistry.ts        # Registered presentation sub-flows (/flow/:flowId)
    ├── i18n/
    │   ├── index.ts & mpTc.ts       # Full-site EN / HK Traditional Chinese engine + useI18n()
    │   └── dictionaries/            # common.ts, catalog.ts, flows.ts
    ├── components/
    │   ├── director/
    │   │   ├── DirectorDock.tsx     # Desktop floating Director Dock (Modules A–E, shortcut `H`)
    │   │   ├── SplitCompareStage.tsx# Dual 2x393px side-by-side compare (Baseline vs Proposal / WE vs MP)
    │   │   ├── ViewportContext.tsx  # Per-phone viewport override context (useEffectiveViewport())
    │   │   └── UatQaInspector.tsx   # UAT Figma Onion-Skin overlay + Safe-Margin Guides + DOM Linter
    │   └── shared/                  # 17 reusable Figma-aligned components (BrandIcon, ProductCard, AppTabBar...)
    └── pages/                       # 21 full-featured dual-brand bilingual pages (see table below)
```

### 2.2 Full 21-Page Route Index (`RoutePage`)

| Group | `RoutePage` ID | Component File | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| **Discovery & Search** | `home` | `pages/Home/HomePage.tsx` (WE) / `MpHomePage.tsx` (MP) | Fulfillment header, coupons, flash deals, curated floors, infinite feed |
| | `categories` | `pages/Categories/CategoriesPage.tsx` | Top category strip, left rail, filter chips, filter drawer |
| | `search` | `pages/Search/SearchPage.tsx` | Search history, trending keywords/recipes, hot picks |
| | `search-results` | `pages/Search/SearchResultsPage.tsx` | Live catalog filtering, sort tabs, quick filters, filter drawer |
| | `pdp` | `pages/PDP/PdpPage.tsx` | Gallery, wine ratings, case-deal variant picker, live cart sync |
| | `pre-order` | `pages/PreOrder/PreOrderPage.tsx` | Fresh & seasonal pre-order catalog with dedicated cart section |
| **Cart & Checkout** | `cart` | `pages/Cart/CartPage.tsx` | 3-tier threshold bar, promo groups, promo codes, extra lead time drawer |
| | `smart-tips` | `pages/Cart/SmartTipsPage.tsx` | Expanded 3-milestone bar + price-range add-on grid to hit free delivery |
| | `checkout` | `pages/Checkout/CheckoutPage.tsx` | Delivery/C&C slot picker, vouchers/coupons, payment method, order submit |
| | `payment-success` | `pages/Checkout/PaymentSuccessPage.tsx` | Newly created order confirmation + earned yuu points & stamps |
| **Me & After-sales** | `me` | `pages/Me/MePage.tsx` | Member profile, yuu points/stamps, real order badges, coupons, wishlist |
| | `yuu-id` | `pages/Me/YuuIdPage.tsx` | Fullscreen QR/barcode member card, copy ID, claimed coupons |
| | `order-list` | `pages/Orders/OrderListPage.tsx` | Online / In-Store tabs, status filter tabs, real order history |
| | `order-detail` | `pages/Orders/OrderDetailPage.tsx` | Line items, pricing breakdown, Buy Again, Refund & Feedback triggers |
| | `refund` | `pages/Refund/RefundRequestPage.tsx` | Item qty selector, reason/photo evidence, real refund case submission |
| | `refund-success` | `pages/Refund/RefundSuccessPage.tsx` | Persisted refund case detail & refund amount breakdown |
| | `feedback` | `pages/Feedback/FeedbackPage.tsx` | Star ratings, tags, comment submission (+50 yuu points reward) |
| **Auth & In-Store** | `splash` | `pages/Auth/SplashPage.tsx` | Dual-brand launch splash screen with auto-transition |
| | `login` | `pages/Auth/LoginPage.tsx` | Phone / Google / Apple mock sign-in hydrating `authUser` & profile |
| | `in-store` | `pages/InStore/InStorePage.tsx` | Store companion mode, store switcher, barcode scan & quick entry |
| | `shopping-list` | `pages/InStore/ShoppingListPage.tsx` | Interactive checklist with one-tap move-to-online-cart conversion |

---

## 3. Non-Negotiable Architecture Rules (Hard Constraints)

### 3.1 Orthogonal Triplet & Viewport Context (`brand × variant × lang`)
All theming and copy dimensions are strictly orthogonal:
```ts
export type BrandId = 'we' | 'mp';
export type DesignVariant = 'baseline' | 'proposal'; // MP: baseline=mp-before, proposal=mp-opt1
export type AppLang = 'en' | 'tc';
```
- **DOM Root Attributes**: Every phone shell `<main className="app-viewport-shell">` mounts `data-brand`, `data-variant`, `data-lang`, and backward-compatible `data-theme`.
- **CRITICAL — Split-View Viewport Safety**: Inside any page or shared component, **NEVER** read `brand`, `variant`, `lang`, `appTheme`, or `mpAddBtnBlue` directly from `useAppStore((s) => s.brand)`. Always read from:
  - `useEffectiveViewport()` (`src/components/director/ViewportContext.tsx`)
  - `useEffectiveTheme()` (`src/theme/themeConfig.ts`)
  - `useI18n()` (`src/i18n/mpTc.ts` — already backed by `useEffectiveViewport()`)
  This guarantees left & right phones inside `SplitCompareStage` render 100% independently!

### 3.2 Semantic CSS Tokens & Zero `!important` (`src/styles/tokens.css`)
Never hardcode `#E40032` or `rounded-[8px]` on shared UI surfaces that must adapt between WE and MP. Always consume semantic CSS variables or Tailwind utility classes from `src/styles/tokens.css`:

| Category | CSS Variables / Utilities | Wellcome (`we`) | MP Proposal (`mp` + `proposal`) | MP Baseline (`mp` + `baseline`) |
| :--- | :--- | :--- | :--- | :--- |
| **Brand & Price** | `--color-brand-primary` (`.bg-brand`, `.text-brand`) / `--color-price-current` (`.text-price`) | `#E40032` / `#E40032` | `#28443C` / `#426D5E` | `#155D2D` / `#155D2D` |
| **Soft Surface Tints** | `--color-brand-tint` (`.bg-brand-tint`) / `--color-brand-50` | `#FFF0F2` / `#FFF6F5` | `#E3EFE8` / `#F3F8F5` | `#EBF3ED` / `#F2F7F4` |
| **Canvas & Card** | `--color-surface-canvas` (`.bg-canvas`) / `--color-surface-card` (`.bg-card`) | `#F7F7F7` / `#FFFFFF` | `#F7F5F0` / `#FFFFFF` | `#F7F5F0` / `#FFFFFF` |
| **TabBar** | `--color-tabbar-bg` / `--color-tabbar-active` | `#FFFFFF` / `#E40032` | `#28443C` / `#DDB97D` | `#000000` / `#FFFFFF` |
| **Shape / Radii** | `--radius-card` (`.rounded-card`) / `.rounded-btn` / `.rounded-sheet` | `8px` / `8px` / `16px` | **`0px` / `0px` / `0px`** | **`0px` / `0px` / `0px`** |
| **Page Inset** | `--space-page-inset` (`.px-page-inset`) | `12px` | **`0px`** (edge-to-edge) | **`0px`** (edge-to-edge) |
| **Typography** | `--font-heading` (`.font-heading`) / `--font-price` (`.font-price`) | `Noto Sans` / `Noto Sans TC` | EN `Lora` / TC `Noto Sans TC` (price stays `Lora`) | `Noto Serif HK` |

### 3.3 Dual-Brand Icon Standard (`<BrandIcon />` & `../docs/we-mp-icon-spec.md`)
- Use `<BrandIcon name="..." size={...} color="..." />` (`src/components/shared/BrandIcon.tsx`) for all 46 core app icons.
- `<BrandIcon />` automatically resolves `icons-we/`, `icons-mp/`, or `icons-mp-before/` based on `useEffectiveViewport()` and renders via CSS `mask-image` so `color` (`currentColor` / CSS variables) works seamlessly without SVG filter hacks.
- **No ad-hoc CSS-drawn icons or inline fake banners**: export original Figma SVGs into `public/assets/figma/icons-we/` & `icons-mp/`, and `3x` PNGs for marketing banners.

### 3.4 Full-Site Bilingual Copy (`useI18n()`)
- Every user-facing string across all 21 pages must be wrapped with `t('English Copy')` (or `t('English Copy', '港式繁體覆寫')`).
- Dictionaries live in `src/i18n/dictionaries/` (`common.ts`, `catalog.ts`, `flows.ts`).
- Copy rules: **Wellcome → 惠康**; **Market Place remains Market Place**; use idiomatic Hong Kong Traditional Chinese (e.g. `購物車`, `網購店取`, `落單`, `慳`, `免運費`). Ad banner artwork headlines stay English by design.

### 3.5 Responsive Fixed Bars (`.app-fixed-bar`)
- Any `position: fixed` header, sticky footer, drawer, or TabBar inside the mobile shell **MUST** carry `.app-fixed-bar` so it centers cleanly inside `393px` on desktop, stretches full-width on real mobile (`<= 480px`), and stays contained inside each framed phone in `SplitCompareStage` (`transform: translateZ(0)` containing block).

---

## 4. Relational State Engine & Scenario Seeds (`useAppStore.ts` & `seeds.ts`)

**Hard Rule — Zero Orphan Page Mocks:** Never invent isolated `useState` mock orders, mock refunds, or mock user points inside a page component. Every interactive mutation must flow through `src/store/useAppStore.ts` so every downstream page updates in real time:

- **Cart ↔ Pricing ↔ Fulfillment**: `addToCart`, `setCartItemQty`, `removeCartItem`, `toggleItemSelected`, `applyPromoCode`, `setFulfillment` → live `computePricingSummary()` (Home Delivery `$200 min / $500 free / $800 12% off`; Click & Collect `$50 min / $200 free / $800 12% off`).
- **Checkout → Order → Me**: `submitMockOrder()` creates a real `OrderRecord` in `orders[]`, deducts/clears checked-out cart items, awards `userProfile.yuuPoints` & `stamps`, and lands on `payment-success` linked to `activeOrderId`.
- **Order Detail → Refund → Case Tracking**: `submitRefundRequest()` persists a `RefundRecord` in `refunds[]` linked by `orderId`, updates line-item `refundedQty` & `refundStatus`, and opens `refund-success`.
- **Order Detail → Feedback → yuu Points**: `submitOrderFeedback()` appends a `FeedbackRecord` in `feedbacks[]`, marks the order reviewed, and awards `+50` yuu points.
- **Shopping List → Online Cart**: `moveCheckedShoppingListToCart()` converts checked `shoppingList[]` items directly into `cartItems[]`.

### Built-in Scenario Seeds (`src/data/seeds.ts`)
| Seed ID | Purpose | Initial State Summary |
| :--- | :--- | :--- |
| `default` | Standard presentation state | Signed-in Lucy (`12,480` yuu pts), pre-filled cart, sample orders & wishlist |
| `fresh-guest` | New-user onboarding & in-store | Signed-out Guest (`0` pts), empty cart, ready for Splash → Login → In-Store |
| `smart-tips-near-free` | Cart threshold & Smart Tips flow | Home Delivery cart at `$464` (`$36` short of `$500` free delivery) |
| `aftersales-ready` | Refund & review loop | Pre-loaded delivered mixed order ready for refund & rating |

To add a new scenario seed: append the ID to `SeedPresetId` in `src/types/index.ts`, define the `SeedSnapshot` in `src/data/seeds.ts`, and register it in `VALID_SEED_PRESETS` (`useUrlSync.ts`) and `SEED_ORDER` (`DirectorDock.tsx`).

---

## 5. Standard SOP: Add a New Design Task Sub-Flow in 5 Minutes

Whenever you receive a new design presentation topic (e.g. a new checkout experiment, membership campaign, or seasonal promo), expose it as a dedicated `/flow/<slug>` shareable experience without breaking the full app:

1. **Reuse or add a Scenario Seed (`src/data/seeds.ts`)** *(1 min)*:
   - Pick an existing `SeedPresetId` or add a new seed snapshot so reviewers always land on the exact right cart subtotal / order state.
2. **Register the Flow (`src/flows/flowRegistry.ts`)** *(2 min)*:
   - Append a `DesignFlowDefinition` entry to `DESIGN_FLOWS`:
     ```ts
     {
       id: 'my-new-flow',                 // Becomes /flow/my-new-flow
       title: 'My New Design Proposal',
       titleTc: '新設計提案流程',
       summary: 'One-sentence briefing shown in DirectorDock.',
       figmaUrl: 'https://www.figma.com/design/...',
       defaultBrand: 'mp',                // 'we' | 'mp'
       defaultVariant: 'proposal',        // 'baseline' | 'proposal'
       defaultLang: 'en',                 // 'en' | 'tc'
       recommendedCompare: true,          // Shows 1-click Split Compare CTA in Dock
       seedPresetId: 'default',
       entryPage: 'cart',
       steps: [
         { id: 'step-1', label: 'Cart', labelTc: '購物車', page: 'cart' },
         { id: 'step-2', label: 'Checkout', labelTc: '結帳', page: 'checkout' },
       ],
     }
     ```
3. **Wire any new page (only if adding a new screen)** *(optional)*:
   - Add page folder under `src/pages/<Feature>/`, register route in `RoutePage` (`src/types/index.ts`), `renderPage()` (`src/App.tsx`), `VALID_ROUTE_PAGES` & `PAGE_LABELS` (`src/router/useUrlSync.ts`), and `QUICK_JUMP_GROUPS` (`src/components/director/DirectorDock.tsx`).
4. **Verify & Share** *(1 min)*:
   - Open `/flow/my-new-flow?compare=1` locally, test step navigation + `EN / 繁` + `WE / MP`, then use DirectorDock's **复制汇报链接** (`?clean=1`) to share with stakeholders.

---

## 6. Visual QA Gate (`visual-qa-figma` + `visual-diff.mjs` + `UatQaInspector`)

Before merging any UI change to `uat` or `main`, pass **all 3 quality gates**:

1. **Automated Build Gate**:
   ```bash
   npm run build && npm run build:uat && npm run build:prod
   ```
   Zero TypeScript errors (`tsc -b`) and zero Vite bundle errors.
2. **Offline Pixel-Diff Triptych Gate (`.agents/skills/visual-qa-figma/SKILL.md`)**:
   - Export target Figma module PNG and capture matching `393×852` local screenshot.
   - Generate and inspect `[ Figma | Actual | Diff Heatmap ]`:
     ```bash
     node wellcome-app/scripts/visual-diff.mjs <figma-module.png> <actual-module.png> <out-triptych.png>
     ```
   - Verify the 7-point checklist (icon colors, alignment, exact dimensions/shapes, spacing/rhythm, typography hierarchy, interactive states, zero unauthorized additions/omissions).
3. **Interactive UAT Browser Gate (`UatQaInspector`)**:
   - Launch UAT build (`npm run build:uat && npm run preview`) or visit the `uat` branch domain (or append `?qa=1` in Prod).
   - Drag Figma PNG into **Module E · Visual QA 验收工具** (`Onion-Skin`), toggle **Difference** blend mode and fine-tune `Y` offset to catch sub-pixel drifts.
   - Enable **Safe-Margin & Grid Guides** (`WE 12px` / `MP 0px`) and run **一键扫描当前页异常**:
     - Broken images (`naturalWidth === 0`) = **0**
     - Horizontal overflow nodes (`scrollWidth > clientWidth`) = **0**
     - Under MP: Non-`0px` card/button radii = **0** and leaked `#E40032` colors = **0**

---

## 7. Multi-Conversation Collaboration Protocol

- **Never push directly to `main`**: `main` is the frozen Prod presentation branch.
- **Parallel threads MUST use `git worktree`**: Never share `wellcome-app/` across concurrent conversations.
  ```bash
  git -C wellcome-app worktree add ../wellcome-wt-<slug> -b feat/<slug> dev
  ln -s /Users/user/Documents/Antigravity/testDesignUpdate/wellcome-app/node_modules ../wellcome-wt-<slug>/node_modules
  ```
- **Figma Design Sources**:
  - Main App Design (`Core Process - WE`): `https://www.figma.com/design/qyeqWHWP73QRPYG6YQrR1d/-New-Wellcome-App?node-id=531-67273`
  - Component Library: `https://www.figma.com/design/ywmvE9fwRx3pLHEjMYHLMY/Wellcome-Component-library?node-id=451-18774`
  - Dual-Brand Icon Specification: `../docs/we-mp-icon-spec.md`
