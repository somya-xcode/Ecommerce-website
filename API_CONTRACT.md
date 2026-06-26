# API Contract Documentation

This document describes the request/response payloads, endpoints, and authentication scopes for the MERN E-Commerce Platform.

---

## Base URL
- Local Development: `http://localhost:5000`

---

## Authentication Headers
All protected routes require an `Authorization` header carrying a JWT Bearer token:
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Authentication Endpoints

### Signup
*   **Method:** `POST`
*   **Path:** `/api/auth/signup`
*   **Body:**
    ```json
    {
      "name": "John Doe",
      "email": "john@example.com",
      "password": "securepassword123"
    }
    ```
*   **Response (201 Created):**
    ```json
    {
      "token": "eyJhbGciOi...",
      "user": {
        "id": "60d5ec49f83c2c2d28...",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user"
      }
    }
    ```

### Login
*   **Method:** `POST`
*   **Path:** `/api/auth/login`
*   **Body:**
    ```json
    {
      "email": "john@example.com",
      "password": "securepassword123"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "token": "eyJhbGciOi...",
      "user": {
        "id": "60d5ec49f83c2c2d28...",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user"
      }
    }
    ```

### Get Authenticated User
*   **Method:** `GET`
*   **Path:** `/api/auth/me`
*   **Headers:** `Authorization: Bearer <token>`
*   **Response (200 OK):**
    ```json
    {
      "id": "60d5ec49f83c2c2d28...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
    ```

---

## 2. Product Catalog Endpoints

### List Products
*   **Method:** `GET`
*   **Path:** `/api/products`
*   **Query Parameters:**
    *   `search` (string) - search in name/description
    *   `category` (string) - category filter
    *   `minPrice` (number) - min price filter
    *   `maxPrice` (number) - max price filter
    *   `sort` (string) - priceAsc, priceDesc, newest, popularity
    *   `page` (number) - page index (default 1)
    *   `limit` (number) - items per page (default 8)
*   **Response (200 OK):**
    ```json
    {
      "products": [
        {
          "_id": "60d5ec49f83c2c2d28a3f8b1",
          "name": "Wireless Headphones",
          "description": "Premium noise cancelling wireless headphones",
          "price": 199.99,
          "category": "Electronics",
          "images": ["/uploads/headphones.jpg"],
          "stock": 15,
          "rating": 4.5,
          "numReviews": 8,
          "tags": ["audio", "wireless"]
        }
      ],
      "page": 1,
      "pages": 5,
      "total": 40
    }
    ```

### Get Single Product
*   **Method:** `GET`
*   **Path:** `/api/products/:id`
*   **Response (200 OK):**
    ```json
    {
      "_id": "60d5ec49f83c2c2d28a3f8b1",
      "name": "Wireless Headphones",
      "description": "Premium noise cancelling wireless headphones",
      "price": 199.99,
      "category": "Electronics",
      "images": ["/uploads/headphones.jpg"],
      "stock": 15,
      "rating": 4.5,
      "numReviews": 8,
      "tags": ["audio", "wireless"]
    }
    ```

### Add Product (Admin Only)
*   **Method:** `POST`
*   **Path:** `/api/products`
*   **Headers:** `Authorization: Bearer <token>`
*   **Body (Multipart Form Data / JSON):**
    ```json
    {
      "name": "New Smartwatch",
      "description": "Touchscreen smartwatch with heart rate monitor",
      "price": 249.99,
      "category": "Electronics",
      "stock": 20,
      "tags": ["wearables", "smartwatch"]
    }
    ```
*   **Response (201 Created):**
    ```json
    {
      "_id": "60d5ec49f83c2c2d28a3f8b9",
      "name": "New Smartwatch",
      "description": "Touchscreen smartwatch with heart rate monitor",
      "price": 249.99,
      "category": "Electronics",
      "images": ["/uploads/placeholder.jpg"],
      "stock": 20,
      "rating": 0,
      "numReviews": 0,
      "tags": ["wearables", "smartwatch"]
    }
    ```

### Update Product (Admin Only)
*   **Method:** `PUT`
*   **Path:** `/api/products/:id`
*   **Headers:** `Authorization: Bearer <token>`
*   **Body:**
    ```json
    {
      "price": 229.99,
      "stock": 18
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "_id": "60d5ec49f83c2c2d28a3f8b9",
      "name": "New Smartwatch",
      "price": 229.99,
      "stock": 18,
      "category": "Electronics"
    }
    ```

### Delete Product (Admin Only)
*   **Method:** `DELETE`
*   **Path:** `/api/products/:id`
*   **Headers:** `Authorization: Bearer <token>`
*   **Response (200 OK):**
    ```json
    {
      "message": "Product successfully deleted"
    }
    ```

---

## 3. Order & Stripe Payment Endpoints

