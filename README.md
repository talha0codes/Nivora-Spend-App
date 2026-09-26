# SmartSpend — Personal Expense Tracker & Insights

> **Track smarter. Understand your spending.**
> 
> *React • TypeScript • Data Visualization • Google Drive Sync • Local Cache • Responsive UI*

SmartSpend is a portfolio-quality personal finance web application that helps users record personal expenses, understand spending patterns in Pakistani Rupees (PKR / Rs.), and receive deterministic data-driven insights. It features private cloud synchronization with Google Drive using the verified narrowest scope (`drive.file`) and resilient offline caching.

---

## 🔒 Security-First Architecture & Cloud Sync

### 1. Google Authentication
- **Official OpenID Connect**: Uses Google's official OAuth identity provider via the Firebase Auth SDK (`signInWithPopup`).
- **Zero Passwords**: SmartSpend never asks for, handles, or stores Google passwords.
- **Data Minimization**: Only reads basic profile information (`uid`, display name, email, avatar).

### 2. Private Google Drive Cloud Storage
- **Least Privilege Scope**: Strictly requests `https://www.googleapis.com/auth/drive.file`. SmartSpend creates, reads, and updates **only** its own file (`smartspend_data.json`).
- **Zero Unrelated Access**: SmartSpend cannot read, list, search, or alter any of the user's other Drive files, Docs, Sheets, or photos.
- **User File Ownership**: Data is stored inside the user's own Google Drive rather than on a third-party multi-tenant database.

### 3. In-Memory Token Security
- OAuth access tokens are stored strictly in volatile JavaScript module memory (`cachedAccessToken`).
- **Never written** to `localStorage`, `sessionStorage`, cookies, or browser IndexedDB.
- Tokens and sensitive parameters are stripped and never printed to console logs or error banners.

### 4. Deterministic Multi-Device Synchronization & Tombstones
- **Tombstones (`deletedAt`)**: Deleted expenses are stamped with `deletedAt` and `updatedAt`. This prevents stale devices from resurrecting deleted records during background sync.
- **Three-Way Record-Level Merge**: Rather than overwriting whole files, SmartSpend merges records based on unique IDs and timestamps (Last-Write-Wins).
- **Anti-Overwrite Guardrail**: Prevents an empty or stale local dataset from wiping out populated cloud records.

### 5. Resilient Local-to-Cloud Migration
- When pre-existing local expenses are detected upon signing in, users are presented with a safe 3-option dialog (*Sync Existing Expenses*, *Keep Local Data Offline*, *Start Fresh*).
- Unauthenticated data is backed up persistently in `localStorage` under `smartspend_backup_pre_auth`.
- Local data is **only** cleared after cloud upload has completed successfully and has been independently read back and verified.

### 6. Cloud Disconnect vs. Deletion
- **"Disconnect Google Drive"**: Revokes the local session and removes in-memory tokens. The cloud file in Google Drive remains untouched.
- **"Delete Cloud File"**: Requires deliberate double confirmation to permanently delete `smartspend_data.json` from Drive.

---

## 🌟 Key Application Features

### 1. Unified Dashboard
- **Four Summary Cards**: Total Spent, Today, This Month (September 2026), and Top Category (with share percentage).
- **Interactive Time-Series Chart**: Daily spending trajectory over the past 7 or 14 days with custom dark tooltips.
- **Category Donut & Progress Distribution**: Visual breakdown across Food, Transport, Study, Shopping, Bills, Health, Entertainment, and Other.
- **Recent Transactions Ledger**: Quick access to latest purchases with instant edit and delete actions.

### 2. Deterministic Smart Insights Engine
Calculates real mathematical patterns locally with zero hallucination:
- **Week-over-Week Changes**: Compares the last 7 days against the previous 7-day period with exact percentage and PKR delta.
- **Top Category Dominance**: Analyzes the heaviest spending area and its proportion of total spend.
- **Largest Single Expense**: Identifies the single highest outlay with context and date.
- **Category Surge Detection**: Pinpoints categories that grew substantially (>40% increase) compared to earlier intervals.
- **Unusually High Spending Days**: Highlights days exceeding 2.0× the user's 30-day daily average.
- **Baseline Data Handling**: Transparently explains when more data entries are needed rather than guessing.

