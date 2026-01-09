import React, { useEffect, useState, useContext } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import axios from 'axios'; // You might need valid path to axiox or use configured api
import { AuthContext } from '../../context/AuthContext';
import "../Dashboard.css"; // Reuse existing styles

const SellerLayout = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const location = useLocation();

    useEffect(() => {
        if (!user) return;
        const token = localStorage.getItem('token');

        axios.get('http://localhost:4001/api/sellers/me', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setProfile(res.data))
            .catch(err => console.error(err));
    }, [user]);

    const isActive = (path) => location.pathname.includes(path) ? 'active' : '';

    return (
        <div className="admin-layout animate-fade">
            {/* SIDEBAR NAVIGATION (ARCHITECT STYLE) */}
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <h2><span>🩹</span> PHARMACY HUB</h2>
                </div>
                <nav className="sidebar-nav">
                    <div className="sidebar-group-label">General</div>
                    <Link to="/seller-dashboard/overview" className={location.pathname.endsWith('overview') || location.pathname === '/seller-dashboard' ? 'active' : ''}>
                        <button className="nav-btn-hack"> {/* Keeping button style but wrapped in Link */}
                            <span>📊</span> Analytics
                        </button>
                    </Link>

                    <div className="sidebar-group-label">Inventory & Logistics</div>
                    <Link to="/seller-dashboard/inventory" className={isActive('inventory')}>
                        <button className="nav-btn-hack">
                            <span>📦</span> Stock Manager
                        </button>
                    </Link>
                    <Link to="/seller-dashboard/orders" className={isActive('orders')}>
                        <button className="nav-btn-hack">
                            <span>📋</span> Incoming Orders
                        </button>
                    </Link>

                    <div className="sidebar-group-label">Store Settings</div>
                    <Link to="/seller-dashboard/profile" className={isActive('profile')}>
                        <button className="nav-btn-hack">
                            <span>⚙️</span> Pharmacy Profile
                        </button>
                    </Link>
                    <button className="nav-btn-hack"><span>🔔</span> Notifications</button>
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
                        <span>Welcome, <strong>{profile?.storeName || user?.name || 'Pharmacist'}</strong></span>
                        <div className="avatar-mini">{profile?.storeName?.charAt(0) || 'P'}</div>
                    </div>
                </header>

                {/* RENDER THE CHILD PAGE HERE */}
                <Outlet />

            </main>
        </div>
    );
};

export default SellerLayout;
