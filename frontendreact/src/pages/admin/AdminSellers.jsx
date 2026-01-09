import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminSellers = () => {
    const [sellers, setSellers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        try {
            const res = await axios.get('http://localhost:4001/api/sellers', { headers });
            setSellers(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const updateSellerStatus = async (sellerId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:4001/api/sellers/status/${sellerId}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSellers(sellers.map(s => s._id === sellerId ? { ...s, status: newStatus } : s));
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className="loader"></div>;

    return (
        <div className="data-section animate-fade">
            <h3>Pharmacy Approval Pipeline</h3>
            <div className="table-wrapper">
                <table className="admin-table full-width">
                    <thead>
                        <tr>
                            <th>Store Name</th>
                            <th>Owner</th>
                            <th>Status</th>
                            <th>Control</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sellers.map(s => (
                            <tr key={s._id}>
                                <td>{s.storeName}</td>
                                <td>{s.userId?.name || 'Unknown'}</td>
                                <td><span className={`badge ${s.status}`}>{s.status}</span></td>
                                <td>
                                    <select
                                        className="admin-select"
                                        value={s.status}
                                        onChange={(e) => updateSellerStatus(s._id, e.target.value)}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="active">Active</option>
                                        <option value="blocked">Blocked</option>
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

export default AdminSellers;
