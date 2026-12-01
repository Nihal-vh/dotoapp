# Ennas POS Design System & UI Blueprint

A production-ready reference guide and design blueprint based on the **Ennas POS** interface. Use this guide to recreate the same clean, tactile, refined-gray aesthetic in any web application, dashboard, or point-of-sale tool.

---

## 1. Design Philosophy

* **Refined Gray Palette:** Avoid harsh pure blacks or generic primary blues/greens. Use soft zinc/slate neutrals (`zinc-50` through `zinc-900`) with low-contrast borders (`border-zinc-200/80`) to achieve a calm, premium look that does not fatigue eyes during long work shifts.
* **Dual-Typography Hierarchy:**
  * **UI & Body:** `Plus Jakarta Sans` — modern geometric sans-serif for high readability on small screens.
  * **Numbers, Pricing & Totals:** `JetBrains Mono` — tabular monospace font ensuring all currency amounts, weights, and timestamps align vertically without shifting.
* **Tactile Micro-Interactions:** Subtle scaling (`active:scale-[0.98]`), fast tap handling (`touch-action: manipulation`), and soft shadows (`shadow-2xs`) give interfaces the feel of dedicated native hardware.
* **Zero Emojis — 100% Vector SVG:** Maintain a consistent 1.8–2.0px stroke aesthetic with consistent bounding boxes (`24x24`).
* **Adaptive Multi-Form-Factor Layout:**
  * **Counter Tablets (iPad, Galaxy Tab, Touch Monitors):** Side-by-side terminal with persistent dual columns (`md:flex-row`).
  * **Mobile Phones (< 768px):** Clean menu view with a floating bottom order pill that triggers a full slide-up drawer.

---

## 2. Global Head & CSS Setup

Add this configuration to the `<head>` of your HTML document:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <!-- Viewport Lock: Prevents accidental mobile browser zooming while tapping rapidly -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    
    <!-- PWA & Mobile Standalone Tags (Full-screen kiosk mode on iPad & Android) -->
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="apple-mobile-web-app-title" content="App Name">
    <meta name="theme-color" content="#18181b">

    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>

    <!-- Google Fonts: Plus Jakarta Sans & JetBrains Mono -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Tailwind Config Extension -->
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
                        mono: ['"JetBrains Mono"', 'monospace'],
                    },
                    boxShadow: {
                        '2xs': '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
                        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.02)',
                        'card': '0 2px 6px -1px rgba(0, 0, 0, 0.05), 0 1px 4px -1px rgba(0, 0, 0, 0.02)',
                    }
                }
            }
        }
    </script>

    <!-- Base Utility CSS -->
    <style>
        * {
            -webkit-tap-highlight-color: transparent;
            touch-action: manipulation;
        }
        .safe-bottom {
            padding-bottom: env(safe-area-inset-bottom, 0px);
        }
        /* Custom Clean Scrollbar */
        ::-webkit-scrollbar {
            width: 5px;
            height: 5px;
        }
        ::-webkit-scrollbar-track {
            background: transparent;
        }
        ::-webkit-scrollbar-thumb {
            background: #d4d4d8;
            border-radius: 9999px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #a1a1aa;
        }
    </style>
