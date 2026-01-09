import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import "./Checkout.css";

const stripePromise = loadStripe("pk_test_51SndD8ELckQEtuUXTjsBvIClRWaMC9eBGYiyUaiymVZvEa1WMMvFDGQrC19xX9fT2yZRTkHKDygctW8zkbeQrhHm00piUHrAFu");

const CheckoutContent = () => {
  const stripe = useStripe();
  const elements = useElements();
  const { cartItems, total, subtotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [shipping, setShipping] = useState({ fullName: '', phone: '', city: '', addressLine: '' });
  const [paymentMethod, setPaymentMethod] = useState('MoMo');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') {
      alert("Access Denied: Only customers can make purchases. Please use a customer account to buy products.");
      navigate('/');
    }
  }, [user, navigate]);

  const handleChange = (e) => setShipping({ ...shipping, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("Please login to place an order");
    if (paymentMethod === 'Card' && (!stripe || !elements)) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      // 1. Create Order
      const orderRes = await axios.post('http://localhost:4001/api/orders', {
        shipping,
        paymentMethod,
        items: cartItems
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const orderId = orderRes.data._id;

      // 2. Process Payment
      if (paymentMethod === 'Card') {
        const payRes = await axios.post('http://localhost:4001/api/payments/process', {
          orderId,
          paymentMethod
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const result = await stripe.confirmCardPayment(payRes.data.clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { name: shipping.fullName },
          }
        });

        if (result.error) {
          alert(result.error.message);
          setLoading(false);
          return;
        }

        if (result.paymentIntent.status === 'succeeded') {
          alert("💳 Card Payment Successful! Your order has been placed.");
          clearCart();
          navigate('/customer/orders');
        }
      } else {
        // MoMo flow
        await axios.post('http://localhost:4001/api/payments/process', {
          orderId,
          paymentMethod,
          phone: shipping.phone
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });

        alert(`✅ Order Successful! Since we are in Sandbox mode, your MoMo payment has been automatically confirmed.`);
        clearCart();
        navigate('/customer/orders');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Checkout failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page animate-fade">
      <div className="section-header">
        <h1>Secure Checkout</h1>
        <p>Complete your purchase securely from licensed pharmacies</p>
      </div>

      <div className="checkout-container">
        <div className="checkout-main">
          <form onSubmit={handleSubmit} className="shipping-form glass-card">
            <h3>1. Shipping Information</h3>
            <div className="form-grid">
              <div className="input-group full">
                <label>Receiver's Full Name</label>
                <input type="text" name="fullName" placeholder="e.g. Jean Doe" onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>Contact Phone</label>
                <input type="text" name="phone" placeholder="e.g. 078XXXXXXX" value={shipping.phone} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>City / Province</label>
                <input type="text" name="city" placeholder="e.g. Kigali" onChange={handleChange} required />
              </div>
              <div className="input-group full">
                <label>Exact Address Line</label>
                <input type="text" name="addressLine" placeholder="e.g. KK 202 St, House 45" onChange={handleChange} required />
              </div>
            </div>

            <h3 style={{ marginTop: '40px' }}>2. Payment Method</h3>
            <div className="payment-grid">
              <div className={`payment-option ${paymentMethod === 'MoMo' ? 'active' : ''}`} onClick={() => setPaymentMethod('MoMo')}>
                <div className="payment-header-row">
                  <div className="p-icon">📞</div>
                  <div className="p-info">
                    <strong>MTN MoMo</strong>
                    <p>Pay instantly with Mobile Money</p>
                  </div>
                  <div className="p-radio"></div>
                </div>

                {paymentMethod === 'MoMo' && (
                  <div className="payment-details-expand animate-slide-down">
                    <label>Payment Phone Number</label>
                    <input
                      type="text"
                      name="payPhone"
                      placeholder="078 / 079 XXX XXX"
                      value={shipping.phone}
                      onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                      required
                      className="checkout-mini-input"
                    />
                    <small>You will receive a prompt on this phone.</small>
                  </div>
                )}
              </div>

              <div className={`payment-option ${paymentMethod === 'Card' ? 'active' : ''}`} onClick={() => setPaymentMethod('Card')}>
                <div className="payment-header-row">
                  <div className="p-icon">💳</div>
                  <div className="p-info">
                    <strong>Card Payment</strong>
                    <p>Visa, Mastercard, etc.</p>
                  </div>
                  <div className="p-radio"></div>
                </div>

                {paymentMethod === 'Card' && (
                  <div className="payment-details-expand animate-slide-down">
                    <label>Credit or Debit Card</label>
                    <div className="card-input-box">
                      <CardElement options={{
                        style: {
                          base: {
                            fontSize: '16px',
                            color: '#1a2a3a',
                            '::placeholder': { color: '#a0aec0' },
                            fontFamily: 'Inter, sans-serif',
                          },
                        }
                      }} />
                    </div>
                    <small>🔒 PCI-DSS Compliant Encryption</small>
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="btn-premium place-order-btn" disabled={loading || cartItems.length === 0}>
              {loading ? "Processing Payment..." : `Confirm Order & Pay`}
            </button>
          </form>
        </div>

        <div className="checkout-sidebar">
          <div className="order-summary glass-card">
            <h3>Order Overview</h3>
            <div className="mini-cart">
              {cartItems.map(item => (
                <div key={item._id} className="mini-item">
                  <div className="mini-img">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" />
                    ) : (
                      <div className="no-image-placeholder" style={{ fontSize: '14px' }}>💊</div>
                    )}
                  </div>
                  <div className="mini-info">
                    <strong>{item.name}</strong>
                    <p>{item.quantity} x {item.price.toLocaleString()} RWF</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="summary-details">
              <div className="summary-row"><span>Subtotal</span><span>{subtotal.toLocaleString()} RWF</span></div>
              <div className="summary-row"><span>Logistics Fee</span><span>2,000 RWF</span></div>
              <div className="summary-divider"></div>
              <div className="total-row"><span>Grand Total</span><span>{total.toLocaleString()} RWF</span></div>
            </div>

            <div className="secure-badge">
              <span>🔒 256-bit SSL Encryption</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Checkout = () => (
  <Elements stripe={stripePromise}>
    <CheckoutContent />
  </Elements>
);

export default Checkout;
