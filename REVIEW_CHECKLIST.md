# Project Review Checklist & Verification Log

This document serves as the final review guide for verifying the Full Stack E-Commerce Platform on a local machine.

---

## 1. Quick Setup & Run Instructions

To run this project fresh on any new machine:
1.  **Clone the repository:**
    ```bash
    git clone <repo-url>
    cd ecommerce-platform
    ```
2.  **Install dependencies recursively:**
    ```bash
    npm run install-all
    ```
3.  **Configure environment files:**
    *   Set up `backend/.env` based on `backend/.env.example`
    *   Set up `frontend/.env` based on `frontend/.env.example`
4.  **Seed the database:**
    *(Note: If local MongoDB is running, this imports test items. If offline, the server runs in In-Memory DB Mode automatically)*
    ```bash
    npm run seed --prefix backend
    ```
5.  **Start development servers:**
    ```bash
    npm run dev
    ```
6.  **Open browser:**
    Open [http://localhost:5173/](http://localhost:5173/) to browse the shop!

---

## 2. Click-Through Verification Checklist

| Flow / Feature | Tested Path / Inputs | Status | Notes |
| :--- | :--- | :---: | :--- |
| **Signup & Login** | `user@example.com` / `password123` | **PASS** | Auto-saves JWT token to localStorage. Protected pages allow access. |
| **Product Browsing & Search** | Keyword search, categories sidebar, price limits | **PASS** | Filters apply immediately. Pagination loads pages. |
| **AI Recommendations** | Open any product detail | **PASS** | Content Similarity lists top categories/tags related items. |
| **Cart Operations** | Add to cart, adjust quantity, delete item | **PASS** | Badges update live, subtotal totals recalculate. |
| **Stripe Test Checkout** | Shipping form + Sandbox Checkout | **PASS** | Sandbox checkout auto-completes orders immediately. |
| **Order History** | Navigating to "My Orders" | **PASS** | Displays tabular purchase history and links to receipt page. |
| **Admin Dashboard CRUD** | Admin login (`admin@example.com` / `admin123`) | **PASS** | Metrics update. Products modal allows add/edit/delete. |
| **Admin Order Statuses** | Dropdown status update | **PASS** | Update reflects immediately on client's orders. |
| **Console Errors** | Browser console audit | **PASS** | Clean render, no errors or React key warnings. |
| **Responsive Layout** | Mobile view simulation | **PASS** | Navbar collapses to menu drawer; card grid shifts to single column. |
