# Local Verification Checklist

## Setup

1. Install dependencies with `npm run setup`.
2. Copy `server/.env.example` to `server/.env`. Configure `MONGO_URI` and a private `JWT_SECRET`.
3. Optionally add Razorpay test credentials. Cash on Delivery works without them.
4. With MongoDB running, import sample accounts and products using `npm run seed --prefix server`. **Seeding clears users, products, and orders in the configured database.**
5. Start both applications with `npm run dev`, then open `http://localhost:5173`.

## Verified

| Area | Verification |
|---|---|
| Landing page | React test confirms it has category navigation and no product cards. |
| Sample catalog | Automated catalog test checks at least 10 unique products in each of 12 categories (120 total). Mongo seed and development fallback use the same catalog data. |
| 3D presentation | CSS perspective and hover depth are applied to product cards, category tiles, and product images; reduced-motion preferences are respected. |
| Cart API | Automated test verifies server-backed quantities, catalog prices, and stock limits. |
| Wishlist API | Automated test verifies authenticated save, list, and remove operations. |
| Cash on Delivery | Automated test verifies server-calculated totals, stock deduction, and pending payment status. |
| Payment trust boundary | Automated test confirms a client cannot create a paid online order through the COD endpoint. |
| Build and tests | Backend Jest suite and frontend Vitest suite pass; Vite production build succeeds. |

## Not verified here

- Razorpay capture/signature flow requires valid Razorpay test credentials.
- MongoDB persistence requires a running MongoDB instance.
- Cloudinary uploads, email/OTP account verification, address book, coupons, returns/refunds, and expanded product variant filters remain future work.