</head>
<body class="bg-[#f8f9fa] text-zinc-700 font-sans h-screen h-[100dvh] overflow-hidden flex flex-col antialiased select-none w-full max-w-full">
```

---

## 3. Color Tokens & Surface Hierarchy

| Role | Tailwind Class | Hex / Usage |
| :--- | :--- | :--- |
| **Main Canvas** | `bg-[#f8f9fa]` or `bg-[#f5f6f8]` | Neutral soft background that minimizes eye strain. |
| **Card / Surface** | `bg-white` | Elevated surface for cards, panels, and modals. |
| **Subtle Inset Surface** | `bg-zinc-50` / `bg-zinc-100` | Input backgrounds, quantity counters, unselected pills. |
| **Default Borders** | `border-zinc-200/80` | Ultra-clean boundary lines between sections and panels. |
| **Interactive Borders** | `border-zinc-300` | Active input focus or card hover borders. |
| **Dark Primary Fill** | `bg-zinc-900` or `bg-zinc-800` | Primary CTA buttons, active tabs, header accent. |
| **Primary Text** | `text-zinc-900` / `text-zinc-800` | Headings, totals, item titles. |
| **Secondary Text** | `text-zinc-500` / `text-zinc-600` | Meta info, calculation formulas, inactive items. |
| **Muted Labels** | `text-zinc-400` | Uppercase micro-labels, keyboard shortcuts. |
| **Success / Cash** | `text-emerald-700`, `bg-emerald-50` | Positive revenue, profit margins, change due. |
| **Danger / Expense** | `text-rose-700`, `bg-rose-50` | Expenses, delete actions, negative variances. |

---

## 4. Typography Scale & Hierarchy

| Element | Classes | Example Usage |
| :--- | :--- | :--- |
| **Micro Uppercase Tag** | `text-[10px] font-semibold text-zinc-400 uppercase tracking-wider` | Section categories, input labels, badge tags |
| **Body / Product Name** | `text-xs sm:text-sm font-semibold text-zinc-800 leading-snug` | Product titles, order items, list titles |
| **Tabular Price** | `text-xs sm:text-sm font-mono font-bold text-zinc-900` | Rates, subtotals, catalog item prices |
| **Card / Hero Total** | `text-xl sm:text-2xl font-bold font-mono text-zinc-900` | Checkout payable total, KPI metric card value |
| **Keyboard Shortcut Tag** | `px-1.5 py-0.5 rounded bg-white border border-zinc-200 text-zinc-500 font-mono text-[10px]` | `<kbd>F9</kbd> Checkout` |

---

## 5. UI Component Library

### 5.1 Top Navigation Header
Compact, non-intrusive header with brand identity, icon navigation, register status, and search input:

```html
<header class="bg-white border-b border-zinc-200/80 px-3 py-1.5 flex items-center justify-between flex-shrink-0 w-full z-20 gap-2 shadow-2xs">
    <div class="flex items-center gap-2 sm:gap-4 min-w-0">
        <!-- Logo -->
        <a href="#" class="flex items-center gap-1.5 flex-shrink-0">
            <div class="w-7 h-7 rounded-lg bg-zinc-800 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            </div>
            <span class="text-sm font-bold tracking-tight text-zinc-800">Ennas POS</span>
        </a>

        <!-- Nav Links (Active & Inactive) -->
        <nav class="flex items-center gap-1 min-w-0 overflow-x-auto scrollbar-none">
            <a href="#" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-800 text-white flex items-center gap-1.5 flex-shrink-0 shadow-2xs">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                <span>Terminal</span>
            </a>
            <a href="#" class="px-2.5 py-1 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors flex items-center gap-1.5 flex-shrink-0">
                <svg class="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                <span>Orders</span>
            </a>
        </nav>
    </div>

    <!-- Search Input -->
    <div class="relative w-36 sm:w-48">
        <input 
            type="text" 
            placeholder="Search items ( / )..."
            class="w-full bg-zinc-50 text-xs text-zinc-700 placeholder-zinc-400 rounded-lg pl-7 pr-3 py-1.5 border border-zinc-200 focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors"
        />
        <svg class="w-3.5 h-3.5 absolute left-2 top-2 text-zinc-400 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
    </div>
</header>
```

---

### 5.2 Filter Pills & Category Bar
Horizontal scrollable category pills with color indicator dots:

```html
<div class="flex items-center gap-1.5 overflow-x-auto pb-1.5 flex-shrink-0 scrollbar-none touch-pan-x">
    <!-- Active Pill -->
    <button class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all bg-zinc-900 text-white flex items-center gap-2 cursor-pointer flex-shrink-0 shadow-2xs active:scale-[0.97] touch-manipulation">
        <span>All Items</span>
        <span class="text-[10px] sm:text-xs text-zinc-300 font-mono">(48)</span>
    </button>

    <!-- Inactive Pill with Color Dot -->
    <button class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 border border-zinc-200/90 flex items-center gap-2 cursor-pointer flex-shrink-0 shadow-2xs active:scale-[0.97] touch-manipulation">
        <span class="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-amber-500"></span>
        <span>Bakery & Snacks</span>
        <span class="text-[10px] sm:text-xs text-zinc-400 font-normal font-mono">(14)</span>
    </button>
</div>
```

---

### 5.3 Product / Catalog Card
Clean, tactile grid card with category header, unit type badge, price, and active in-cart counter:

```html
<!-- Default State -->
<div class="group bg-white hover:bg-zinc-50 border border-zinc-200/90 hover:border-zinc-300 rounded-2xl p-3 sm:p-3.5 text-left transition-all flex flex-col justify-between cursor-pointer shadow-2xs select-none active:scale-[0.98] touch-manipulation min-h-[96px] sm:min-h-[110px]">
    <div>
        <div class="flex items-center justify-between gap-1 mb-1.5">
            <span class="text-[10px] sm:text-[11px] font-semibold text-zinc-400 truncate uppercase tracking-wider">Bakery</span>
            <span class="text-[9px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200">piece</span>
        </div>
        <h3 class="font-semibold text-xs sm:text-sm text-zinc-800 leading-snug line-clamp-2 min-h-[34px]">
            Butter Croissant
        </h3>
    </div>
    <div class="mt-2 pt-2 border-t border-zinc-100 flex items-center justify-between">
        <span class="text-xs sm:text-sm font-mono font-bold text-zinc-900">₹65.00</span>
        <div class="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-zinc-100 text-zinc-500 group-hover:bg-zinc-900 group-hover:text-white flex items-center justify-center text-xs sm:text-sm font-bold transition-colors shadow-2xs">+</div>
    </div>
</div>

<!-- In-Cart / Active State -->
<div class="group bg-white border border-zinc-500 ring-2 ring-zinc-300 rounded-2xl p-3 sm:p-3.5 text-left transition-all flex flex-col justify-between cursor-pointer shadow-2xs select-none active:scale-[0.98] touch-manipulation min-h-[96px] sm:min-h-[110px]">
    <div>
        <div class="flex items-center justify-between gap-1 mb-1.5">
            <span class="text-[10px] sm:text-[11px] font-semibold text-zinc-400 truncate uppercase tracking-wider">Coolbar</span>
        </div>
        <h3 class="font-semibold text-xs sm:text-sm text-zinc-800 leading-snug line-clamp-2 min-h-[34px]">
            Fresh Mango Shake
        </h3>
    </div>
    <div class="mt-2 pt-2 border-t border-zinc-100 flex items-center justify-between">
        <span class="text-xs sm:text-sm font-mono font-bold text-zinc-900">₹80.00</span>
        <span class="text-[10px] sm:text-xs font-mono font-bold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-lg border border-zinc-300">2x</span>
    </div>
</div>
```

---

### 5.4 Cart Line Item & Quantity Steppers
Touch-optimized stepper controls designed specifically for finger tapping on shop tablets:

```html
<div class="bg-zinc-50/70 hover:bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/80 flex items-center justify-between gap-2.5 transition-colors">
    <div class="flex-1 min-w-0">
        <h4 class="font-semibold text-xs sm:text-sm text-zinc-800 truncate leading-tight">Chicken Shawarma Plate</h4>
        <p class="text-[11px] text-zinc-500 font-mono mt-0.5">₹140.00 × 2</p>
    </div>
    
    <!-- Stepper Controls (32px touch target) -->
    <div class="flex items-center space-x-1 flex-shrink-0">
        <button class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-900 active:bg-zinc-100 flex items-center justify-center text-sm font-bold cursor-pointer touch-manipulation shadow-2xs">-</button>
        <span class="w-6 sm:w-7 text-center font-mono text-xs sm:text-sm font-bold text-zinc-800">2</span>
        <button class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-900 active:bg-zinc-100 flex items-center justify-center text-sm font-bold cursor-pointer touch-manipulation shadow-2xs">+</button>
    </div>

    <!-- Line Total & Delete -->
    <div class="text-right flex items-center gap-1.5 flex-shrink-0">
        <span class="font-mono text-xs sm:text-sm font-bold text-zinc-900 min-w-[50px] text-right">₹280.00</span>
        <button class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-zinc-400 hover:text-rose-600 active:bg-rose-50 flex items-center justify-center cursor-pointer touch-manipulation" title="Remove item">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
    </div>
</div>
```

---

### 5.5 Segmented Payment Method Selector
Radio-style buttons for Cash / UPI / Card toggling:

```html
<div class="grid grid-cols-3 gap-2">
    <!-- Active State -->
    <button class="py-2.5 sm:py-2 rounded-xl border font-semibold text-xs sm:text-sm transition-all bg-zinc-900 border-zinc-900 text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 touch-manipulation">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/></svg>
        <span>Cash</span>
    </button>

    <!-- Inactive State -->
    <button class="py-2.5 sm:py-2 rounded-xl border font-semibold text-xs sm:text-sm transition-all bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 touch-manipulation">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>
        <span>UPI</span>
    </button>

    <!-- Inactive State -->
    <button class="py-2.5 sm:py-2 rounded-xl border font-semibold text-xs sm:text-sm transition-all bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 touch-manipulation">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
        <span>Card</span>
    </button>
</div>
```

---

### 5.6 Primary Action Checkout Button
High-contrast, bold, tactile trigger:

```html
<button class="w-full py-3 sm:py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md active:scale-[0.99] transition-transform flex items-center justify-center gap-2 cursor-pointer touch-manipulation">
    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
    <span>Checkout & Print (F9)</span>
</button>
```

---

### 5.7 Summary KPI Metric Card
Used across dashboards and management pages for top-level stats:

```html
<div class="bg-white p-3.5 rounded-xl border border-zinc-200/80 shadow-2xs">
    <div class="flex items-center justify-between text-zinc-400 mb-1.5">
        <span class="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Gross Revenue</span>
        <svg class="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
    </div>
    <div class="text-xl font-bold text-zinc-800 font-mono tracking-tight">₹14,250.00</div>
    <div class="text-[11px] text-zinc-400 mt-0.5">84 bills today • avg ₹169/order</div>
</div>
```

---

### 5.8 Clean Data Table
Refined data table with horizontal scroll wrapper and monospace values:

```html
<div class="bg-white rounded-xl border border-zinc-200/80 overflow-hidden shadow-2xs">
    <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
            <thead class="bg-zinc-50/80 text-zinc-500 font-semibold uppercase tracking-wider text-[10px] border-b border-zinc-200/80">
                <tr>
                    <th class="py-2.5 px-3.5">Product & Category</th>
                    <th class="py-2.5 px-3">Unit</th>
                    <th class="py-2.5 px-3 text-right">Cost Price</th>
                    <th class="py-2.5 px-3 text-right">Selling Price</th>
                    <th class="py-2.5 px-3 text-right">Margin</th>
                    <th class="py-2.5 px-3.5 text-right">Action</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-zinc-100">
                <tr class="hover:bg-zinc-50/70 transition-colors">
                    <td class="py-2.5 px-3.5">
                        <span class="font-semibold text-zinc-800">Chicken Shawarma Roll</span>
                        <span class="block text-[10px] text-zinc-400 uppercase">Shawarma Corner</span>
                    </td>
                    <td class="py-2.5 px-3 font-mono text-zinc-600">piece</td>
                    <td class="py-2.5 px-3 font-mono text-right text-zinc-500">₹45.00</td>
                    <td class="py-2.5 px-3 font-mono text-right font-bold text-zinc-800">₹100.00</td>
                    <td class="py-2.5 px-3 font-mono text-right font-bold text-emerald-600">+55.0%</td>
                    <td class="py-2.5 px-3.5 text-right">
                        <button class="px-2 py-1 text-xs font-semibold rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-700 cursor-pointer">Edit</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
```

---

### 5.9 Centered Modal Dialog
Modal backdrop with blur and rounded-2xl content card:

```html
<div class="fixed inset-0 bg-zinc-900/40 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
    <div class="bg-white border border-zinc-200 rounded-2xl w-full max-w-sm p-4 shadow-xl">
        <!-- Header -->
        <div class="flex items-center justify-between pb-2.5 mb-3 border-b border-zinc-100">
            <h3 class="text-xs font-semibold text-zinc-800 uppercase tracking-wider">Modal Title</h3>
            <button class="w-6 h-6 rounded-md text-zinc-400 hover:text-zinc-600 flex items-center justify-center cursor-pointer">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        </div>

        <!-- Body Form -->
        <div class="space-y-3">
            <div>
                <label class="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">Field Label</label>
                <input type="text" class="w-full bg-zinc-50 text-xs font-medium text-zinc-800 rounded-xl px-3 py-2 border border-zinc-200 focus:outline-none focus:border-zinc-400 focus:bg-white" />
            </div>
        </div>

        <!-- Action Footer -->
        <div class="flex items-center gap-2 pt-3 mt-3 border-t border-zinc-100">
            <button class="flex-1 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-semibold text-xs cursor-pointer">Cancel</button>
            <button class="flex-1 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs cursor-pointer">Confirm</button>
        </div>
    </div>
</div>
```

---

### 5.10 Mobile Floating Cart Bar (< 768px)
Sticky pill pinned to the bottom of mobile phones, alerting the cashier to the current order status:

```html
<div class="md:hidden fixed bottom-3 left-3 right-3 bg-zinc-900 text-white p-3 rounded-2xl shadow-2xl z-30 cursor-pointer flex items-center justify-between border border-zinc-800 active:scale-[0.99] transition-all touch-manipulation">
    <div class="flex items-center gap-3 min-w-0">
        <div class="relative w-9 h-9 rounded-xl bg-zinc-800 text-white flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <span class="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full min-w-[18px] text-center">3</span>
        </div>
        <div class="min-w-0">
            <div class="flex items-center gap-1.5">
                <span class="text-xs font-bold text-white tracking-wide">CURRENT ORDER</span>
                <span class="text-[11px] text-zinc-400 truncate">• 3 items</span>
            </div>
            <span class="text-[10px] text-zinc-400 block">Tap to review & checkout</span>
        </div>
    </div>
    <div class="flex items-center gap-2 flex-shrink-0">
        <span class="font-mono font-bold text-sm text-emerald-400">₹320.00</span>
        <div class="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
    </div>
</div>
```

---

## 6. 80mm Thermal Receipt Print Architecture

Ennas POS includes a dedicated printing design formatted for **80mm / 3-inch roll printers** (Epson, TVS, Star, Citizen, Posiflex):

```css
@media print {
    @page {
        size: 80mm auto;
        margin: 0mm;
    }
    html, body {
        width: 72mm !important;
        margin: 0 auto !important;
        padding: 0 !important;
        background: #fff !important;
        color: #000 !important;
    }
    body * {
        visibility: hidden !important;
    }
    #receipt-print, #receipt-print * {
        visibility: visible !important;
    }
    #receipt-print {
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        width: 72mm !important;
        margin: 0 auto !important;
        padding: 2mm 1mm !important;
        color: #000 !important;
        background: #fff !important;
        font-family: 'JetBrains Mono', 'Courier New', monospace !important;
        font-size: 10px !important;
        line-height: 1.25 !important;
        display: block !important;
    }
}
```

### Thermal Receipt HTML Structure:
```html
<div id="receipt-print">
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 4px;">
        <div style="font-size: 13px; font-weight: 800; letter-spacing: 0.5px;">ENNAS POS</div>
        <div style="font-size: 9px; font-weight: 600;">Main Road, Downtown Market</div>
        <div style="font-size: 8px;">Ph: +91 98765 43210</div>
    </div>

    <!-- Dashed Divider -->
    <div style="border-top: 1px dashed #000; margin: 4px 0;"></div>

    <!-- Metadata -->
    <div style="display: flex; justify-content: space-between; font-size: 8.5px;">
        <span>BILL: #1042</span>
        <span>16/10/2026 09:45 AM</span>
    </div>

    <div style="border-top: 1px dashed #000; margin: 4px 0;"></div>

    <!-- Items Table -->
    <table style="width: 100%; border-collapse: collapse; font-size: 9px;">
        <thead>
            <tr style="border-bottom: 1px dashed #000;">
                <th style="text-align: left; padding-bottom: 2px; width: 44%;">ITEM</th>
                <th style="text-align: center; padding-bottom: 2px; width: 14%;">QTY</th>
                <th style="text-align: right; padding-bottom: 2px; width: 18%;">RATE</th>
                <th style="text-align: right; padding-bottom: 2px; width: 24%;">TOTAL</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td style="text-align: left; padding: 2px 0;">Chicken Burger</td>
                <td style="text-align: center;">2</td>
                <td style="text-align: right;">120.00</td>
                <td style="text-align: right; font-weight: 700;">240.00</td>
            </tr>
        </tbody>
    </table>

    <div style="border-top: 1px dashed #000; margin: 4px 0;"></div>

    <!-- Totals -->
    <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 900; margin-top: 2px;">
        <span>NET PAYABLE:</span>
        <span>₹240.00</span>
    </div>

    <!-- Footer & QR -->
    <div style="text-align: center; font-size: 8.5px; margin-top: 6px;">
        <div>*** THANK YOU! VISIT AGAIN ***</div>
        <div style="font-size: 7.5px; color: #555; margin-top: 2px;">Fresh bakes & beverages everyday</div>
    </div>
</div>
```

---

## 7. Responsive Breakpoint Rules

| Breakpoint | Window Width | POS Terminal Behavior |
| :--- | :--- | :--- |
| **Mobile (`< 768px`)** | `< 768px` | Catalog occupies 100% width. Order panel transforms into a bottom sheet drawer. Bottom floating bar appears when items exist. |
| **Tablet Portrait (`md:`)** | `768px - 1023px` | Side-by-side terminal (`md:flex-row`). 2-column product grid (`md:grid-cols-2`), 320px persistent right cart sidebar. |
| **Tablet Landscape / Desktop (`lg:`)** | `1024px - 1279px` | Side-by-side terminal with 3-column catalog grid (`lg:grid-cols-3`), 350px right cart sidebar. |
| **Counter POS Monitor (`xl:`, `2xl:`)** | `1280px+` | High density: 4-5 column product grid, top-sellers row, live clock, expanded receipt preview. |

---

## 8. Summary Checklist for New Applications

1. Set `bg-[#f8f9fa]` as background canvas.
2. Configure **Plus Jakarta Sans** for UI and **JetBrains Mono** for pricing/numbers.
3. Use low-contrast borders: `border-zinc-200/80` instead of high-contrast solid gray.
4. Replace all emojis with inline SVGs (`stroke-width="2"`).
5. Apply `active:scale-[0.98]` and `touch-manipulation` to all buttons and actionable cards.
6. Use `md:flex-row` for split-view workflows on counter-mounted tablets.
7. Wrap tabular data in `<div class="overflow-x-auto">`.
8. Enforce 32px–44px minimum touch targets for cashier operation.
