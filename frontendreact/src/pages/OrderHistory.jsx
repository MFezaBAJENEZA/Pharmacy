import React, { useEffect, useState, useContext } from 'react';
import axios from '../api/orderApi';
import { AuthContext } from '../context/AuthContext';
import "./OrderHistory.css";

const OrderHistory = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    axios.get('/me')
      .then(res => {
        setOrders(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.log("Error fetching orders:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="loading-state">
      <div className="loader"></div>
      <p>Retrieving your order history...</p>
    </div>
  );

  return (
    <div className="order-history-page animate-fade">
      <div className="section-header">
        <h1>My Order History</h1>
        <p>Track purchases for: <strong>{user?.email}</strong></p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>📦</div>
          <h3>No orders found</h3>
          <p>You haven't placed any orders yet. Start shopping to see them here!</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order._id} className="order-group-card glass-card">
              <div className="order-summary-top">
                <div className="order-id-block">
                  <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
                  <p>Placed on {new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                </div>
                <div className="order-status-block">
                  <span className={`badge ${order.status?.toLowerCase() || 'pending'}`}>
                    {order.status || 'PENDING'}
                  </span>
                  <p style={{ fontSize: '12px', marginTop: '4px', color: 'var(--text-muted)' }}>
                    Payment: {selectedOrder?.paymentStatus || order.paymentStatus || 'PAID'}
                  </p>
                </div>
              </div>

              <div className="order-items-preview">
                {order.items.slice(0, 2).map((item, idx) => {
                  const product = item.productId || {};
                  return (
                    <div key={idx} className="preview-item">
                      <div className="preview-img">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt="" />
                        ) : (
                          <div className="no-image-placeholder" style={{ fontSize: '24px' }}>💊</div>
                        )}
                      </div>
                      <div className="preview-info">
                        <h4>{product.name || 'Unknown Product'}</h4>
                        <p>{item.quantity} x {item.price.toLocaleString()} RWF</p>
                      </div>
                    </div>
                  );
                })}
                {order.items.length > 2 && (
                  <p style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '600' }}>
                    + {order.items.length - 2} more items
                  </p>
                )}
              </div>

              <div className="order-footer">
                <div className="order-total-block">
                  <span className="label">Total Amount</span>
                  <span className="value">{order.total.toLocaleString()} RWF</span>
                </div>
                <button className="btn-details" onClick={() => setSelectedOrder(order)}>
                  View Full Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="order-details-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="order-details-modal glass-card" onClick={e => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setSelectedOrder(null)}>✕</button>
            <h2>Order Details</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>#{selectedOrder._id}</p>

            <div className="detail-section" style={{ marginBottom: '32px' }}>
              <h4 style={{ marginBottom: '16px' }}>Shipping Address</h4>
              <div className="glass-card" style={{ padding: '16px', fontSize: '14px', background: 'var(--bg-main)' }}>
                <strong>{selectedOrder.shipping?.fullName}</strong><br />
                {selectedOrder.shipping?.addressLine}<br />
                {selectedOrder.shipping?.city}<br />
                📞 {selectedOrder.shipping?.phone}
              </div>
            </div>

            <div className="detail-section">
              <h4 style={{ marginBottom: '16px' }}>Items Summary</h4>
              {selectedOrder.items.map((item, idx) => {
                const product = item.productId || {};
                return (
                  <div key={idx} className="flex-between" style={{ marginBottom: '12px', fontSize: '14px' }}>
                    <span>{product.name || 'Product'} (x{item.quantity})</span>
                    <span style={{ fontWeight: '600' }}>{(item.price * item.quantity).toLocaleString()} RWF</span>
                  </div>
                );
              })}
              <div className="summary-divider" style={{ margin: '16px 0' }}></div>
              <div className="flex-between" style={{ fontWeight: '800', fontSize: '18px' }}>
                <span>Total Paid</span>
                <span style={{ color: 'var(--primary)' }}>{selectedOrder.total.toLocaleString()} RWF</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