### 3. Comprehensive Transactions Ledger
- **Live Search**: Instant client-side search across notes, categories, and payment methods.
- **Multi-Level Filters**: Filter by Category, Payment Channel (Cash, Card, Online, Other), and Time Horizons (Today, This Week, This Month, Last Month, All Time).
- **Sorting Options**: Sort by Newest, Oldest, Highest Amount, or Lowest Amount.
- **Direct Export**: One-click export of filtered records to CSV.

### 4. Deep-Dive Spending Analytics
- **Monthly Spend Bar Chart**: Historical expenditure comparisons across months.
- **Weekly Spend Pacing**: Velocity analysis comparing the current 7-day window with the previous week.
- **Category Deep Dive**: Transaction count, total volume, and average cost per transaction per category.
- **Payment Method Allocations**: Distribution across Cash, Card, and Online transactions.

### 5. Settings & Data Portability
- **Cloud Storage Tab**: Displays Google account status, last synced timestamp, manual sync trigger, and safe disconnect.
- **Currency Format Toggle**: Choose between `Rs.` (e.g., `Rs. 1,500`) and `PKR` (e.g., `PKR 1,500`).
- **Interactive Dataset Switcher**: Switch on-demand between 4 presets (Empty, Small [5], Normal [24], Large [36]) to verify empty states, small datasets, and multi-month historical trends.
- **JSON Backup & Restore**: Export full JSON database backups and restore them locally.
- **CSV Reports**: Export formatted spreadsheets for financial records.
- **Safe Reset**: Secure data-wipe dialog requiring explicit confirmation.

---

## 📐 Architecture & Code Structure

```
src/
├── types/
│   └── expense.ts            # Expense model (with updatedAt & deletedAt), GoogleUser, CloudSyncPayload
├── services/
│   ├── auth.ts               # Google OAuth, Firebase Auth initialization, in-memory token cache
│   └── driveSync.ts          # Google Drive v3 REST API, multipart uploads, 3-way tombstone merge
├── hooks/
│   └── useSyncExpenses.ts    # Orchestrates optimistic UI, sync queue, network listeners, and migration
├── data/
│   └── sampleData.ts         # Pre-configured realistic PKR datasets (Empty, Small, Normal, Large)
├── utils/
│   ├── formatters.ts         # Currency (Intl.NumberFormat 'en-PK'), relative dates, percentage formatters
│   ├── storage.ts            # LocalStorage persistence, per-user cache, persistent pre-auth backup
│   ├── calculations.ts       # Pure functions for totals, date windows, category and payment breakdowns
│   └── insights.ts           # Deterministic smart insights engine (WoW, surges, high-spending days)
├── components/
│   ├── auth/                 # AuthModal (permission transparency), MigrationModal (data loss prevention)
│   ├── ui/                   # Reusable atomic UI (Button, Card, Modal, ConfirmDialog, Toast)
│   ├── common/               # AppHeader (account badge & sync status), MobileNav, CategoryIcon, EmptyState
│   ├── expense/              # ExpenseModal, ExpenseRow, ExpenseFilters
│   ├── charts/               # SpendingTimeChart, CategoryBreakdownChart (Recharts)
│   └── insights/             # SmartInsightsCard
├── pages/
│   ├── DashboardPage.tsx     # Overview cards, charts, insights, recent expenses
│   ├── TransactionsPage.tsx  # Searchable, filterable transaction table
│   ├── AnalyticsPage.tsx     # Monthly charts, weekly pacing, category analytics
│   └── SettingsPage.tsx      # Cloud storage controls, currency preference, dataset switcher, export/import
├── App.tsx                   # Main state orchestration, keyboard shortcuts, modal management
├── main.tsx                  # React entry point
└── index.css                 # Tailwind CSS directives, typography tokens, custom scrollbars
```

---

## 🚀 Setup & Local Development

### Prerequisites
- Node.js (v18+)
- npm or pnpm

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd smartspend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

### Production Build & Verification
```bash
# Run TypeScript compilation and Vite build
npm run build

# Preview production build locally
npm run preview
```
