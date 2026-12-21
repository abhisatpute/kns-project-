# KSN Platform — Full Stack

Kitchen & Steel Network — Multi-role e-commerce platform with Admin, Retailer, and Customer portals.

## 🏗 Tech Stack

**Backend:** Node.js · Express · MongoDB (Mongoose) · Socket.io · JWT · Cloudinary · Multer · Zod
**Frontend:** React 18 · TypeScript · Vite · TailwindCSS · React Query · Zustand · Framer Motion · Recharts · React Router v6

---

## 📁 Project Structure

```
ksn-project/
├── ksn-backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js       # MongoDB connection
│   │   │   ├── socket.js         # Socket.io setup & emitters
│   │   │   └── cloudinary.js     # Cloudinary + Multer config
│   │   ├── models/
│   │   │   ├── User.model.js     # User (admin/retailer/customer)
│   │   │   ├── Product.model.js  # Product with pricing tiers
│   │   │   ├── Category.model.js # Product categories
│   │   │   ├── Combo.model.js    # Bundle/combo products
│   │   │   ├── Order.model.js    # Orders with status pipeline
│   │   │   └── Promotion.model.js# Promotions & coupons
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── admin.controller.js
│   │   │   ├── product.controller.js
│   │   │   ├── combo.controller.js
│   │   │   └── order.controller.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── admin.routes.js
│   │   │   ├── product.routes.js
│   │   │   ├── combo.routes.js
│   │   │   ├── order.routes.js
│   │   │   ├── retailer.routes.js
│   │   │   ├── customer.routes.js
│   │   │   └── upload.routes.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js   # JWT + role-based auth
│   │   │   ├── errorHandler.js      # Global error handler
│   │   │   └── validate.middleware.js # Zod validation
│   │   ├── utils/
│   │   │   └── seed.js             # DB seeder
│   │   └── server.js               # Entry point
│   ├── uploads/                    # Local image fallback
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── ksn-frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── AdminLayout.tsx
    │   │   │   ├── RetailerLayout.tsx
    │   │   │   └── CustomerLayout.tsx
    │   │   ├── ui/
    │   │   │   └── index.tsx       # Shared UI components
    │   │   └── charts/             # Chart components
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   ├── AdminOverview.tsx
    │   │   │   ├── AdminInventory.tsx
    │   │   │   ├── AdminOrders.tsx
    │   │   │   └── AdminRetailers.tsx
    │   │   ├── retailer/
    │   │   │   └── RetailerCatalog.tsx
    │   │   ├── customer/
    │   │   │   └── ShopPages.tsx
    │   │   └── LoginPage.tsx
    │   ├── hooks/
    │   │   ├── useQueries.ts       # React Query hooks
    │   │   └── useSocket.ts        # Socket.io hook
    │   ├── services/
    │   │   └── api.ts              # Axios API client
    │   ├── store/
    │   │   ├── auth.store.ts       # Zustand auth state
    │   │   └── cart.store.ts       # Zustand cart state
    │   ├── types/
    │   │   └── index.ts            # TypeScript types
    │   ├── utils/
    │   ├── App.tsx                 # Router & providers
    │   ├── main.tsx
    │   └── index.css               # Tailwind + custom styles
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    └── package.json
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd ksn-backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI and Cloudinary credentials

# Seed the database
npm run seed

# Start development server
npm run dev
# → Running on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd ksn-frontend

# Install dependencies
npm install

# Start development server
npm run dev
# → Running on http://localhost:5173
```

---

## 🔐 Demo Credentials (after seeding)

| Role     | Email                    | Password     |
|----------|--------------------------|--------------|
| Admin    | admin@ksn.com            | admin123     |
| Retailer | sunita@retailer.com      | retailer123  |
| Customer | rahul@customer.com       | customer123  |

---

## 🌐 API Endpoints

| Method | Endpoint                        | Auth        | Description              |
|--------|---------------------------------|-------------|--------------------------|
| POST   | /api/auth/register              | Public      | Register user            |
| POST   | /api/auth/login                 | Public      | Login                    |
| GET    | /api/auth/me                    | Any         | Get current user         |
| GET    | /api/products                   | Public      | List products            |
| POST   | /api/products                   | Admin       | Create product           |
| PATCH  | /api/products/:id               | Admin       | Update product           |
| GET    | /api/combos                     | Public      | List combos              |
| POST   | /api/combos                     | Admin       | Create combo             |
| POST   | /api/orders                     | Auth        | Place order              |
| GET    | /api/orders                     | Auth        | Get orders               |
| PATCH  | /api/orders/:id/status          | Admin       | Update order status      |
| GET    | /api/admin/dashboard            | Admin       | Dashboard stats          |
| GET    | /api/admin/retailers            | Admin       | List retailers           |
| PATCH  | /api/admin/retailers/:id/approve| Admin       | Approve retailer         |

---

## ✨ Features

- **Multi-role auth** — JWT with admin / retailer / customer roles
- **Product management** — CRUD with Cloudinary image upload, multi-pricing (retail/wholesale/combo)
- **Combo builder** — Customizable product bundles, Zomato-style UI
- **Order pipeline** — Full status lifecycle with Socket.io real-time updates
- **Credit system** — Retailer credit limits, utilization tracking
- **Analytics** — Revenue charts, category splits, top products
- **Coupons** — Percentage & flat discount coupons with validation

## 📦 Production Deployment

- **Frontend:** Vercel (`npm run build` → deploy `dist/`)
- **Backend:** Heroku / Railway / Render (set env vars)
- **Database:** MongoDB Atlas
- **Images:** Cloudinary (set up account, add credentials to .env)
