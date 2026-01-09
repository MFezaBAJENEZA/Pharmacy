import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import "./Cart.css";

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, subtotal, total } = useContext(CartContext);
  const navigate = useNavigate();

  // Group items by pharmacy
  const groupedItems = cartItems.reduce((acc, item) => {
    const seller = item.sellerId?.name || item.sellerName || "Premium Pharmacy";
    if (!acc[seller]) acc[seller] = [];
    acc[seller].push(item);
    return acc;
  }, {});

  return (
    <div className="cart-page animate-fade">
      <div className="section-header">
        <h1>Shopping Cart</h1>
        <p>You have {cartItems.length} items from {Object.keys(groupedItems).length} pharmacies</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart glass-card">
          <div className="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Explore our healthcare products and find what you need.</p>
          <button className="btn-premium" onClick={() => navigate('/')}>Continue Shopping</button>
        </div>
      ) : (
        <div className="cart-container">
          <div className="cart-items-list">
            {Object.entries(groupedItems).map(([sellerName, items]) => (
              <div key={sellerName} className="seller-group">
                <div className="seller-group-header">
                  <span>🏪</span> {sellerName}
                </div>
                {items.map(item => (
                  <div key={item._id} className="cart-item glass-card">
                    <div className="item-image">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} />
                      ) : (
                        <div className="no-image-placeholder" style={{ fontSize: '32px' }}>💊</div>
                      )}
                    </div>
                    <div className="item-details">
                      <div className="item-header">
                        <h3>{item.name}</h3>
                        <button className="remove-btn" onClick={() => removeFromCart(item._id)}>✕</button>
                      </div>
                      <div className="item-pricing">
                        <div className="unit-price">{item.price.toLocaleString()} RWF</div>
                        <div className="qty-controls">
                          <button onClick={() => updateQuantity(item._id, -1)}>−</button>
                          <input type="number" min="1" value={item.quantity} readOnly />
                          <button onClick={() => updateQuantity(item._id, 1)}>+</button>
                        </div>
                        <div className="total-price">{(item.price * item.quantity).toLocaleString()} RWF</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="cart-summary-sidebar">
            <div className="summary-card glass-card">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Items Subtotal</span>
                <span>{subtotal.toLocaleString()} RWF</span>
              </div>
              <div className="summary-row">
                <span>Processing Fee</span>
                <span>{subtotal > 0 ? "2,000" : "0"} RWF</span>
              </div>
              <div className="summary-divider"></div>
              <div className="total-row">
                <span>Total</span>
                <span>{total.toLocaleString()} RWF</span>
              </div>
              <button className="btn-premium checkout-btn" onClick={() => navigate('/checkout')}>
                Proceed to Checkout
              </button>
              <div className="summary-footer">
                🛡️ Items from Multiple Licensed Pharmacies
              </div>
            </div>

            <button className="btn-secondary-light back-btn" onClick={() => navigate('/')}>
              ← Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
