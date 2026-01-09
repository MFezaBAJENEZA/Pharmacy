import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        try {
            const res = await axios.get('http://localhost:4001/api/orders', { headers });
            setOrders(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const updateOrderStatusAdmin = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:4001/api/orders/status/${orderId}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(orders.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
            alert("Order status updated");
        } catch (err) { alert("Failed to update order status"); }
    };

    if (loading) return <div className="loader"></div>;

    return (
        <div className="data-section animate-fade">
            <h3>Global Order Transaction Log</h3>
            <div className="table-wrapper">
                <table className="admin-table full-width">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(o => (
                            <tr key={o._id}>
                                <td>#{o._id.slice(-6)}</td>
                                <td>{o.userId?.name || 'Guest'}</td>
                                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                                <td>{o.items.length}</td>
                                <td>{o.total.toLocaleString()} RWF</td>
                                <td>
                                    <select
                                        className="admin-select"
                                        value={o.status}
                                        onChange={(e) => updateOrderStatusAdmin(o._id, e.target.value)}
                                    >
                                        <option value="PENDING">PENDING</option>
                                        <option value="PAID">PAID</option>
                                        <option value="SHIPPED">SHIPPED</option>
                                        <option value="DELIVERED">DELIVERED</option>
                                        <option value="CANCELLED">CANCELLED</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminOrders;
