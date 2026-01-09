import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';

const SellerSettings = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        axios.get('http://localhost:4001/api/sellers/me', { headers })
            .then(res => {
                setProfile(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [user]);

    if (loading) return <div className="loader"></div>;

    return (
        <div className="data-section" style={{ maxWidth: '700px' }}>
            <h3>Pharmacy Profile</h3>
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
    );
};

export default SellerSettings;
