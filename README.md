## Local Store E-commerce Platform

An e-commerce website for a local store that lets customers **browse products** (with images, descriptions, prices), **add to cart**, and **checkout**. It also includes optional enhancements: **sort & filters**, **order tracking**, **user reviews**, and **customer support**.

### Features

- **Product listings**: image, description, category, price, stock status
- **Sort & filters**: search, category, price range, in-stock only, sort by name/price
- **Shopping cart**: stored in browser `localStorage`, quantity update, remove, clear
- **Checkout**: creates an order via backend API
- **Order tracking**: track by order number
- **User reviews**: submit rating + comment per product
- **Customer support**: submit a support message (stored in DB)

---

### Tech Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose)
- **Frontend**: HTML, CSS, JavaScript (served as static files by backend)

---

### Setup & Run

#### 1) Start MongoDB

Use MongoDB Atlas or local MongoDB.

#### 2) Configure backend environment

Copy `backend/env.example` to `backend/.env` and update it:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/local_store
PORT=5000
```

#### 3) Install backend dependencies

```bash
cd backend
npm install
```

#### 4) Seed sample products (recommended)

```bash
npm run seed
```

#### 5) Run the app

```bash
npm run dev
```

Then open:

- App: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

---

### API (Quick Reference)

- **Products**
  - `GET /api/products?search=&category=&minPrice=&maxPrice=&inStock=&sort=`
  - `GET /api/products/:id`
  - `POST /api/products` (demo/admin-lite)
  - `POST /api/products/:id/reviews`

- **Orders**
  - `POST /api/orders`
  - `GET /api/orders/:orderNumber` (tracking)
  - `PATCH /api/orders/:orderNumber/status` (demo/admin-lite)

- **Support**
  - `POST /api/support`


