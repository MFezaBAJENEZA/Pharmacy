import React from 'react';
import './App.css';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AppRoutes from './routes/AppRoutes';
import Header from './components/Header';
import Footer from './components/Footer';


import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  const clientId = "277705848160-dr8n4rte0kj9ab5mmik00mgqfuq9rjgi.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthProvider>
        <CartProvider>
          <Header />
          <AppRoutes />
          <Footer />
        </CartProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
