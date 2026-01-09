import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';

const SellerOrders = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const res = await axios.get('http://localhost:4001/api/sellers/orders', { headers });
            setOrders(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user) return;
        fetchOrders();
    }, [user]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            await axios.put(`http://localhost:4001/api/orders/status/${orderId}`, { status: newStatus.toUpperCase() }, { headers });
            alert("✅ Status updated!");
            fetchOrders();
        } catch (err) {
            console.error(err);
            alert("Failed to update status.");
        }
    };

    if (loading) return <div className="loader"></div>;

    return (
        <div className="data-section">
            <h3>Order Management</h3>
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
                                    <select
                                        className="admin-select"
                                        value={o.status.toLowerCase()}
                                        onChange={(e) => handleStatusChange(o._id, e.target.value)}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="shipped">Shipped</option>
                                        <option value="delivered">Delivered</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                        {orders.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                    No orders found for your pharmacy yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SellerOrders;