### Create Stripe Payment Intent
*   **Method:** `POST`
*   **Path:** `/api/orders/create-payment-intent`
*   **Headers:** `Authorization: Bearer <token>`
*   **Body:**
    ```json
    {
      "items": [
        {
          "product": "60d5ec49f83c2c2d28a3f8b1",
          "quantity": 2
        }
      ]
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "clientSecret": "pi_3M72B..._secret_...",
      "amount": 39998
    }
    ```

### Place Order
*   **Method:** `POST`
*   **Path:** `/api/orders`
*   **Headers:** `Authorization: Bearer <token>`
*   **Body:**
    ```json
    {
      "items": [
        {
          "product": "60d5ec49f83c2c2d28a3f8b1",
          "quantity": 2,
          "price": 199.99
        }
      ],
      "shippingAddress": {
        "street": "123 Main St",
        "city": "Metropolis",
        "state": "NY",
        "postalCode": "10001",
        "country": "US"
      },
      "totalAmount": 399.98,
      "stripePaymentIntentId": "pi_3M72B..."
    }
    ```
*   **Response (201 Created):**
    ```json
    {
      "_id": "60d5ec49f83c2c2d28a3f9c2",
      "user": "60d5ec49f83c2c2d28...",
      "items": [...],
      "shippingAddress": {...},
      "totalAmount": 399.98,
      "paymentStatus": "paid",
      "orderStatus": "processing",
      "createdAt": "2026-06-26T04:00:00Z"
    }
    ```

### Get Logged-In User Orders
*   **Method:** `GET`
*   **Path:** `/api/orders/myorders`
*   **Headers:** `Authorization: Bearer <token>`
*   **Response (200 OK):**
    ```json
    [
      {
        "_id": "60d5ec49f83c2c2d28a3f9c2",
        "totalAmount": 399.98,
        "paymentStatus": "paid",
        "orderStatus": "processing",
        "createdAt": "2026-06-26T04:00:00Z"
      }
    ]
    ```

### Get Order by ID
*   **Method:** `GET`
*   **Path:** `/api/orders/:id`
*   **Headers:** `Authorization: Bearer <token>`
*   **Response (200 OK):**
    ```json
    {
      "_id": "60d5ec49f83c2c2d28a3f9c2",
      "user": {
        "_id": "60d5ec49f83c2c2d28...",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "items": [
        {
          "product": {
            "_id": "60d5ec49f83c2c2d28a3f8b1",
            "name": "Wireless Headphones",
            "images": ["/uploads/headphones.jpg"]
          },
          "quantity": 2,
          "price": 199.99
        }
      ],
      "shippingAddress": {...},
      "totalAmount": 399.98,
      "paymentStatus": "paid",
      "orderStatus": "processing"
    }
    ```

---

## 4. Admin Management Endpoints

### Get Admin Stats
*   **Method:** `GET`
*   **Path:** `/api/admin/stats`
*   **Headers:** `Authorization: Bearer <token>` (Admin Only)
*   **Response (200 OK):**
    ```json
    {
      "totalProducts": 40,
      "totalOrders": 12,
      "totalRevenue": 2489.90,
      "recentOrders": [
        {
          "_id": "60d5ec49f83c2c2d28a3f9c2",
          "user": { "name": "John Doe" },
          "totalAmount": 399.98,
          "paymentStatus": "paid",
          "orderStatus": "processing",
          "createdAt": "2026-06-26T04:00:00Z"
        }
      ]
    }
    ```

### Get All Orders
*   **Method:** `GET`
*   **Path:** `/api/admin/orders`
*   **Headers:** `Authorization: Bearer <token>` (Admin Only)
*   **Response (200 OK):**
    ```json
    [
      {
        "_id": "60d5ec49f83c2c2d28a3f9c2",
        "user": {
          "name": "John Doe",
          "email": "john@example.com"
        },
        "totalAmount": 399.98,
        "paymentStatus": "paid",
        "orderStatus": "processing",
        "createdAt": "2026-06-26T04:00:00Z"
      }
    ]
    ```

### Update Order Status
*   **Method:** `PUT`
*   **Path:** `/api/admin/orders/:id/status`
*   **Headers:** `Authorization: Bearer <token>` (Admin Only)
*   **Body:**
    ```json
    {
      "status": "shipped"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "_id": "60d5ec49f83c2c2d28a3f9c2",
      "orderStatus": "shipped"
    }
    ```

---

## 5. Recommendation Endpoints

### AI-Powered Product Recommendations
*   **Method:** `GET`
*   **Path:** `/api/recommendations/:productId`
*   **Response (200 OK):** Returns a list of 4-6 related items using Content-Based category/tag similarity metrics.
    ```json
    [
      {
        "_id": "60d5ec49f83c2c2d28a3f8b2",
        "name": "Bluetooth Earbuds",
        "price": 79.99,
        "category": "Electronics",
        "images": ["/uploads/earbuds.jpg"],
        "rating": 4.2
      }
    ]
    ```
