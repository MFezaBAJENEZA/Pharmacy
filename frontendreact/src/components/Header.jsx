import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import axios from "axios";
import "./Header.css";

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);

  /* 🔎 SEARCH PRODUCTS FROM REAL API */
  useEffect(() => {
    if (search.trim() === "") {
      setResults([]);
      return;
    }

    const fetchProducts = async () => {
      try {
        const res = await axios.get(
          `http://localhost:4001/api/products?search=${search}`
        );
        setResults(res.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      }
    };

    fetchProducts();
  }, [search]);

  /* DYNAMIC CATEGORIES */
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await axios.get("http://localhost:4001/api/products");
        const cats = [...new Set(res.data.map(p => p.category))];
        setCategories(cats.slice(0, 6));
      } catch (err) { console.error(err); }
    };
    fetchCats();
  }, []);

  const getCatIcon = (cat) => {
    const icons = {
      'Pain Relief': '💊',
      'Vitamins': '🍋',
      'First Aid': '🩹',
      'Skin Care': '🧴',
      'Cold & Flu': '🤧',
      'Digestive': '🩺'
    };
    return icons[cat] || '📦';
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/?search=${search}`);
      setResults([]);
    }
  };

  return (
    <header className="header">
      <div className="top-bar">
        <div className="top-bar-container">
          <div className="top-info">
            <span>📞 Emergency: +250 788 000 000</span>
            <span>📧 support@pharmacy.rw</span>
          </div>
          <div className="top-links">
            <Link to="/pharmacies">Find a Pharmacy</Link>
            <Link to="/help">Help Center</Link>
          </div>
        </div>
      </div>
      <div className="header-container">
        {/* LOGO */}
        <Link to="/" className="logo">
          <span style={{ color: 'var(--primary)', fontWeight: '800' }}>PHARMACY</span>
        </Link>

        {/* CATEGORIES DROPDOWN */}
        <div className="nav-item-dropdown">
          <span className="nav-link-item">Browse ⌄</span>
          <div className="dropdown-menu">
            <Link to="/products" className="dropdown-link-all">📦 View Full Catalog</Link>
            <div className="divider-mini"></div>
            {categories.length > 0 ? categories.map(cat => (
              <Link key={cat} to={`/?category=${cat}`}>{getCatIcon(cat)} {cat}</Link>
            )) : (
              <p style={{ padding: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>No categories found</p>
            )}
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="search-box">
          <form onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="Search medicines..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          {results.length > 0 && (
            <div className="search-results">
              {results.map((p) => (
                <Link
                  key={p._id}
                  to={`/product/${p._id}`}
                  onClick={() => setSearch("")}
                >
                  {p.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* MOBILE MENU ICON */}
        <div className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </div>

        {/* NAV */}
        <nav className={`nav ${menuOpen ? "open" : ""}`}>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>

          {user?.role === "customer" && <Link to="/customer/orders">My Orders</Link>}
          {user?.role === "seller" && <Link to="/seller-dashboard">Seller</Link>}
          {user?.role === "admin" && <Link to="/admin-dashboard">Admin</Link>}

          {(!user || user.role === "customer") && (
            <Link to="/cart" className="cart-link">
              Cart
              <span className="cart-badge">{cartItems.length}</span>
            </Link>
          )}

          {/* PROFILE DROPDOWN */}
          {!user ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup" className="signup-btn">
                Signup
              </Link>
            </>
          ) : (
            <div className="profile">
              <span className="profile-name">
                <span className="avatar-mini-header">{user.name?.charAt(0) || "A"}</span>
                {user.name || "Account"} ⌄
              </span>
              <div className="profile-menu">
                <div className="profile-menu-header">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                  <span className={`badge ${user.role}`}>{user.role}</span>
                </div>
                <div className="divider-mini"></div>
                <Link to="/profile">👤 My Profile</Link>
                {user.role === 'admin' && <Link to="/admin-dashboard">🏛️ Admin Dashboard</Link>}
                {user.role === 'seller' && <Link to="/seller-dashboard">🏪 Pharmacy Hub</Link>}
                {user.role === 'customer' && <Link to="/customer/orders">🛒 My Orders</Link>}
                <div className="divider-mini"></div>
                <button onClick={handleLogout} className="logout-btn-dropdown">🚪 Logout Account</button>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
