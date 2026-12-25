# MarketFlow — Multi-Tenant SaaS Marketplace Demo

**Brand:** NYM TECH  
**Tagline:** *Empowering Businesses Through Technology.*

MarketFlow is an interactive, bilingual (**English / বাংলা**) multi-vendor e-commerce SaaS marketplace demonstration built for Bangladesh. It showcases a complete client-side simulation across three role portals—**Customer Marketplace**, **Seller Studio**, and **Super Admin Console**—with **BDT (`৳`)** currency formatting, realistic Bangladeshi addresses and delivery methods, and automatic multi-vendor order splitting.

> **Demo Notice:** All stores, products, customers, orders, and payment confirmations (Cash on Delivery, bKash, Nagad, Card) are simulated client-side using React state and `localStorage`. No real payment gateways, credentials, or production databases are connected.

---

## Features

- **Customer Marketplace**
  - Promotional hero banner carousel managed dynamically from Super Admin CMS.
  - Independent multi-tenant store showcase (**Dhaka Loom Studio**, **TechBazar BD**, **Noksha Living**, **Botanica BD**) with dedicated branded storefronts.
  - Category tabs, live search (name/SKU/store), store filter, price range slider, and sorting.
  - Product Detail Modal with image gallery, variant selector, stock indicators, and interactive customer ratings & reviews.
  - Multi-vendor shopping bag automatically grouped by seller store with dynamic totals.
  - Bangladesh checkout flow (divisions, BD phone validation, delivery options, simulated payments) that **splits orders by seller**.
  - Order history with an interactive 5-step tracking timeline (`Placed` → `Confirmed` → `Packed` → `On the Way` → `Delivered`).
  - Wishlist management.

- **Seller Studio (Multi-Tenant)**
  - Switch between independent tenant stores live.
  - Overview KPIs, 7-day sales bar chart, recent orders, and activity feed.
  - Add, edit, and delete products with bilingual fields and studio image picker / custom URL support.
  - Inventory management with inline stock steppers and low-stock filtering.
  - Store-specific order management (status updates propagate instantly to Customer tracking).
  - Sales reports and client-side CSV order export.
  - Store profile customization (bilingual names, tagline, contact details, delivery window, brand accent color).

- **Super Admin Console**
  - Platform GMV, live commission earned, active/pending stores, total orders, and tenant revenue breakdown.
  - Store governance: approve, reject, suspend, and reactivate seller stores.
  - Platform-wide order monitoring and product moderation (feature / delete).
  - Demo user directory with status toggles.
  - Categories & promotional banners CMS.
  - Editable platform commission rate (%) with real-time seller payout recalculation.
  - Chronological platform activity audit log.

- **Bilingual Localization**
  - Complete **English (`EN`) / Bengali (`বাংলা`)** interface toggle with Bengali numerals and `৳` BDT formatting.

---

## Local Setup

```bash
npm install --legacy-peer-deps
npm run dev
```

Available scripts in `package.json`:

- `npm run dev` — Start the local Vite development server (port 3000)
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Type-check TypeScript (`tsc --noEmit`)

---

## GitHub Pages Deployment

The repository is configured for automatic GitHub Pages deployment under the `/MarketFlow/` base path:

1. **`vite.config.ts`** sets `base: '/MarketFlow/'` automatically when `GITHUB_ACTIONS=true` or `VITE_BASE_PATH=/MarketFlow/` (while keeping `/` for local development and preview servers).
2. **All images are imported as ES modules** (`src/data/images.ts`) so Vite bundles and rewrites asset paths safely under `/MarketFlow/`.
3. **`.github/workflows/deploy.yml`** runs on pushes to `main`:
   - Installs dependencies using `npm install --legacy-peer-deps`
   - Runs `npm run build` with `VITE_BASE_PATH: /MarketFlow/`
   - Uploads and deploys `./dist` to GitHub Pages

To build locally with the exact GitHub Pages base path:

```bash
VITE_BASE_PATH=/MarketFlow/ npm run build
```

In your GitHub repository settings, set **Pages → Source** to **GitHub Actions**.

---

## Project Structure

```text
src/
├── assets/images/              # Generated studio photography
├── components/
│   ├── admin/                  # Super Admin Console
│   ├── marketplace/            # Header, UtilityBar, Storefront, Catalog, Cart, Checkout
│   ├── seller/                 # Seller Studio Dashboard
│   ├── ui/                     # Reusable primitives (SmartImage, StatusLabels, EmptyState, Toast)
│   └── Footer.tsx
├── context/StoreContext.tsx    # Centralized demo state + localStorage persistence
├── data/
│   ├── images.ts               # Bundled ES module image imports
│   └── seed.ts                 # Realistic Bangladesh sample stores, products & orders
├── i18n/translations.ts        # Complete EN / বাংলা dictionary
├── types/index.ts              # Shared TypeScript interfaces
├── utils/format.ts             # BDT formatting, Bengali digits, BD phone validation & CSV export
├── App.tsx
├── index.css                   # Tailwind v4 theme tokens & animations
└── main.tsx
```

---

© NYM TECH — Empowering Businesses Through Technology.
