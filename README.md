# 🧭 Bharat SFA (Sales Force Automation)

Bharat SFA is a modern, enterprise-grade Sales Force Automation platform designed to manage, track, and optimize field sales operations. It consists of a comprehensive **Super Admin Web Portal** for managers and a **Mobile-Optimized Executive Portal** for field sales representatives.

The application includes advanced features like **Live GPS Tracking (with an interactive movement simulator)**, offline-first operational toggles, automated beat route mapping, performance gamification (badges), orders checkout, and analytics dashboards.

---

## 🚀 Key Modules & Features

### 1. 🖥️ Super Admin Web Portal
An interactive administrative dashboard designed for managers to monitor and orchestrate field operations:
*   **Executive Dashboard**: Real-time operations summary, total sales counters, check-in completion ratios, and live status of field reps.
*   **Live GPS Tracker**: An interactive Leaflet map rendering real-time locations and movements of representatives. Features an integrated live GPS movement simulator (adjustable speed: 1x, 2x, 5x, 10x).
*   **Employee Management**: Directory of field executives, current status (Online, Meeting, Idle, Offline), battery level, and historical logs.
*   **Counter Management**: Central repository of retail outlets, location coordinates, assigned beat routes, and owner details.
*   **Order Management**: Track customer orders, invoice totals, discount logs, and fulfillment status.
*   **Routes Builder**: Visual builder to schedule beats, assign representatives, and prioritize store visits.
*   **Analytics Board**: Visualized sales performance (Recharts), Target vs. Actual sales metrics, and product category distributions.
*   **Payroll & Salary**: Automated computation of base salary, performance commissions, travel allowances, and expense reimbursements.

### 2. 📱 Sales Executive Portal
A mobile-responsive portal designed specifically for field representatives on the move:
*   **Home Dashboard**: Quick actions to Start Day, View Active Beat, and see the next store checklist.
*   **My Route**: Visual check-list of assigned stores for the day, marked as *Pending* or *Visited*.
*   **Check-In Verification**: Location check-in at retail counters, matching coordinates, and capturing attendance.
*   **Order Checkout**: Interactive digital product catalog to place new orders, manage quantities, and review billing details.
*   **No-Order Disruption Log**: Option to log visits where no orders were placed (e.g., owner unavailable, sufficient stock) with reason logging.
*   **Attendance & Diagnostics**: Daily clock-in/out logs, current battery levels, and live connectivity (Online/Offline) simulation.
*   **Performance Badges**: Gamified reward targets to track accomplishments like *Beat Master* or *Champion Seller*.

---

## 🛠️ Technology Stack

*   **Core Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
*   **Build Tool**: [Vite 8](https://vite.dev/) (fast HMR and building)
*   **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) (modern styling engine)
*   **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) (persistent local state store)
*   **Routing**: [React Router v7](https://reactrouter.com/)
*   **Maps & Geospatial**: [Leaflet](https://leafletjs.com/)
*   **Charts**: [Recharts](https://recharts.org/)
*   **Linter**: [Oxlint](https://oxc.rs/docs/guide/usage/linter/rules) (super-fast JavaScript/TypeScript linter)

---

## ⚡ Performance Optimizations

*   **Route-Level Code Splitting**: Utilizes `React.lazy` and `Suspense` for all pages. This reduces the initial JavaScript bundle size by **75%** (from 1.25 MB to just 302.4 kB).
*   **Dynamic Asset Bundling**: Heavy third-party libraries like Leaflet and Recharts are compiled into isolated dynamic chunks, loaded on demand only when visiting the GPS Tracker or Analytics modules.
*   **Sleek Loading Indicators**: Includes themed skeleton and spinner fallbacks to maintain visual continuity during dynamic module loading.

---

## 📁 Directory Structure

```text
sales-force-automation/
├── src/
│   ├── assets/             # Images, SVGs, and brand design assets
│   ├── layouts/            # Layout wraps (MasterLayout for Admin, ExecutiveLayout for Mobile)
│   ├── mock-data/          # Seed datasets (employees, outlets, products, notifications)
│   ├── pages/              # Page modules
│   │   └── executive/      # Dedicated pages for the sales representative portal
│   ├── store/              # Zustand state stores (sales, notification, theme)
│   ├── types/              # Global TypeScript models and interfaces
│   ├── utils/              # Help classes and mathematical helpers
│   ├── App.tsx             # Main routing registry & layout wrappers
│   └── main.tsx            # Application entry point
├── public/                 # Static assets (favicons, public images)
├── package.json            # Scripts & project dependencies
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite bundler rules
```

---

## 💻 Getting Started

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18 or higher recommended).

### 2. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 3. Run Development Server
Start the local server with hot module replacement (HMR):
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Build for Production
Compile TypeScript and bundle assets for production deployment:
```bash
npm run build
```
The output will be generated inside the `dist/` directory.

### 5. Code Quality Linting
Lint the codebase using Oxlint:
```bash
npm run lint
```
