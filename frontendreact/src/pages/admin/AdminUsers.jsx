import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';

const AdminUsers = () => {
    const { user: currentUser } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        try {
            const res = await axios.get('http://localhost:4001/api/users', { headers });
            setUsers(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const toggleUserStatus = async (userId, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:4001/api/users/${userId}`, { isActive: !status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(users.map(u => u._id === userId ? { ...u, isActive: !status } : u));
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className="loader"></div>;

    return (
        <div className="data-section animate-fade">
            <h3>Registered Users Management</h3>
            <div className="table-wrapper">
                <table className="admin-table full-width">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u._id}>
                                <td>{u.name}</td>
                                <td>{u.email}</td>
                                <td><span className="role-tag">{u.role}</span></td>
                                <td>{u.isActive ? 'Active' : 'Banned'}</td>
                                <td>
                                    <button
                                        className={`action-btn ${u.isActive ? 'danger' : 'success'}`}
                                        onClick={() => toggleUserStatus(u._id, u.isActive)}
                                        disabled={u._id === currentUser?.id}
                                        style={u._id === currentUser?.id ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                                    >
                                        {u.isActive ? 'Block' : 'Unblock'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
