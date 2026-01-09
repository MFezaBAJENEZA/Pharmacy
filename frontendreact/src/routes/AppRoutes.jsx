import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from '../pages/Home';
import Signup from '../pages/Signup';
import Login from '../pages/Login';
import ProductDetails from '../pages/ProductDetails';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import OrderHistory from '../pages/OrderHistory';
import ForgotPassword from '../pages/ForgotPassword';
import OTPVerification from '../pages/OTPVerification';
import AdminLayout from '../pages/admin/AdminLayout';
import AdminOverview from '../pages/admin/AdminOverview';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminSellers from '../pages/admin/AdminSellers';
import AdminOrders from '../pages/admin/AdminOrders';
import AdminProducts from '../pages/admin/AdminProducts';
import SellerDashboard from '../pages/SellerDashboard'; // Removing this line actually
import Products from '../pages/Products';

import SellerLayout from '../pages/seller/SellerLayout';
import SellerOverview from '../pages/seller/SellerOverview';
import SellerInventory from '../pages/seller/SellerInventory';
import SellerOrders from '../pages/seller/SellerOrders';
import SellerSettings from '../pages/seller/SellerSettings';
import Profile from '../pages/Profile';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-otp" element={<OTPVerification />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/products" element={<Products />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/customer/orders" element={<OrderHistory />} />
      <Route path="/admin-dashboard" element={<AdminLayout />}>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="sellers" element={<AdminSellers />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="products" element={<AdminProducts />} />
      </Route>

      <Route path="/seller/profile" element={<Navigate to="/seller-dashboard/profile" replace />} />
      <Route path="/seller-dashboard" element={<SellerLayout />}>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<SellerOverview />} />
        <Route path="inventory" element={<SellerInventory />} />
        <Route path="orders" element={<SellerOrders />} />
        <Route path="profile" element={<SellerSettings />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
