# Majestic Multi-Vendor Pharmacy Platform 💊🏛️

A high-performance, full-stack pharmaceutical marketplace built with Node.js, Express, React, and MongoDB. This platform supports multiple sellers (pharmacies), a centralized administration, and a premium shopping experience for patients.

## 🚀 Quick Start (Commands)

### 1. Prerequisites
- **Node.js**: v18+ recommended
- **MongoDB**: Local or Atlas URI

### 2. Backend Setup
```bash
cd backend
npm install
# Create .env file (see Configuration section below)
node seedGeneral.js # Initialize DB with majestic demo data
npm start
```

### 3. Frontend Setup
```bash
cd frontendreact
npm install
npm start
```

---

## 🔐 Default Access (Post-Seeding)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@pharmacy.rw` | `Admin123!` |
| **Seller** | `central@pharmacy.rw` | `Pharmacist123!` |
| **Customer** | `patient@example.com` | `Patient123!` |

> [!IMPORTANT]
> All logins (except Google OAuth) trigger a **2FA OTP Verification** sent to the registered email.

---

## 🛠️ Configuration (.env)

Create a `.env` file in the `backend/` directory:

```env
PORT=4001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
GOOGLE_CLIENT_ID=your_google_oauth_client_id
MOMO_USER_ID=your_momo_user_id
MOMO_API_KEY=your_momo_api_key
MOMO_SUB_KEY=your_momo_subscription_key
STRIPE_SECRET_KEY=your_stripe_test_secret_key
```

---

## 🌟 Primary Features

### 🛡️ Secure Authentication
- **MFA Flow**: Every login requires a 6-digit OTP sent via styled HTML email.
- **Google OAuth**: One-click registration and login.
- **Role-Based Access**: Specialized views for Customers, Sellers, and Admins.

### 🏛️ Multi-Vendor Logistics
- **Seller Dashboard**: Manage inventory, track seller-specific orders, and update revenue.
- **Admin Command Center**: Global oversight of users, pharmacies, orders, and products.
- **Unified Cart**: Pay for products from multiple pharmacies in a single transaction.

### 💳 Advanced Payments
- **MTN MoMo (Sandbox)**: Integrated via UUID reference IDs and sandbox environment.
- **Stripe (Inline Cards)**: Secure, direct-entry card payments without redirects.

### 📈 Social & Discovery
- **Verified Reviews**: Purchase-verification logic (only buyers can review).
- **Intelligent Related Products**: Category and Seller-aware discovery algorithm.
- **Live Stats**: Database-driven platform metrics on the Home page.

---

## 🏗️ Architecture (Requirements Met)

- **/backend**:
  - `controllers/`: Core business logic (Auth, Payments, Orders).
  - `models/`: Mongoose schemas (User, Product, Order, Review).
  - `routes/`: Express API endpoints.
  - `middleware/`: JWT verification and role-based guards.
- **/frontendreact**:
  - `src/pages/`: Majestic Glassmorphism UI (Dashboard, Auth, Shop).
  - `src/context/`: Centralized state for Auth and Cart.

---

## 📄 License
Project developed for specialized Full-Stack Pharmaceutical E-Commerce Assignment.
