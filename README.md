# ShamaShop

ShamaShop is a full-stack multi-vendor ecommerce platform built with Next.js App Router, MongoDB, NextAuth, and Tailwind CSS.

The project includes:

- Role-based authentication (admin, vendor, user)
- Storefront with categorized product browsing
- Cart and checkout flow
- Stripe and PayPal payment endpoints
- Vendor product management and dashboard analytics
- Admin marketplace analytics dashboard
- Order tracking with real-time updates (SSE)

## Tech Stack

- Next.js 16.2.1 (App Router, webpack)
- React 19
- TypeScript
- Tailwind CSS v4
- MongoDB + Mongoose
- NextAuth credentials provider
- Zustand (cart state)
- Stripe SDK
- PayPal Server SDK

## Project Structure

Core directories:

- src/app: pages and API routes
- src/components: reusable UI components
- src/lib: auth, db, payments, helpers
- src/models: Mongoose models
- src/store: Zustand client stores
- src/types: custom TypeScript declarations

Important app routes:

- /: storefront
- /products/[id]: product details
- /cart: cart
- /checkout: checkout (shopper role)
- /orders: user orders
- /dashboard/admin: admin analytics
- /dashboard/vendor: vendor analytics + add product module

Important API routes:

- /api/auth/register
- /api/auth/[...nextauth]
- /api/products
- /api/orders
- /api/orders/[id]/status
- /api/payments/stripe/intent
- /api/payments/paypal/order
- /api/payments/paypal/capture
- /api/seed
- /api/realtime/stream

## Features by Role

### User (Shopper)

- Browse and filter products by category
- Add to cart and place orders
- View order timeline/status

### Vendor

- Access vendor dashboard
- Add products from UI (Add Product module)
- View sales metrics and recent products
- Update order statuses for own items

### Admin

- Access platform-wide dashboard
- View total orders, vendors, products, revenue
- Monitor latest orders and marketplace snapshot

## Local Setup

### 1) Clone and install

```bash
git clone https://github.com/ehtishamaslam871/ShamaShop.git
cd ShamaShop
npm install
```

### 2) Configure environment

Create .env.local in the project root.

Required:

```env
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_long_random_secret
```

Optional (needed only for payment flow testing):

```env
STRIPE_SECRET_KEY=sk_test_xxxxx
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_ENV=sandbox
```

### 3) Start development server

```bash
npm run dev
```

Open http://localhost:3000.

## Demo Data

You can seed demo users and products in two ways:

- Click Load Demo Products on the storefront empty state
- Send POST request to /api/seed

Seeded demo credentials:

- admin@shamashop.com / Admin@123
- vendor@shamashop.com / Vendor@123
- user@shamashop.com / User@123

## Scripts

```bash
npm run dev      # start local dev server
npm run build    # production build
npm run start    # run production server
npm run lint     # lint checks
```

## Security Notes

- Do not commit real secrets in .env files.
- In production, use secure random NEXTAUTH_SECRET.
- Limit /api/seed usage to non-production environments.
- Configure MongoDB IP access and database users properly.

## Deployment Notes

- Ensure all required env vars are set on your host.
- Use a production MongoDB connection.
- Add payment keys only if Stripe/PayPal checkout is enabled.

## Current Status

This repository currently includes:

- Modern responsive storefront UI
- Categorized product sections
- Shopper-only purchasing restrictions
- Vendor Add Product module integrated in dashboard