# Aura E-Commerce Platform (MERN)

A full-stack Indian e-commerce storefront built with MongoDB, Express, React, and Node.js. The product-free landing page links into a 12-category catalog with at least 10 sample products in every category; signing in or creating an account takes customers to the catalog. Sample catalog data is shown in development even when MongoDB is unavailable.

---

## 🚀 Key Features

*   **Customer accounts:** JWT login/signup and protected account, order, and wishlist pages.
*   **Catalog:** 120 sample products across all 12 categories, with search, category and price filters, sorting, pagination, product reviews, and recommendations.
*   **3D styling:** Subtle CSS perspective and hover depth on product cards, category tiles, and product imagery, with reduced-motion support. Product models are not required.
*   **Shopping:** Server-backed carts and wishlists for signed-in customers; guest carts are kept locally and merged on sign-in.
*   **Checkout:** Cash on Delivery is available. Razorpay online checkout is enabled only when server keys are configured; order totals and stock are validated by the server, and payments are verified before an order is marked paid.
*   **Admin:** Product management, sales summary, order list, and delivery status updates.
*   **Development fallback:** If MongoDB is offline outside production, the server uses an in-memory sample catalog. Those changes are not persistent.

---

## 🛠️ Tech Stack

*   **Frontend:** React (Vite), React Router v6, Tailwind CSS v4, Axios, Lucide icons.
*   **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Multer, Razorpay, Helmet, CORS.
*   **Testing:** Jest & Supertest (Backend), Vitest & React Testing Library (Frontend).

---

## 📂 Project Structure

```text
├── server/
│   ├── src/
│   │   ├── config/          # DB config
│   │   ├── controllers/     # Controller functions
│   │   ├── middleware/      # Auth & error handlers
│   │   ├── models/          # Mongoose Schemas (User, Product, Order)
│   │   ├── routes/          # Express API route maps
│   │   ├── services/        # AI Recommendation engines
│   │   └── app.js & server.js
│   ├── tests/               # Backend Jest suites
│   ├── seed.js              # Database seeder
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/      # Persistent layouts (Navbar, Footer)
│   │   ├── context/         # Auth & Cart Global Contexts (Redux Backed)
│   │   ├── redux/           # Redux Toolkit Slices (Auth & Cart state)
│   │   ├── pages/           # Shop screens (Home, Products, Admin, Checkout)
│   │   ├── services/        # Axios API Client layers
│   │   └── tests/           # Frontend Vitest suites
│   ├── index.html
│   ├── vite.config.js & vitest.config.js
│   └── package.json
├── package.json             # Workspace manager script
├── API_CONTRACT.md          # Full API definitions
├── TESTING_REPORT.md        # Integration bug logs
└── REVIEW_CHECKLIST.md      # Walkthrough log
```

---

## 🛠️ Installation & Run Commands

1.  **Clone & Navigate:**
    ```bash
    git clone <repo-url>
    cd ecommerce-platform
    ```
2.  **Install dependencies recursively:**
    ```bash
    npm run setup
    ```
3.  **Configure the backend:** Copy `server/.env.example` to `server/.env`, set a private `JWT_SECRET` (at least 32 random characters) and your `MONGO_URI`. Razorpay test credentials are optional; without them, use Cash on Delivery.
4.  **Seed the catalog (optional; requires MongoDB):**
    ```bash
    npm run seed --prefix server
    ```
    **Warning:** seeding clears the existing users, products, and orders in the configured database before inserting the sample accounts and products.
5.  **Start both servers:**
    ```bash
    npm run dev
    ```
    *   Frontend local dashboard: [http://localhost:5173/](http://localhost:5173/)
    *   Backend API check: [http://localhost:5000/](http://localhost:5000/)
6.  **Run tests:**
    ```bash
    npm test
    ```

---

## Demo credentials

- **Customer Account:** `user@example.com` / `password123`

---

## 🔮 Future Improvements

- **Embeddings-based recommendations:** Upgrade the content recommendation engine to use OpenAI embeddings or similar vector-based similarity scoring (stored per product in MongoDB vector search + cosine similarity).
- **Image upload to cloud storage:** Integrate Multer with AWS S3 or Cloudinary storage for product images instead of local filesystem uploads.
- **Order email notifications:** Integrate SendGrid, Nodemailer, or AWS SES to send HTML order receipts and status change notifications to clients.
- Cloudinary uploads, email/OTP account verification and recovery, address book, coupons, returns/refunds, and expanded category/brand/size/color product management are not implemented yet.

---

## 📸 Screenshots

![Home Page](./docs/screenshot-home.png)

