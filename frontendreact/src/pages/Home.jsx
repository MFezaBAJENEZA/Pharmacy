import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [filters, setFilters] = useState({ search: "", category: "", minPrice: "", maxPrice: "" });
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [stats, setStats] = useState({ patientsServed: "10k+", verifiedSellers: "50+", trustIndex: "4.8/5" });

  useEffect(() => {
    fetch("http://localhost:4001/api/public/stats")
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    fetch("http://localhost:4001/api/products")
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setFiltered(data);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    let result = products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(filters.search.toLowerCase());
      const matchCategory = filters.category ? p.category === filters.category : true;
      const matchMin = filters.minPrice ? p.price >= Number(filters.minPrice) : true;
      const matchMax = filters.maxPrice ? p.price <= Number(filters.maxPrice) : true;
      return matchSearch && matchCategory && matchMin && matchMax;
    });
    setFiltered(result);
  }, [filters, products]);

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="home-majestic">
      {/* HERO SECTION - THE WOW FACTOR */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <div className="badge">
              <span className="dot"></span> Licensed Pharmaceutical Network
            </div>
            <h1>
              Elevating <span>Healthcare</span> <br />
              Beyond Boundaries.
            </h1>
            <p>
              Experience the future of wellness. Access 10,000+ genuine medications from the
              most trusted pharmacies in Rwanda, delivered with scientific precision.
            </p>
            <div className="hero-actions">
              <button className="btn-premium" onClick={() => document.getElementById('explore').scrollIntoView({ behavior: 'smooth' })}>
                Explore Catalog
              </button>
              <button className="btn-outline">
                Our Verification Process
              </button>
            </div>
            <div className="hero-stats">
              <div className="h-stat"><strong>{stats.patientsServed}</strong><span>Patients Served</span></div>
              <div className="h-stat"><strong>{stats.verifiedSellers}</strong><span>Verified Sellers</span></div>
              <div className="h-stat"><strong>{stats.trustIndex}</strong><span>Trust Index</span></div>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-image-wrapper">
              <img src="/assets/pharmacy_hero_premium.png" alt="Premium Healthcare" />
            </div>
          </div>
        </div>
      </section>

      {/* TRUST MARQUEE */}
      <section className="trust-marquee">
        <div className="marquee-content">
          <div className="partner-logo">🔬 Rwanda Health Board</div>
          <div className="partner-logo">🚑 Rapid Response Unit</div>
          <div className="partner-logo">💊 Global Med Alliance</div>
          <div className="partner-logo">🛡️ TechTrust Certified</div>
          <div className="partner-logo">🩺 City General</div>
        </div>
      </section>

      {/* CENTERS OF EXCELLENCE (CATEGORIES) */}
      <section className="categories-section">
        <div className="section-title-box">
          <span className="badge">Departments</span>
          <h2>Centers of Excellence</h2>
          <p>Navigate through our specialized pharmaceutical departments, each managed by certified professionals.</p>
        </div>
        <div className="categories-grid">
          {[
            { name: "Pain & Rehabilitation", icon: "💊", desc: "Advanced relief and recovery solutions." },
            { name: "Immunity & Vitality", icon: "🍋", desc: "Premium boosters and health longevity supplements." },
            { name: "Clinical Skin Care", icon: "🧴", desc: "Dermatologist-approved therapeutic treatments." }
          ].map(cat => (
            <div key={cat.name} className="category-card" onClick={() => setFilters({ ...filters, category: cat.name })}>
              <span className="cat-icon">{cat.icon}</span>
              <h3>{cat.name}</h3>
              <p>{cat.desc}</p>
              <span className="cat-link">Explore Dept ➔</span>
            </div>
          ))}
        </div>
      </section>


      {/* PRODUCT SPOTLIGHT */}
      <section className="featured-section" id="explore">
        <div className="section-title-box" style={{ textAlign: 'left', margin: '0 0 60px' }}>
          <h2>Medical Spotlight</h2>
          <p>Curated list of daily essentials and rare pharmaceutical inventory.</p>
        </div>

        <div className="product-grid">
          {filtered.slice(0, 8).map(p => (
            <div key={p._id} className="product-card">
              <div className="product-image" onClick={() => navigate(`/product/${p._id}`)}>
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} />
                ) : (
                  <div className="no-image-placeholder">💊</div>
                )}
                {p.price > 5000 && <span className="discount-badge" style={{ position: 'absolute', top: '20px', left: '20px', background: 'var(--danger)', color: '#fff', padding: '5px 15px', borderRadius: '4px', fontWeight: 900 }}>OFFER</span>}
              </div>
              <div className="product-info">
                <div onClick={() => navigate(`/product/${p._id}`)} style={{ cursor: 'pointer' }}>
                  <span className="status-badge">Available in Stock</span>
                  <h3>{p.name}</h3>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="price-tag">{p.price.toLocaleString()} RWF</span>
                  {(!user || user.role === 'customer') && (
                    <button
                      className="btn-add-mini"
                      onClick={(e) => { e.stopPropagation(); addToCart(p); }}
                      disabled={p.stock <= 0}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      {p.stock > 0 ? "Add +" : "Empty"}
                    </button>
                  )}
                </div>
                <div className="seller-row" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                  <span style={{ fontSize: '1.2rem' }}>🥼</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Seller: {p.sellerId?.name || "Verified Pharmacy"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="cta-section">
        <div className="cta-card">
          <h2>Ready to Secure Your <span>Health?</span></h2>
          <p>Join the largest healthcare digitisation project in the region today.</p>
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
            <button className="btn-premium" style={{ background: '#fff', color: 'var(--primary)' }} onClick={() => navigate('/signup')}>Create National ID Profile</button>
            <button className="btn-outline" style={{ border: '2px solid rgba(255,255,255,0.3)', color: '#fff' }}>For Pharmacy Owners</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
