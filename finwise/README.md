# 💚 FinWise — Your Money, Simplified

> A production-ready personal finance management web app built with React, TypeScript, Vite, Tailwind CSS, and Firebase. Designed to be cute, modern, and powerful enough for real daily use.

![FinWise Banner](https://placehold.co/1200x400/14b8a6/ffffff?text=FinWise+—+Your+Money%2C+Simplified)

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [Folder Structure](#4-folder-structure)
5. [Firebase Setup (Step-by-Step)](#5-firebase-setup-step-by-step)
6. [Local Development](#6-local-development)
7. [Firestore Database Structure](#7-firestore-database-structure)
8. [Firebase Security Rules](#8-firebase-security-rules)
9. [Design System](#9-design-system)
10. [Component Hierarchy](#10-component-hierarchy)
11. [Deploying to Vercel](#11-deploying-to-vercel)
12. [Troubleshooting](#12-troubleshooting)
13. [Future Roadmap](#13-future-roadmap)

---

## 1. Project Overview

FinWise is a fintech SaaS web application that helps people track expenses, set budgets, create savings goals, and understand their financial health — all in a beautifully designed, mobile-first interface.

### Who is it for?

When users register, they select a **financial profile**:

| Profile | Focus |
|---|---|
| 🎓 Student | Allowance tracking, school expenses, savings goals |
| 👨‍👩‍👧 Parent | Family budgeting, child expenses, household bills |
| 🏠 Independent Adult | Full personal budget control |
| 💼 Employee | Salary tracking, expense management |
| 💻 Freelancer | Irregular income, tax estimates, client payments |
| 🏢 Business Owner | Revenue, operating expenses, profit overview |
| 💑 Couple | Joint budgeting, shared expenses |
| 🌅 Retiree | Pension management, healthcare, leisure |
| ✨ Other | Fully customizable |

The app personalizes the dashboard, insights, and suggestions based on this profile.

---

## 2. Features

### ✅ Core Features
- **Email & Google Authentication** via Firebase Auth
- **Personalized Onboarding** (profile type + currency selection)
- **Dashboard** with real-time stats, charts, and insights
- **Expense Tracking** with 12+ categories, payment methods, and notes
- **Income Tracking** with 8+ income sources and 6-month trend chart
- **Budget Planner** with visual progress bars and overspending alerts
- **Savings Goals** with progress tracking and "add funds" flow
- **Financial Reports** with monthly/annual views, PDF & CSV export
- **Financial Health Score** (0–100 scoring across 5 dimensions)
- **Smart Insights** auto-generated from real transaction data
- **Dark Mode / Light Mode** toggle with persistence

### 🏆 Advanced Features
- Multi-currency support (15 currencies)
- Daily streak tracker
- Budget overspending alerts (toast notifications)
- Goal completion celebrations
- Responsive & mobile-first layout
- Secure Firestore rules (users only access their own data)
- Category-based spending breakdown (pie chart)
- 7-day daily overview chart
- 12-month income vs expense trend

---

## 3. Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| State Management | Zustand (with persist middleware) |
| Routing | React Router v6 |
| Backend / Auth | Firebase 10 (Auth + Firestore) |
| Charts | Recharts |
| Date Utilities | date-fns |
| Notifications | react-hot-toast |
| Icons | lucide-react |
| PDF Export | jsPDF |
| Hosting | Vercel (free tier) |

---

## 4. Folder Structure

```
finwise/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── auth/               # (reserved for future auth UI components)
│   │   ├── dashboard/          # (reserved for dashboard widgets)
│   │   ├── expenses/
│   │   │   └── AddTransactionModal.tsx   # Add expense/income modal
│   │   ├── shared/
│   │   │   ├── AppLayout.tsx   # Main layout wrapper (sidebar + topbar + outlet)
│   │   │   ├── Sidebar.tsx     # Left navigation sidebar
│   │   │   ├── TopBar.tsx      # Top header bar
│   │   │   ├── Modal.tsx       # Reusable modal component
│   │   │   ├── StatCard.tsx    # Metric display card
│   │   │   ├── EmptyState.tsx  # Empty state with illustration
│   │   │   └── ProgressBar.tsx # Animated progress bar
│   │   └── (other sections...)
│   ├── hooks/
│   │   └── useFinancialData.ts # Loads all Firestore data + computes dashboard stats
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── OnboardingPage.tsx  # 4-step onboarding wizard
│   │   ├── DashboardPage.tsx   # Main dashboard
│   │   ├── ExpensesPage.tsx
│   │   ├── IncomePage.tsx
│   │   ├── BudgetsPage.tsx
│   │   ├── GoalsPage.tsx
│   │   ├── ReportsPage.tsx
│   │   └── SettingsPage.tsx
│   ├── services/
│   │   ├── firebase.ts         # Firebase app initialization
│   │   ├── auth.service.ts     # Auth helpers (login, register, profile CRUD)
│   │   ├── transactions.service.ts
│   │   ├── budgets.service.ts
│   │   └── goals.service.ts
│   ├── store/
│   │   └── useAppStore.ts      # Zustand global store
│   ├── styles/
│   │   └── globals.css         # Tailwind base + custom CSS classes
│   ├── types/
│   │   └── index.ts            # All TypeScript interfaces
│   ├── utils/
│   │   └── index.ts            # formatCurrency, calculateHealthScore, insights, constants
│   ├── App.tsx                 # Root with auth listener + all routes
│   └── main.tsx                # React entry point
├── .env.example                # Environment variable template
├── .gitignore
├── firestore.rules             # Production Firestore security rules
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vercel.json                 # Vercel SPA rewrite config
└── vite.config.ts
```

---

## 5. Firebase Setup (Step-by-Step)

> ⚠️ This is the most important step. Without Firebase, nothing works.

### Step 1: Create a Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add project"**
3. Name it `finwise` (or anything you like)
4. Disable Google Analytics (optional, you can enable it)
5. Click **"Create project"**

### Step 2: Enable Authentication

1. In the Firebase console, go to **Build → Authentication**
2. Click **"Get Started"**
3. Under **"Sign-in method"**, enable:
   - ✅ **Email/Password**
   - ✅ **Google** (click "Enable", add your project's support email)
4. Click **Save**

### Step 3: Create Firestore Database

1. Go to **Build → Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in production mode"** (we'll add proper rules)
4. Select a Firestore location (closest to your users, e.g., `asia-southeast1` for Philippines)
5. Click **"Enable"**

### Step 4: Add Security Rules

1. In Firestore, click the **"Rules"** tab
2. Delete the existing rules
3. Paste the contents of `firestore.rules` (from this project)
4. Click **"Publish"**

### Step 5: Get Your Config Keys

1. In Firebase console, go to ⚙️ **Project Settings**
2. Scroll to **"Your apps"**
3. Click **"Add app"** → choose the **Web** icon (`</>`)
4. Register the app (name it `finwise-web`)
5. Copy the `firebaseConfig` object — it looks like this:

```js
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### Step 6: Add Authorized Domain (for Google Auth)

1. In Firebase console → **Authentication → Settings → Authorized domains**
2. Add your Vercel domain (e.g., `your-app.vercel.app`)
3. Also add `localhost` if it's not already there

---

## 6. Local Development

### Prerequisites

- Node.js **18+** (check with `node -v`)
- npm 9+ or pnpm/yarn

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/finwise.git
cd finwise

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Now open .env.local and fill in your Firebase credentials

# 4. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Environment Variables

Create `.env.local` in the project root with your Firebase keys:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

> ⚠️ **Never commit `.env.local` to Git!** It's already in `.gitignore`.

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
```

---

## 7. Firestore Database Structure

```
Firestore/
│
├── users/
│   └── {uid}/
│       ├── uid: string
│       ├── name: string
│       ├── email: string
│       ├── profileType: "student" | "parent" | "employee" | ...
│       ├── currency: "PHP" | "USD" | ...
│       ├── currencySymbol: "₱" | "$" | ...
│       ├── country: string
│       ├── onboardingCompleted: boolean
│       ├── streak: number
│       ├── lastActiveDate: string (yyyy-MM-dd)
│       ├── badges: string[]
│       ├── theme: "light" | "dark"
│       ├── createdAt: Timestamp
│       └── updatedAt: Timestamp
│
├── transactions/
│   └── {transactionId}/
│       ├── uid: string           # owner's user ID
│       ├── type: "expense" | "income"
│       ├── amount: number
│       ├── category: string      # e.g. "food", "salary"
│       ├── customCategory?: string
│       ├── notes?: string
│       ├── date: string          # "yyyy-MM-dd"
│       ├── paymentMethod?: string
│       ├── isRecurring?: boolean
│       ├── recurringInterval?: string
│       ├── createdAt: Timestamp
│       └── updatedAt: Timestamp
│
├── budgets/
│   └── {budgetId}/
│       ├── uid: string
│       ├── name: string
│       ├── category: string
│       ├── limit: number
│       ├── spent: number         # updated when expense is added
│       ├── period: "weekly" | "monthly" | "yearly"
│       ├── startDate: string
│       ├── endDate: string
│       ├── color: string         # hex color
│       ├── createdAt: Timestamp
│       └── updatedAt: Timestamp
│
├── goals/
│   └── {goalId}/
│       ├── uid: string
│       ├── name: string
│       ├── category: string
│       ├── targetAmount: number
│       ├── currentAmount: number
│       ├── targetDate: string
│       ├── color: string
│       ├── emoji: string
│       ├── isCompleted: boolean
│       ├── createdAt: Timestamp
│       └── updatedAt: Timestamp
│
├── notifications/
│   └── {notifId}/
│       ├── uid: string
│       ├── type: string
│       ├── title: string
│       ├── message: string
│       ├── isRead: boolean
│       ├── createdAt: Timestamp
│       └── relatedId?: string
│
└── settings/
    └── {uid}/
        ├── notifications: { budgetAlerts, billReminders, ... }
        ├── privacy: { hideBalances }
        └── display: { compactMode, showCents }
```

---

## 8. Firebase Security Rules

The security rules in `firestore.rules` enforce:

- ✅ **Authentication required** for all operations
- ✅ **Users can only access their own data** (checked via `uid` field)
- ✅ **Amount validation** (0 to 999,999,999)
- ✅ **String length limits** to prevent abuse
- ✅ **Type validation** for enums (transaction types, budget periods)
- ✅ **Immutable fields** (uid, email cannot be changed after creation)
- ✅ **Notifications** — users can only mark their own as read
- ✅ **Catch-all deny rule** at the bottom

To deploy the rules:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (choose Firestore only)
firebase init firestore

# Deploy rules
firebase deploy --only firestore:rules
```

Or just paste them manually in the Firebase Console → Firestore → Rules tab.

---

## 9. Design System

### Colors

| Name | Hex | Usage |
|---|---|---|
| Mint 500 | `#14b8a6` | Primary brand, CTAs, income |
| Coral 500 | `#f04923` | Expenses, danger, alerts |
| Violet 500 | `#8b5cf6` | Goals, health score, premium |
| Gold 500 | `#f59e0b` | Streaks, warnings, achievements |

### Typography

| Font | Role |
|---|---|
| Plus Jakarta Sans | Headings, display text |
| Inter | Body text, UI elements |
| JetBrains Mono | Numbers, amounts, code |

### Key CSS Classes (globals.css)

```css
/* Cards */
.card         /* standard card */
.card-hover   /* interactive card with hover effect */

/* Buttons */
.btn-primary    /* teal gradient, main CTA */
.btn-secondary  /* neutral, secondary action */
.btn-ghost      /* transparent, icon buttons */
.btn-danger     /* red, destructive actions */

/* Form */
.input          /* styled input field */
.label          /* form field label */

/* Badges */
.badge-mint     /* green badge */
.badge-coral    /* red badge */
.badge-gold     /* yellow badge */
.badge-violet   /* purple badge */

/* Text */
.gradient-text  /* hero/brand gradient text */
.amount-income  /* green monospace amount */
.amount-expense /* red monospace amount */
```

### Animation Classes

```css
.animate-float        /* gentle up-down float */
.animate-slide-up     /* slide in from bottom */
.animate-fade-in      /* fade in */
.animate-bounce-soft  /* soft bounce */
.animate-shimmer      /* skeleton loading shimmer */
```

---

## 10. Component Hierarchy

```
App.tsx
├── SplashScreen (loading state)
├── GuestOnly routes
│   ├── LoginPage
│   ├── RegisterPage
│   └── ForgotPasswordPage
├── RequireOnboarding
│   └── OnboardingPage (4 steps)
└── RequireAuth
    └── AppLayout
        ├── Sidebar
        │   └── NavLink × 6
        ├── TopBar
        │   └── AddTransactionModal (quick add)
        └── <Outlet> (main content)
            ├── DashboardPage
            │   ├── StatCard × 4
            │   ├── AreaChart (7-day overview)
            │   ├── HealthScoreRing
            │   ├── RecentTransactionsList
            │   ├── BudgetSummaryList
            │   ├── GoalSummaryList
            │   ├── InsightsGrid
            │   └── CategoryPieChart
            ├── ExpensesPage
            │   ├── FilterBar
            │   ├── SummaryCards × 3
            │   └── GroupedTransactionList
            │       └── TransactionRow × n
            ├── IncomePage
            │   ├── 6-month BarChart
            │   └── GroupedTransactionList
            ├── BudgetsPage
            │   ├── TotalUsageCard
            │   └── BudgetCard × n
            │       └── ProgressBar
            ├── GoalsPage
            │   ├── OverviewCard
            │   └── GoalCard × n
            │       ├── ProgressBar
            │       └── AddFundsModal
            ├── ReportsPage
            │   ├── 12-month BarChart
            │   ├── Savings LineChart
            │   ├── CategoryBreakdown
            │   └── TransactionTable
            └── SettingsPage
                ├── ProfileSection
                ├── AppearanceSection
                └── AccountSection
```

---

## 11. Deploying to Vercel

### Method A: GitHub → Vercel (Recommended)

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/finwise.git
   git push -u origin main
   ```

2. Go to [https://vercel.com](https://vercel.com) and log in

3. Click **"Add New → Project"**

4. Import your GitHub repository

5. Configure the project:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

6. **Add Environment Variables** (this is critical!):
   - Click "Environment Variables"
   - Add each variable from your `.env.local`:
     ```
     VITE_FIREBASE_API_KEY
     VITE_FIREBASE_AUTH_DOMAIN
     VITE_FIREBASE_PROJECT_ID
     VITE_FIREBASE_STORAGE_BUCKET
     VITE_FIREBASE_MESSAGING_SENDER_ID
     VITE_FIREBASE_APP_ID
     ```

7. Click **"Deploy"**

8. After deployment, copy your Vercel URL (e.g., `https://finwise-xyz.vercel.app`)

9. Add that URL to Firebase Console → Authentication → Settings → Authorized domains

### Method B: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow the prompts, then add env vars:
vercel env add VITE_FIREBASE_API_KEY
# (repeat for each variable)

# Redeploy with env vars
vercel --prod
```

---

## 12. Troubleshooting

### ❌ "Firebase: Error (auth/api-key-not-valid)"
→ Your `.env.local` is missing or has the wrong API key. Double-check `VITE_FIREBASE_API_KEY`.

### ❌ "Missing or insufficient permissions"
→ Firestore security rules are blocking access. Make sure you've published the `firestore.rules` file. Also check that the logged-in user's `uid` matches the document's `uid` field.

### ❌ Google Sign-In popup closes immediately / fails
→ Add your domain to Firebase Console → Authentication → Settings → Authorized domains. For local dev, add `localhost`.

### ❌ Charts not showing
→ Add some transactions first. Charts require data to render.

### ❌ TypeScript errors on build
→ Run `npm run lint` to see specific errors. Most common is unused imports — remove them.

### ❌ Vercel build fails
→ Make sure all environment variables are set in Vercel dashboard. The `VITE_` prefix is required for Vite to expose them.

### ❌ App shows blank page after login
→ Onboarding may not have completed. Try navigating to `/onboarding` directly.

### ❌ Dark mode flickers on load
→ The theme is stored in Zustand (persisted to localStorage). On first load it reads from storage and applies. This is normal.

---

## 13. Future Roadmap

### Phase 2 — Enhanced Features
- [ ] **Recurring Transactions** — auto-log monthly rent, subscriptions
- [ ] **Bill Reminders** — push notifications via Firebase Cloud Messaging
- [ ] **Bank Import** — CSV import from banks
- [ ] **Budget Templates** — pre-built budgets for each profile type
- [ ] **Savings Challenges** — "No-spend week", "₱500 challenge"
- [ ] **Financial Checkup** — monthly automated report email

### Phase 3 — Social & Gamification
- [ ] **Achievement Badges** — visual badge wall
- [ ] **Streak Rewards** — unlock features at streak milestones
- [ ] **Couple Mode** — shared budget dashboard
- [ ] **Referral Program**

### Phase 4 — Advanced Analytics
- [ ] **AI-Powered Insights** — OpenAI integration for personalized advice
- [ ] **Predictive Budgeting** — forecast next month based on patterns
- [ ] **Investment Tracker** — stocks, crypto, mutual funds
- [ ] **Tax Estimator** — for freelancers (especially PH BIR)
- [ ] **Net Worth Tracker** — assets minus liabilities

### Phase 5 — Platform Expansion
- [ ] **PWA (Offline Support)** — works without internet
- [ ] **Mobile App** — React Native version
- [ ] **Team / Business Plan** — multi-user organization accounts
- [ ] **API Integrations** — GCash, PayMaya, bank feeds

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add your feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — feel free to use this project for personal or commercial purposes.

---

## 💬 Support

If you run into issues:
1. Check the [Troubleshooting](#12-troubleshooting) section
2. Search existing [GitHub Issues](https://github.com/yourusername/finwise/issues)
3. Open a new issue with:
   - What you tried to do
   - What you expected
   - What actually happened
   - Browser console errors (F12 → Console)

---

Made with 💚 by the FinWise team. Built for everyday people who want to understand and improve their financial lives.
