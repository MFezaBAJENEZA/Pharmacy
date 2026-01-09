import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminOverview = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [sellers, setSellers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalRevenue, setTotalRevenue] = useState(0);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const fetchData = async () => {
            try {
                const [usersRes, sellersRes, ordersRes, productsRes] = await Promise.all([
                    axios.get('http://localhost:4001/api/users', { headers }),
                    axios.get('http://localhost:4001/api/sellers', { headers }),
                    axios.get('http://localhost:4001/api/orders', { headers }),
                    axios.get('http://localhost:4001/api/products')
                ]);

                setUsers(usersRes.data);
                setSellers(sellersRes.data);
                setOrders(ordersRes.data);
                setProducts(productsRes.data);

                const revenue = ordersRes.data
                    .filter(o => o.status === 'DELIVERED')
                    .reduce((acc, curr) => acc + (curr.total || 0), 0);
                setTotalRevenue(revenue);

                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="loader"></div>;

    return (
        <div className="overview-container animate-fade">
            <div className="stats-row">
                <div className="stat-card">
                    <div className="icon-box revenue-icon">💰</div>
                    <div className="stat-info">
                        <div className="stat-value">{totalRevenue.toLocaleString()} RWF</div>
                        <div className="stat-label">Total Revenue</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="icon-box orders-icon">📦</div>
                    <div className="stat-info">
                        <div className="stat-value">{orders.length}</div>
                        <div className="stat-label">Total Orders</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="icon-box users-icon">👥</div>
                    <div className="stat-info">
                        <div className="stat-value">{users.length}</div>
                        <div className="stat-label">System Users</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="icon-box sellers-icon">🏪</div>
                    <div className="stat-info">
                        <div className="stat-value">{sellers.length}</div>
                        <div className="stat-label">Active Pharmacies</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="icon-box products-icon">💊</div>
                    <div className="stat-info">
                        <div className="stat-value">{products.length}</div>
                        <div className="stat-label">Live Products</div>
                    </div>
                </div>
            </div>

            <div className="recent-activity-grid">
                <div className="activity-card">
                    <h3><span>Recent Orders Highlights</span> <span className="view-link" onClick={() => navigate('/admin-dashboard/orders')}>View All</span></h3>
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
                                {orders.length > 0 ? (
                                    orders.slice(0, 5).map(o => (
                                        <tr key={o._id}>
                                            <td>#{o._id.slice(-6)}</td>
                                            <td>{o.total.toLocaleString()}</td>
                                            <td><span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="no-data-msg">
                                            <span>📦</span> No orders found yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="activity-card">
                    <h3><span>New Pharmacy Partners</span> <span className="view-link" onClick={() => navigate('/admin-dashboard/sellers')}>View All</span></h3>
                    <div className="list-view">
                        {sellers.length > 0 ? (
                            sellers.slice(0, 5).map(s => (
                                <div key={s._id} className="list-item">
                                    <span className="seller-name">{s.storeName}</span>
                                    <span className={`status-dot ${s.status}`}></span>
                                </div>
                            ))
                        ) : (
                            <div className="no-data-msg">
                                <span>🏪</span> No pharmacy partners registered.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
