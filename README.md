<p align="center">
  <img src="./Source-Code/public/logo.svg" alt="CompareBuy App Logo" width="120" height="120" />
</p>

<h1 align="center">CompareBuy</h1>

<p align="center">
  <strong>CompareBuy – Legal Awareness</strong> · Consumer Purchase Comparison and Legal Awareness Application<br/>
  <em>Compare clearly. Decide confidently.</em>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" />
  <img alt="Capacitor" src="https://img.shields.io/badge/Capacitor-9-119eff?logo=capacitor&logoColor=white" />
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Web%20%26%20Android-0c3b3c" />
</p>

---

## App Overview

| Field | Details |
|---|---|
| **App Name** | **CompareBuy** (full title: *CompareBuy – Legal Awareness*) |
| **App ID (Package ID)** | `com.comparebuy.app` |
| **npm Package Name** | `comparebuy` |
| **Domain** | Consumer purchase comparison and consumer legal awareness |
| **Repository** | [`CompareBuy_Legal_app`](https://github.com/navatharani25bscit-byte/CompareBuy_Legal_app) |
| **Source Folder** | `Source-Code/` |

**App ID:** `com.comparebuy.app` (configured in `Source-Code/capacitor.config.json` and `Source-Code/android/app/build.gradle` as `applicationId "com.comparebuy.app"`).

---

## Application Purpose

CompareBuy helps everyday shoppers compare product prices and terms side by side, keep organised purchase and comparison records, and understand their consumer rights in India so they can make informed buying decisions and take lawful next steps when a purchase goes wrong.

- **Problem Description:** Lack of accessible awareness about consumer purchase comparison records may lead to confusion or poor decisions.
- **Solution:** Clear educational content in simple English that helps users understand consumer issues and possible lawful next steps, combined with structured purchase and side-by-side comparison records.
- **Application Outcome / Use:** Users can enter relevant details for consumer purchase comparison records, examine calculated or side-by-side results, and make a better informed choice.
- **Everyday goals:**
  - Track purchases with GST, discounts, shop names and quantities, and review total spending with charts.
  - Compare two or more sellers or products on comparable unit price, tax, shipping and overall value.
  - Plan purchases with a wishlist and move saved wishlist items directly into a comparison.
  - Learn the Consumer Protection Act, 2019 and six core consumer rights through plain-language cards and an interactive quiz.
  - Prepare self-help complaint drafts (seller letter, legal notice, Consumer Commission complaint) and reach official National Consumer Helpline (NCH) channels.
  - Keep data private and offline on the user's own device (`localStorage`), with PDF/CSV export and JSON backup/restore.

---

## Six Features

1. **Smart Side-by-Side Product Comparison (`Compare`)**
   Compare two or more products side by side using brand, shop/seller, category, quantity and price. Automatically calculates unit prices, discounts, GST/tax, shipping, final totals, price differences and value scores with paise-accurate rounding. Displays attractive result cards, tables and visual price bars that highlight the lower comparable unit price and better value, plus saved comparison records (save, view, search, load, delete) and active-comparison persistence in `localStorage`.

2. **Purchase Form, Records & Purchase History (`Purchases` / `Purchase History`)**
   Validated purchase form with product name, brand, category, quantity, shop, purchase date, price, discount and GST fields, a completion progress tracker, and quick-fill chips. Saved purchase history offers search, shop/price/type filters, sorting, table and card views, record editing, delete confirmation with undo, automatic dashboard/statistics updates, and filtered CSV export.

3. **Live Dashboard & Analytics (`Dashboard` & `Analytics`)**
   Real-data KPI cards for total purchases, total spending, recent purchases and comparison summaries with custom-built SVG charts. The Analytics page adds category statistics, shop-wise spending breakdowns, comparison charts and 30/90-day spending summaries computed directly from the user's saved records.

4. **Wishlist Connected to Comparison (`Wishlist`)**
   Add, edit and remove wishlist products with brand, expected price and notes. Wishlist items link straight to the comparison workspace so users can compare one item or multiple saved items side by side in one click.

5. **Consumer Legal Awareness & Interactive Rights Quiz (`Legal Awareness`)**
   Six major Indian consumer rights presented as attractive icon cards, Consumer Protection Act 2019 vs 1986 comparison, consumer responsibilities and duty checklist, and six important consumer protection mechanisms. Explains five common consumer issues — overcharging, defective products, misleading advertisements, incorrect billing and unfair trade practices — with evidence to keep and lawful next steps. Includes a 10-question multiple-choice consumer rights quiz with scores, correct answers and explanations.

6. **Complaint Draft Generator & Official NCH Resources (`Complaint Draft`)**
   Generates three self-help document formats — seller complaint letter, legal notice, and Consumer Commission complaint — from product, shop, purchase and issue details, with automatic claim-amount calculations and a missing-fields checklist. Supports copy, print/PDF and download actions and lists official National Consumer Helpline resources: toll-free **1915**, **1800-11-4000**, SMS **8800001915**, NCH portal (`consumerhelpline.gov.in`) and e-Daakhil filing guidance.

**Supporting capabilities:** email/password Login and Registration pages with validation and local session handling, a global header search bar across products, brands, shops and saved records, and a Profile & Settings page with user info, preferences, JSON backup/restore and data management.

---

## Technical Uses

| Layer / Technology | Use in CompareBuy |
|---|---|
| **React 19** (`react`, `react-dom` `^19.3.1`) | Component-based UI built with functional components and Hooks (`useState`, `useEffect`, `useMemo`, `useRef`) |
| **Vite 8** (`vite` `^8.4.5`, `@vitejs/plugin-react` `^6.3.1`) | Development server with HMR, JSX transformation, and optimised production bundling into `Source-Code/dist/` |
| **JavaScript (ES Modules)** | Application logic, validation, currency/date formatting, storage serializers and calculation utilities |
| **Custom CSS3** (`src/styles/index.css`) | Navy-and-teal design system, CSS Grid and Flexbox layouts, animations, card components and responsive breakpoints (desktop to small mobile) |
| **Inline SVG Graphics** | Original CompareBuy shopping-bag logo (`public/logo.svg`, `BrandLogo.jsx`), icon set, illustrations and zero-dependency SVG charts |
| **Browser `localStorage` & `sessionStorage`** | Offline persistence of users/session, purchases, wishlist, saved and active comparisons, complaint draft form, preferences and quiz score |
| **Browser Blob & Print APIs** | Client-side CSV generation and download, print-window PDF reports, JSON backup/restore and clipboard copy — no backend server required |
| **Capacitor 9** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android` `^9.2.1`) | Wraps the web build (`dist/`) into a native Android Studio project (`Source-Code/android/`) with package ID `com.comparebuy.app` |
| **oxlint** (`^1.98.0`) | Fast static code linting via `npm run lint` |

---

## Platform

- **Web (Desktop & Mobile Browsers):** Responsive single-page React + Vite application (`Source-Code/`) that runs in Chrome, Edge, Firefox and Safari and adapts to screen widths from large desktops down to small phones.
- **Android (Native Wrapper via Capacitor 9):** Packaged Android application with **App Name** `CompareBuy` and **App ID** `com.comparebuy.app` in `Source-Code/android/`, built and run with Android Studio (or Gradle) after syncing the web `dist/` build.
- **Data Platform:** Fully client-side and offline-first — all records and preferences are stored locally in the browser/WebView `localStorage` with no external backend or cloud database.

---

## End Users

- **Indian online and offline shoppers** comparing prices across sellers (such as Amazon.in, Flipkart, Croma, Reliance Digital and local stores) and recording GST bills.
- **Everyday consumers facing purchase problems** (overcharging above MRP, defective goods, wrong bills, misleading ads, unfair trade practices) who need clear next steps and draft letters.
- **Students and learners** studying consumer rights, the Consumer Protection Act, 2019, and responsible digital buying habits.
- **First-time or budget-conscious buyers** who want wishlist planning, spending analytics and value-for-money comparisons without complex accounting software.
- **Privacy-conscious users** who prefer their purchase records and personal details to stay locally on their own phone or computer.

---

## 25 Prompts That Were Given to Create This App

These prompts are reconstructed verbatim (keyboard backspace/duplicate-key artifacts removed, original wording and spelling retained) from the project's session keylogs (`setup/keylogger/Windows/logs/`) and the matching `CHANGELOG.md` **Keylogger Report** entries.

*Baseline app scaffold prompt given just before this sequence (committed with India/INR localization):*
> `"Create a complete React + Vite application named CompareBuy - Legal Awareness for product price comparison, purchase records and Indian consumer rights. Make it professional and responsive."`

The user tracked the customization prompts below in groups — calling the first five *"five prompts"* and the first fifteen *"before 15 prompts"* (recorded in `2026-12-29__21-02-26.log` and `2026-12-29__22-01-29.log`):

### Prompts 1–5 — Localization, Homepage, Brand Logo, Navigation & Feature Cards (the first five prompts)
1. `"localize comparebuy comparison and catalog for india in INR"`
2. `"Build an attractive , unique homepage with premium colors, a hero section, shopping illustrations, welcome text and clear action buttons."`
3. `"Create an original professional CompareBuy SVG logo using a shopping bag and price comparison symbol. Use it throughout the app."`
4. `"Create a responsive navigation bar with logo, menu icons. The menu should have home,dashboard,purchases,Compare,wishlist,analystics,Legal awareness and profile. Add a working search bar and menu bar"`
5. `"Add attractive feature cards for product comparison, purchase management and consumer rights with icons , animations and working navigation buttons."`

### Prompts 6–15 — Dashboard, Purchase Form, History & Comparison Tools (completing "before 15 prompts")
6. `"Create a dashboard with purchase statistics,total spending,recent purchases and comparison summaries using attractive cards and charts with real saved data."`
7. `"Create a purchase form with product name,brand,category,quantity,shop,date and price fields with validation."`
8. `"Add discount and tax fields. Automatically calculate final purchase amounts and display a calculation breakdown"`
9. `"Create a purchase history page displaying saved records with product details,search,sorting and filters."`
10. `"Allow users to edit and delete purchase records with confirmation and automatically update related statistics"`
11. `"Create a product comparison page to compare atleast two products side by side using brand,shop,quantity and price details."`
12. `"Calculate unit prices,discounts,taxes,total costs and price difference accurately."`
13. `"Display comparison results using attractive cards and tables.Highlight the lower comparable unit price and better value."`
14. `"Allow users to save,view,search and delete previous product comparison records."`
15. `"Create a wishlist where users can add,edit and remove products with brand,expected price and notes."`

### Prompts 16–20 — Analytics & Legal Awareness, Complaint Generator
16. `"Create an analystics page with spending summaries,category statistics, shop-wise spending and comparison charts using actual records."`
17. `"Create a Legal Awareness page explaining the six major Indian consumer rights using attractive icon cards."`
18. `"Explain the Consumer Protection Act 2019, consumer responsibilities and important consumer protection mechanisms."`
19. `"Explain overcharging,defective products,misleading advertisements, incorrect billing and unfair trade parctices with lawful next step."`
20. `"Create a complaint draft generator with product,shop,purchase and issue details. Include official National Consumer Helpline resources. language should be only english"`

### Prompts 21–25 — Quiz, Profile, Storage/Exports, Full QA & Android App
21. `"Create an interactive consumer rights quiz with multi-choice questions, scores,correct answers and explanations."`
22. `"Create a profile and settings page with user information,preference and saved data management options."`
23. `"Implement localStorage for purchase,wishlist and comparisons. Add PDF and CSV export for purchase and comparison records."`
24. `"Test all pages,buttons,calculations,navigation and storage. Fix errors ,improve responsiveness and preserve every working features.Ensure the complete application works on mobile and desktop."`
25. `"Add CompareBuy Android app using Capacitor"` — recorded Android packaging instruction and commit message (`eb997f7`) executed with the Capacitor CLI commands `npm install @capacitor/core @capacitor/cli @capacitor/android`, `npm run build`, `npx cap init 'CompareBuy' 'com.comparebuy.app' --web-dir=dist`, `npx cap add android` and `npx cap sync android` (logged in `setup/keylogger/Windows/logs/2026-12-30__00-00-02.log`).

---

## Disclaimer

- **General awareness only — not legal advice.** CompareBuy explains India's consumer laws in plain language for general awareness only — this is not legal advice. Specific cases can have exceptions. For guidance on your situation, call the **National Consumer Helpline 1915**, contact your local consumer protection authority, or consult a qualified consumer lawyer/professional.
- **Complaint drafts are templates, not filings.** The Complaint Draft Generator produces general template drafts for consumer self-help based on the Consumer Protection Act, 2019. It is not a substitute for professional legal advice. Verify all names, dates, amounts and legal citations before submitting, and attach documentary proof (bill, payment record, photographs, ad screenshots) for official filings.
- **No government affiliation.** CompareBuy is an independent educational project and is not affiliated with, endorsed by, or acting on behalf of the Government of India, the National Consumer Helpline (NCH), Consumer Commissions or CCPA. Phone numbers and portals shown (1915, 1800-11-4000, 8800001915) are public official helpline details.
- **Estimates and comparisons.** Price, discount, GST, shipping, unit-price and value-score calculations are based solely on the figures entered by the user and are estimates — always verify against the seller's final invoice, MRP label and current tax rules.
- **Local data responsibility.** All records are stored locally in the browser or WebView on the user's device. Clearing browser/app data, uninstalling the app or using private mode may permanently delete saved records. Use the Profile page's JSON backup/export feature to keep your own copies. Login credentials entered in this demo app are also stored locally and are not sent to a secure authentication server.

---

## GitHub Repository

- **Repository:** https://github.com/navatharani25bscit-byte/CompareBuy_Legal_app
- **Clone URL (origin):** `http://github.com/navatharani25bscit-byte/CompareBuy_Legal_app.git`
- **Primary branch:** `main`
- **Application source code:** `Source-Code/`

```bash
git clone http://github.com/navatharani25bscit-byte/CompareBuy_Legal_app.git
cd CompareBuy_Legal_app/Source-Code
```

---

## Run and Build

### Web App (React + Vite)

All commands run inside `Source-Code/`:

```powershell
cd Source-Code
npm.cmd install
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

### Android App (Capacitor)

After `npm run build` generates `Source-Code/dist/`:

```powershell
npx cap sync android
npx cap open android
```
