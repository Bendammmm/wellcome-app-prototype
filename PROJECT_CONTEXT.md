# Wellcome & Market Place App Prototype — Architecture & Maintenance Handbook (v3.0)

> **Single Source of Truth for Every Future AI Conversation & Designer (Updated 2026-12-10):**
> Read this file together with **[../docs/we-mp-design-system-spec.md](file:///Users/user/Documents/Antigravity/testDesignUpdate/docs/we-mp-design-system-spec.md)** and **[../docs/we-mp-icon-spec.md](file:///Users/user/Documents/Antigravity/testDesignUpdate/docs/we-mp-icon-spec.md)** before writing any code. All **32 pages**, both active brands (`Wellcome` & `Market Place` [`MP New` Filled]), both languages (`EN` & `HK TC`), the relational state engine, URL deep-linking, Director Dock, Split Compare Stage, and Hardened 5-Gate Visual QA workflow follow the exact contracts documented below.

---

## 1. Project Overview, Stack & Environments

- **Workspace Directory**: `wellcome-app/`
- **GitHub Repository**: `https://github.com/Bendammmm/wellcome-app-prototype`
- **Tech Stack**: React 18 + TypeScript 5.6 + Vite 6 + Tailwind CSS v4 + Zustand 5 (`persist` to `localStorage`) + `<BrandIcon />` Dual-Brand Figma SVG System (**`lucide-react` is strictly prohibited inside `.app-viewport-shell`** and permitted only in desktop-external `DirectorDock` / `UatQaInspector` chrome) + PWA (`index.html` / `mp.html` dual-entry).
- **Commands**:
  - `npm run dev` — Local development server (`http://localhost:5173/`, env = `dev`)
  - `npm run build` — Default type-check + production bundle (`tsc -b && vite build`)
  - `npm run build:test` — Feature preview build (`--mode test`, env = `test`)
  - `npm run build:uat` — Designer UAT build (`--mode uat`, env = `uat`, Visual QA Inspector open by default)
  - `npm run build:prod` — Frozen stakeholder build (`--mode production`, env = `prod`, Visual QA hidden unless `?qa=1`)
  - `npm run preview` — Preview latest `dist/` locally
- **Branch & Environment Lifecycle**: See `../docs/environments-and-deployment.md` (`feat/*` → `dev` [Test] → `uat` [UAT]; **`main` is frozen at `qr-frozen-v1` / `5dcc45f` for distributed QR codes — never push to `main` unless explicitly instructed**).

---

## 2. Complete 32-Page Architecture Map & Directory Index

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
│       ├── icons-we/                # 61 active Wellcome 2px round Figma SVG icons (currentColor mask)
│       ├── icons-mp/                # 61 active Market Place 1.5px sharp R0 Figma SVG icons
│       ├── icons-mp-before/         # [DEPRECATED] Legacy MP Baseline icons — do not reference in new code
│       ├── icons-mp-opt1/           # [DEPRECATED] Legacy过渡目录 — do not reference in new code
│       ├── icons/                   # [DEPRECATED] Legacy single-brand folder — use icons-we & icons-mp via <BrandIcon />
│       └── home-v2/ | mp-v2/ | ...  # Exported Figma banners, category food photos & page artwork
└── src/
    ├── main.tsx                     # Calls hydrateStoreFromUrl() before mounting React
    ├── App.tsx                      # 26-page router, iOS push/pop/modal transitions, single vs split stage
    ├── index.css                    # 393px shell, framed split-view containing-block, iOS & cart-fly keyframes
    ├── config/env.ts                # Multi-env resolver (dev/test/uat/prod) & ?qa=1 visibility gate
    ├── styles/tokens.css            # Multi-dimensional CSS semantic tokens (zero !important)
    ├── theme/themeConfig.ts         # BrandThemeTokens + useEffectiveTheme() (Split-Compare safe)
    ├── types/index.ts               # Shared TypeScript contracts (26 RoutePages, 5 SeedPresetIds, relational entities)
    ├── data/
    │   ├── catalog.ts               # Master product catalog, 10 delivery addresses, pickup stores, 2-type promos
    │   └── seeds.ts                 # 5 deterministic scenario seed datasets (default starts with empty cart)
    ├── store/useAppStore.ts         # Relational Zustand store + multi-buy promo/threshold/order/refund/feedback engine
    ├── router/useUrlSync.ts         # Bidirectional URL <-> Store hydration, seed aliases, buildShareUrl()
    ├── flows/flowRegistry.ts        # Registered presentation sub-flows (/flow/:flowId)
    ├── i18n/
    │   ├── index.ts & mpTc.ts       # Full-site EN / HK Traditional Chinese engine + useI18n()
    │   └── dictionaries/            # common.ts, catalog.ts, flows.ts
    ├── components/
    │   ├── director/
    │   │   ├── DirectorDock.tsx     # Desktop floating Director Dock (Modules A–E, shortcut `H`)
    │   │   ├── SplitCompareStage.tsx# Dual 2x393px side-by-side compare (WE vs MP / EN vs TC)
    │   │   ├── ViewportContext.tsx  # Per-phone viewport override context (useEffectiveViewport())
    │   │   └── UatQaInspector.tsx   # UAT Figma Onion-Skin overlay + Safe-Margin Guides + DOM Linter
    │   └── shared/                  # 24+ reusable Figma-aligned components (BrandIcon, SearchBar, FilterPill, UnderlineTabs, ToastBanner, CartCountBadge, FulfillmentSheet, ProductCard, BrandStatement...)
    └── pages/                       # 26 full-featured dual-brand bilingual pages (see table below)
```

### 2.2 Full 32-Page Route Index (`RoutePage`)

| Group | `RoutePage` ID | Component File | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| **Discovery & Search** | `home` | `pages/Home/HomePage.tsx` (WE) / `MpHomePage.tsx` (MP) | WE 2-slide Winter Solstice v2 / MP Season to Savour v2 floors, Pick-up Drawer, 3hreesixty, Featured Brands, 4-slide waterfall |
| | `categories` | `pages/Categories/CategoriesPage.tsx` | Top category strip (MP `#28443C` header + `#F7F5F0` strip), clean bold-only left rail, 2-type promo products |
| | `search` | `pages/Search/SearchPage.tsx` | `SearchBar` (`activate`), search history, trending keywords, hot picks |
| | `search-results` | `pages/Search/SearchResultsPage.tsx` | `SearchBar` (`filled` — no clear/scan/search button), sort tabs, quick filters, filter drawer |
| | `pdp` | `pages/PDP/PdpPage.tsx` | Gallery, promo-bar anchor jump to `#pdp-offers`, read-only fulfillment drawer, coming-soon reviews toast |
| | `pre-order` | `pages/PreOrder/PreOrderPage.tsx` | 3hreesixty brand immersion & seasonal pre-order catalog |
| | `fresh-preorder` | `pages/PreOrder/FreshPreOrderPage.tsx` | Fresh Pre-Order landing (3hreesixty layout with green-to-white header gradient & fresh pre-order catalog) |
| | `collection` | `pages/Landing/CollectionLandingPage.tsx` | 2-column waterfall landing for 7 collections (`recommended`, `flash-deals`, `todays-deal`, `new`, `signature`, `buy-again`, `top-sales` with 5 `FilterPill`s) |
| | `coupon-landing` | `pages/Landing/CouponLandingPage.tsx` | Horizontal notched coupon ticket header (styled after `PaymentSuccessPage`) + eligible products 2-column waterfall |
| | `recipes-list` | `pages/Recipes/RecipesListPage.tsx` | **MP-only** curated culinary recipes hub (WE uses Rankings instead of Recipes) |
| | `recipes-detail` | `pages/Recipes/RecipesDetailPage.tsx` | **MP-only** recipe step guide & one-tap ingredient bundle add-to-cart |
| **Cart & Checkout** | `cart` | `pages/Cart/CartPage.tsx` | **Secondary page (no bottom TabBar)**, default empty state (`11332:32420`), multi-buy promo groups, 1:1 horizontal `Unavailable items` (`8938:225156`), 2-tab horizontal recommendations |
| | `smart-tips` | `pages/Cart/SmartTipsPage.tsx` | Expanded milestone bar + price-range add-on grid to hit free delivery |
| | `coupon-select` | `pages/Coupons/CouponPage.tsx` (`mode="select"`) | **Shared Cart Price Breakdown & Checkout Coupon secondary page** (`11413:176377`): promo code input, circular checkbox selection (`combinable` stacking), `Unusable:` reason bar, `View expired voucher` |
| | `checkout` | `pages/Checkout/CheckoutPage.tsx` | Read-only fulfillment address/store card (no top fulfillment switch tabs), slot picker, synced `Coupon` (`coupon-select`), vouchers, payment submit |
| | `payment-success` | `pages/Checkout/PaymentSuccessPage.tsx` | Newly created order confirmation + earned yuu points & stamps |
| **Me & After-sales** | `me` | `pages/Me/MePage.tsx` | Solid `bg-canvas` sticky header (no blur), `Coupon` wallet entry (`coupons`), unified `CartCountBadge` order badges, `Survey` coming-soon toast |
| | `coupons` | `pages/Coupons/CouponPage.tsx` (`mode="account"`) | **My Account Coupon wallet secondary page** (`11413:176366`): promo code input, `88×24` `Use` (`使用`) action buttons, `Usage Rules` drawer, `View expired voucher` |
| | `coupon-expired` | `pages/Coupons/CouponPage.tsx` (`mode="expired"`) | **Expired Coupons secondary page** (`11413:176388`): `Expired` header, greyed tickets with top-right `EXPIRED` watermark stamp |
| | `yuu-id` | `pages/Me/YuuIdPage.tsx` | Fullscreen QR/barcode member card, copy ID, claimed coupons |
| | `my-card` | `pages/Me/MyCardPage.tsx` | Saved payment bank cards management & `+ Add New Card` drawer |
| | `help-center` | `pages/Me/HelpCenterPage.tsx` | Searchable Q&A / FAQ accordion & category pills |
| | `order-list` | `pages/Orders/OrderListPage.tsx` | Non-scan `SearchBar`, scrolling channel switch + sticky `UnderlineTabs` (`min-w-[52px]`), `4px` WE / `0px` MP buttons, `BuyAgainDrawer` |
| | `order-detail` | `pages/Orders/OrderDetailPage.tsx` | Dynamic status timeline (blank timestamps on future unreached nodes), unified `Contact Us` buttons, Refund & Feedback |
| | `refund` | `pages/Refund/RefundRequestPage.tsx` | Item qty selector, reason/photo evidence, real refund case submission |
| | `refund-success` | `pages/Refund/RefundSuccessPage.tsx` | Persisted refund case detail & refund amount breakdown |
| | `feedback` | `pages/Feedback/FeedbackPage.tsx` | Star ratings, tags, comment submission (`+50` yuu points reward) |
| **Auth, In-Store & System** | `splash` | `pages/Auth/SplashPage.tsx` | Dual-brand launch splash screen with auto-transition |
| | `login` | `pages/Auth/LoginPage.tsx` | Phone / Google / Apple mock sign-in hydrating `authUser` & profile |
| | `in-store` | `pages/InStore/InStorePage.tsx` | Store companion mode, store switcher, barcode scan & quick entry |
| | `shopping-list` | `pages/InStore/ShoppingListPage.tsx` | Interactive checklist with one-tap move-to-online-cart conversion |
| | `ui-kit` | `pages/UIKit/UIKitPage.tsx` | Live dual-brand Design System & Shared Component Gallery (`?page=ui-kit`) |

---

## 3. Non-Negotiable Architecture & Design-System Rules

### 3.1 Active Brand Modes (`WE` + `MP New` Filled — `Before / Baseline` Retired)
- User-facing `Before / Baseline` switching has been **retired** (`TASK-17`). All active product screens target **`WE` (`brand='we'`, `variant='proposal'`)** and **`MP New` (`brand='mp'`, `variant='proposal'`, Filled scheme)** across `lang = 'en' | 'tc'`.
- **CRITICAL — Split-View Viewport Safety**: Inside any page or shared component, **NEVER** read `brand`, `variant`, `lang`, or `appTheme` directly from `useAppStore`. Always read from `useEffectiveViewport()`, `useEffectiveTheme()`, and `useI18n()` so left & right phones inside `SplitCompareStage` render 100% independently.

### 3.2 Semantic CSS Tokens & Component Geometry (`../docs/we-mp-design-system-spec.md`)
Always consume semantic tokens from `src/styles/tokens.css` and shared components from `src/components/shared/`:
- **WE vs MP (`MP New`) Core Palette**:
  - **WE**: Primary `#E40032`, Canvas `#F7F7F7`, Card `#FFFFFF`, TabBar `#FFFFFF` / active `#E40032`, `Noto Sans`.
  - **MP (`MP New`)**: Brand Primary & Primary CTA `#28443C`, Decorative Gold `#DDB97D`, Current Price `#426D5E`, Product Add Button `#2B5979` fill + `#DDB97D` gold icon/text, Selected `FilterPill` `#0F3655` fill + `#DDB97D` gold text, Canvas `#F7F5F0`, TabBar & MP Categories Header `#28443C`, EN Heading/Price `Lora` (TC UI heading falls back to `Noto Sans TC`, price/ad-hero stays `Lora`), **`0px` sharp corners across all cards, buttons, inputs, sheets, and toasts**.
- **Button Radius by Size (WE)**: `XS (24px)` & `S (32px)` buttons use **`4px`** (`radius/sm`, e.g. Order Card & Contact Us actions); `M (40px)` & `L (48px)` buttons use **`8px`** (`radius/md`); `Outline` secondary buttons use `#C7C7C7` neutral border + `#1A1A1A` text.
- **Component Minimum Widths & States**: `FilterPill` `min-w-[64px]` (`md`) / `min-w-[52px]` (`sm`); `UnderlineTabs` `min-w-[52px]`; `SearchBar` `filled` state hides `×`, scan, and `Search` button; `ToastBanner` uses light semantic status cards; `FulfillmentSheet` locks fixed height `calc(100dvh - 44px)`.

### 3.3 Dual-Brand Icon Standard (`<BrandIcon />` & `../docs/we-mp-icon-spec.md`)
- Full Figma + Frontend unified specification: **[../docs/we-mp-icon-spec.md](file:///Users/user/Documents/Antigravity/testDesignUpdate/docs/we-mp-icon-spec.md)**.
- Use `<BrandIcon name="..." size={...} />` (`src/components/shared/BrandIcon.tsx`, **62** typed `BrandIconName` icons) for every functional icon inside `.app-viewport-shell` (**0 `lucide-react` leaks allowed**).
- WE uses **`2px` round cap/join, `R1.5–R2` exterior corners** (`public/assets/figma/icons-we/`); MP uses **`1.5px` square/butt cap, miter join, `R0` sharp corners** (`public/assets/figma/icons-mp/`). Top header fulfillment icon (`truck` / `cnc-bag`) renders at **`20×20px` bare icon with no background circle**.

### 3.4 Full-Site Bilingual Copy (`useI18n()`) & Responsive Fixed Bars (`.app-fixed-bar`)
- Wrap all user-facing copy with `t('English Copy')` (dictionaries in `src/i18n/dictionaries/`): **Wellcome → 惠康**, **Market Place stays Market Place**, idiomatic HK Traditional Chinese (`購物車`, `網購店取`, `落單`, `慳`, `免運費`).
- Every `position: fixed` bar/sheet inside the mobile shell **MUST** carry `.app-fixed-bar`.

---

## 4. Relational State Engine & Scenario Seeds (`useAppStore.ts` & `seeds.ts`)

**Hard Rule — Zero Orphan Page Mocks & Zero Invented Non-Figma Modules:** All interactive mutations flow through `src/store/useAppStore.ts`, and **no agent may invent UI sections absent from Figma** (e.g., no `Order Milestone Gift`, no `My Coupons` row in Cart, no top fulfillment tabs in Checkout).

### Built-in Scenario Seeds (`src/data/seeds.ts`)
| Seed ID (and URL Aliases) | Purpose | Initial State Summary |
| :--- | :--- | :--- |
| `default` (alias `empty`) | Standard first-load experience | Signed-in Lucy (`12,480` yuu pts), **empty cart by default**, sample orders, 3 saved cards & wishlist |
| `demo-cart` (alias `promo`) | **Mandatory Cart & Checkout Visual QA state** | Pre-loaded multi-buy promo items (`2 for 20% off` / `Buy 2 for $30`) + 1 `Out of stock` unavailable item |
| `fresh-guest` | New-user onboarding & in-store | Signed-out Guest (`0` pts), empty cart, ready for Splash → Login → In-Store |
| `smart-tips-near-free` | Cart threshold & Smart Tips flow | Home Delivery cart near free-delivery threshold |
| `aftersales-ready` | Refund & review loop | Pre-loaded delivered mixed order ready for refund & rating |

---

## 5. Hardened 5-Gate Visual QA (`../docs/visual-qa-sop-and-prompts.md` & `.agents/skills/visual-qa-figma/SKILL.md`)

Before merging any UI change to `uat`, pass **all gates**:
1. **Build Gate**: `npm run build && npm run build:uat` (`0` TypeScript / Vite errors, `0` `lucide-react` imports inside pages/shared).
2. **Populated-State Side-by-Side Figma Comparison Gate (CRITICAL)**:
   - Never rely solely on empty-cart default state or DOM counters! For Cart, Checkout, Categories, and Home, always load **`?seed=demo-cart`** (plus empty state for Cart) and visually compare actual browser screenshots **side-by-side against exported Figma ground-truth frames** module by module.
   - Any non-Figma hallucinated module/entry is an automatic **P0 Blocker**.
3. **Computed-DOM & Pixel-Diff Gate**: Broken images = `0`, horizontal overflow (`scrollWidth > clientWidth`) = `0`, MP non-`0px` card/button radii = `0`, MP `#E40032` red leaks = `0`.
