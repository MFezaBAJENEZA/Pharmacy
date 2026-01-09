import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';

const SellerOverview = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const fetchData = async () => {
            try {
                const [oRes, pRes] = await Promise.all([
                    axios.get('http://localhost:4001/api/sellers/orders', { headers }),
                    axios.get('http://localhost:4001/api/products', { headers })
                ]);
                setOrders(oRes.data);
                setProducts(pRes.data.filter(p => p.sellerId?._id === user?.id || p.sellerId === user?.id));
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    if (loading) return <div className="loader"></div>;

    return (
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
                        <div className="stat-value">{orders.filter(o => o.status === 'PENDING').length}</div>
                        <div className="stat-label">Pending Orders</div>
                    </div>
                </div>
            </div>

            <div className="recent-activity-grid">
                <div className="activity-card">
                    <h3><span>Recent Orders</span> <Link to="/seller-dashboard/orders" className="view-link">View All</Link></h3>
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
                    <h3><span>Low Stock Alerts</span> <Link to="/seller-dashboard/inventory" className="view-link">Manage Stock</Link></h3>
                    <div className="list-view">
                        {products.filter(p => p.stock < 20).slice(0, 5).map(p => (
                            <div key={p._id} className="list-item">
                                <span className="seller-name">{p.name}</span>
                                <span className="badge cancelled">{p.stock} left</span>
                            </div>
                        ))}
                        {products.filter(p => p.stock < 20).length === 0 && (
                            <p className="no-results" style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '20px', textAlign: 'center' }}>All items well stocked.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SellerOverview;
