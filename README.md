# Aura E-Commerce Platform (MERN)

A premium, full-stack e-commerce application built using MongoDB, Express.js, React, and Node.js. It features a responsive UI with a dark aesthetic, JWT authentication, a shopping cart, Stripe-backed elements payment forms, an admin product and sales dashboard, and an AI-powered content-based product recommendation carousel.

---

## 🚀 Key Features

*   **JWT-Based Auth:** Signup, login, and token-based route guards for customer pages and admin operations.
*   **Catalog Search & Filters:** Real-time search, category selectors, price range limits, and pagination.
*   **AI Recommendations:** Content-based similarity scoring (category overlap, tag matches, price proximity) matching related products.
*   **Stripe checkout Integration:** Elements Card forms with secure backend payment intents and a dev-sandbox mock backup.
*   **Admin Dashboard Console:** Graphic stats tallies (revenue, active products, orders count), inventory item CRUD management modal, and order dispatch tracking.
*   **Fail-safe DB Mode:** Server falls back automatically to an In-Memory Database Mode if local MongoDB is offline, allowing offline test runs.

---

## 🛠️ Tech Stack

*   **Frontend:** React (Vite), React Router v6, Tailwind CSS v4, Axios, Lucide Icons, Stripe elements.
*   **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Multer, Helmet, CORS.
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
3.  **Configure environment values:**
    *   Duplicate `server/.env.example` as `server/.env`
    *   Duplicate `client/.env.example` as `client/.env`
4.  **Seed Database (Optional, requires local MongoDB):**
    ```bash
    npm run seed --prefix server
    ```
5.  **Start concurrent servers:**
    ```bash
    npm run dev
    ```
    *   Frontend local dashboard: [http://localhost:5173/](http://localhost:5173/)
    *   Backend Express server: [http://localhost:5000/](http://localhost:5000/)
6.  **Run tests:**
    ```bash
    npm test
    ```

---

## 🔐 Demo Credentials

- **Admin Account:** `admin@example.com` / `admin123`
- **Customer Account:** `user@example.com` / `password123`

---

## 🔮 Future Improvements

- **Embeddings-based recommendations:** Upgrade the content recommendation engine to use OpenAI embeddings or similar vector-based similarity scoring (stored per product in MongoDB vector search + cosine similarity).
- **Image upload to cloud storage:** Integrate Multer with AWS S3 or Cloudinary storage for product images instead of local filesystem uploads.
- **Order email notifications:** Integrate SendGrid, Nodemailer, or AWS SES to send HTML order receipts and status change notifications to clients.
- **Wishlist feature:** Allow users to save products for later to their personal profile.

---

## 📸 Screenshots

![Home Page](./docs/screenshot-home.png)

