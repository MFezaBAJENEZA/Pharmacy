import React, { useContext } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import "../Dashboard.css";

const AdminLayout = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    const isActive = (path) => location.pathname.includes(path) ? 'active' : '';

    return (
        <div className="admin-layout animate-fade">
            {/* SIDEBAR NAVIGATION (ARCHITECT STYLE) */}
            <aside className="admin-sidebar">
                <div className="sidebar-header">
                    <h2><span>💊</span> ARCHITECT</h2>
                </div>
                <nav className="sidebar-nav">
                    <div className="sidebar-group-label">General</div>
                    <Link to="/admin-dashboard/overview" className={location.pathname.endsWith('overview') || location.pathname === '/admin-dashboard' ? 'active' : ''}>
                        <button className="nav-btn-hack"> {/* Reusing the hack class for consistency with existing styles */}
                            <span>📊</span> Dashboards
                        </button>
                    </Link>

                    <div className="sidebar-group-label">Management</div>
                    <Link to="/admin-dashboard/users" className={isActive('users')}>
                        <button className="nav-btn-hack">
                            <span>👥</span> Users List
                        </button>
                    </Link>
                    <Link to="/admin-dashboard/sellers" className={isActive('sellers')}>
                        <button className="nav-btn-hack">
                            <span>🏪</span> Pharmacies
                        </button>
                    </Link>
                    <Link to="/admin-dashboard/orders" className={isActive('orders')}>
                        <button className="nav-btn-hack">
                            <span>📦</span> Order History
                        </button>
                    </Link>
                    <Link to="/admin-dashboard/products" className={isActive('products')}>
                        <button className="nav-btn-hack">
                            <span>💊</span> Products
                        </button>
                    </Link>

                    <div className="sidebar-group-label">System</div>
                    <button className="nav-btn-hack"><span>⚙️</span> Settings</button>
                    <button className="nav-btn-hack"><span>🛡️</span> Security</button>
                </nav>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="admin-content">
                <header className="content-header">
                    <div className="header-left">
                        <h1>Analytics Dashboard</h1>
                    </div>
                    <div className="header-meta">
                        <div className="search-mini">
                            <input type="text" placeholder="Search..." />
                        </div>
                        <span>Welcome, <strong>{user?.name || 'Admin Manager'}</strong></span>
                        <div className="avatar-mini">{user?.name?.charAt(0) || 'A'}</div>
                    </div>
                </header>

                {/* RENDER THE CHILD PAGE HERE */}
                <Outlet />

            </main>
        </div>
    );
};

export default AdminLayout;
