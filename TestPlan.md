# 🧪 Comprehensive Frontend Test Plan: Pharmacy Platform

This document provides a complete guide for testing the Pharmacy Platform across all roles and critical functional paths. Use this to verify system integrity and learn the operational flows.

---

## 🔐 1. Authentication & Security (Global)

### Test Case: Multi-Factor Authentication (MFA)
1. **Scenario**: Log in as a registered user.
2. **Expected**: After password entry, the system redirecs to an OTP screen.
3. **Action**: Check registered email for "Login Verification" code. Enter the 6-digit code.
4. **Pass Criteria**: User is successfully redirected to their respective dashboard or home page.

### Test Case: Google OAuth Login
1. **Scenario**: Click "Login with Google" on the Auth page.
2. **Action**: Select a Google account.
3. **Pass Criteria**: System automatically registers/logs in the user and redirects to the Home page without requiring an OTP.

---

## 🛒 2. Customer Journey (Shopping Flow)

### Test Case: Product Discovery & Filtering
1. **Action**: Use the "Filter by Category" and "Search" bar on the Home page.
2. **Pass Criteria**: Results update dynamically. Each card displays Name, Price, Category, and Seller Name.

### Test Case: Purchase-Verified Reviews
1. **Scenario**: Try to review a product *not yet purchased*.
2. **Expected**: System shows error: "You can only review products you have purchased."
3. **Scenario**: Purchase a product, then go to its details page.
4. **Action**: Select a star rating and write a comment. Submit.
5. **Pass Criteria**: Review appears in the list and the average rating badge updates.

### Test Case: Related Products Discovery
1. **Action**: Open any product details page.
2. **Pass Criteria**: Ensure the "Clinically Related" section displays products from the **same category** or **same seller**.

---

## 💳 3. Payment Gateway Testing

### Test Case: MTN MoMo Payment
1. **Action**: Select "Mobile Money" at checkout. Enter a phone number (e.g., `0780000000`).
2. **Pass Criteria**: System simulates a payment request, updates order status to `PAID`, and shows a success message.

### Test Case: Stripe Card Payment
1. **Action**: Select "Credit/Debit Card". Use the following test card details:
   - **Card Number**: `4242 4242 4242 4242`
   - **Expiry**: `12/30`
   - **CVC**: `123`
   - **Zip**: `12345`
2. **Pass Criteria**: The inline Stripe Element validates the card. Clicking "Pay" creates a `PAID` order and clears the cart.

---

## 🏥 4. Seller Dashboard Operations

### Test Case: Inventory Management (CRUD)
1. **Create**: Use the "Add Product" modal. Upload an image and set stock.
2. **Read**: Verify the product appears in the inventory table.
3. **Update**: Change the price or stock units.
4. **Delete**: Remove an obsolete medication.
5. **Pass Criteria**: Changes reflect instantly on the public storefront.

### Test Case: Order Oversight
1. **Action**: Navigate to "Orders" in Seller Layout.
2. **Pass Criteria**: Seller only sees items from *their* pharmacy, even if the customer's total order contained items from other sellers.

---

## 🏛️ 5. Admin Global Control

### Test Case: User & Seller Management
1. **Action**: In the Admin Dashboard, find a user and change their role (e.g., Customer to Seller).
2. **Action**: "Deactivate" a test user.
3. **Expected**: The deactivated user should be blocked from logging in (verify with a login attempt).

### Test Case: Order Status Control
1. **Action**: Change an order's shipping status from `PENDING` to `SHIPPED` or `DELIVERED`.
2. **Pass Criteria**: Log in as the Customer who placed the order and verify the status update is visible in their "Order History".

---

## 📱 6. Responsive UI Verification
1. **Action**: Resize the browser to Mobile width (approx. 375px).
2. **Pass Criteria**: 
   - Navigation menu collapses into a hamburger/mobile-optimized menu.
   - Product grids switch to 1 or 2 columns.
   - Checkout form remains fully legible and tappable.

---
**Marie Feza - All Rights Reserved**
