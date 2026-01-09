import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import "./Dashboard.css";

const SellerDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    const fetchData = async () => {
      try {
        const [pRes, oRes, prRes] = await Promise.all([
          axios.get('http://localhost:4001/api/sellers/me', { headers }),
          axios.get('http://localhost:4001/api/sellers/orders', { headers }),
          axios.get('http://localhost:4001/api/products', { headers })
        ]);
        setProfile(pRes.data);
        setOrders(oRes.data);
        setProducts(prRes.data.filter(p => p.sellerId?._id === user?.id || p.sellerId === user?.id));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) return (
    <div className="loading-state">
      <div className="loader"></div>
      <p>Loading your pharmacy dashboard...</p>
    </div>
  );

  return (
    <div className="admin-layout animate-fade">
      {/* SIDEBAR NAVIGATION (ARCHITECT STYLE) */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2><span>🩹</span> PHARMACY HUB</h2>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-group-label">General</div>
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
            <span>📊</span> Analytics
          </button>

          <div className="sidebar-group-label">Inventory & Logistics</div>
          <button className={activeTab === 'inventory' ? 'active' : ''} onClick={() => setActiveTab('inventory')}>
            <span>📦</span> Stock Manager
          </button>
          <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>
            <span>🛒</span> New Orders
          </button>

          <div className="sidebar-group-label">Store Settings</div>
          <button className={activeTab === 'settings' ? 'active' : ''} onClick={() => setActiveTab('settings')}>
            <span>⚙️</span> Pharmacy Profile
          </button>
          <button><span>🔔</span> Notifications</button>
        </nav>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="admin-content">
        <header className="content-header">
          <div className="header-left">
            <h1>Pharmacy Performance Dashboard</h1>
          </div>
          <div className="header-meta">
            <div className="search-mini">
              <input type="text" placeholder="Search orders..." />
            </div>
            <span>Welcome, <strong>{profile?.storeName || 'Pharmacist'}</strong></span>
            <div className="avatar-mini">P</div>
          </div>
        </header>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="overview-container">
            <div className="stats-row">
              <div className="stat-card">
                <div className="icon-box revenue-icon">💰</div>
                <div className="stat-info">
                  <div className="stat-value">{orders.reduce((acc, o) => acc + o.total, 0).toLocaleString()}</div>
                  <div className="stat-label">Product Revenue</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="icon-box orders-icon">🛒</div>
                <div className="stat-info">
                  <div className="stat-value">{orders.length}</div>
                  <div className="stat-label">Orders Received</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="icon-box sellers-icon">📦</div>
                <div className="stat-info">
                  <div className="stat-value">{products.length}</div>
                  <div className="stat-label">Listed Inventory</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="icon-box users-icon">📉</div>
                <div className="stat-info">
                  <div className="stat-value">+12.5%</div>
                  <div className="stat-label">Growth Rate</div>
                </div>
              </div>
            </div>

            <div className="recent-activity-grid">
              <div className="activity-card">
                <h3><span>Recent Fulfillment Requests</span> <span className="view-link" onClick={() => setActiveTab('orders')}>View Logistics</span></h3>
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map(o => (
                        <tr key={o._id}>
                          <td>#{o._id.slice(-6)}</td>
                          <td>{o.total.toLocaleString()} RWF</td>
                          <td><span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="activity-card">
                <h3><span>Stock Replenishment Alerts</span> <span className="view-link">Manage Inventory</span></h3>
                <div className="list-view">
                  {products.filter(p => p.stock < 20).slice(0, 5).map(p => (
                    <div key={p._id} className="list-item">
                      <span className="seller-name">{p.name}</span>
                      <span className="badge cancelled">{p.stock} left</span>
                    </div>
                  ))}
                  {products.filter(p => p.stock < 20).length === 0 && (
                    <p className="no-results" style={{ fontSize: '13px', color: 'var(--text-muted)' }}>All items well stocked.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* INVENTORY TAB */}
        {activeTab === 'inventory' && (
          <div className="data-section">
            <div className="section-header-row flex-between" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center' }}>
              <h3 style={{ margin: 0, padding: 0, border: 'none' }}>Digital Inventory Catalog</h3>
              <button className="btn-premium">Batch Add Products</button>
            </div>
            <div className="table-wrapper">
              <table className="admin-table full-width">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: '600' }}>{p.name}</td>
                      <td><span className="role-tag">{p.category}</span></td>
                      <td>{p.price.toLocaleString()} RWF</td>
                      <td>
                        <span className={`badge ${p.stock < 10 ? 'cancelled' : p.stock < 50 ? 'pending' : 'active'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td>
                        <div className="flex-row" style={{ gap: '8px', display: 'flex' }}>
                          <button className="action-btn success">Edit</button>
                          <button className="action-btn danger">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="data-section">
            <h3>Sales Order Pipeline</h3>
            <div className="table-wrapper">
              <table className="admin-table full-width">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o._id}>
                      <td>#{o._id.slice(-6)}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td>{o.items.length}</td>
                      <td>{o.total.toLocaleString()} RWF</td>
                      <td><span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                      <td>
                        <select className="admin-select" defaultValue={o.status}>
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="data-section" style={{ maxWidth: '700px' }}>
            <h3>Pharmacy Compliance Configuration</h3>
            <div className="form-group" style={{ marginTop: '20px' }}>
              <label className="stat-label">Store Name</label>
              <input type="text" className="admin-select" style={{ width: '100%', padding: '12px' }} value={profile?.storeName || ''} readOnly />
            </div>
            <div className="form-group" style={{ marginTop: '20px' }}>
              <label className="stat-label">Pharmacy ID</label>
              <input type="text" className="admin-select" style={{ width: '100%', padding: '12px' }} value={profile?._id || ''} readOnly />
            </div>
            <div className="form-group" style={{ marginTop: '20px' }}>
              <label className="stat-label">Verification Status</label>
              <br />
              <span className="badge active">{profile?.status || 'Active'}</span>
            </div>
            <button className="btn-premium" style={{ marginTop: '32px' }}>Save Changes</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default SellerDashboard;
