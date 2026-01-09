import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Column 1: Brand & Contact */}
        <div className="footer-col">
          <div className="footer-logo">⚕️ PHARMACY</div>
          <p className="footer-desc">
            Defining the future of digital healthcare. Licensed excellence, expert clinical consultation, and 100% genuine pharmaceutical inventory for the Rwanda medical landscape.
          </p>
          <div className="contact-info">
            <p>📞 +250 788 123 456</p>
            <p>📧 clinical@pharmacy.rw</p>
            <p>📍 Global Medical Heights II, Kigali</p>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="footer-col">
          <h3>Medical Portal</h3>
          <ul>
            <li><Link to="/">Patient Home</Link></li>
            <li><Link to="/about">Certification Info</Link></li>
            <li><Link to="/contact">Clinical Support</Link></li>
            <li><Link to="/pharmacies">Pharmacy Network</Link></li>
          </ul>
        </div>

        {/* Column 3: Categories */}
        <div className="footer-col">
          <h3>Treatments</h3>
          <ul>
            <li><Link to="/category/medicines">Acute Medicine</Link></li>
            <li><Link to="/category/vitamins">Therapeutic Vitality</Link></li>
            <li><Link to="/category/equipment">Medical Logistics</Link></li>
            <li><Link to="/category/personal-care">Clinical Derma</Link></li>
          </ul>
        </div>

        {/* Column 4: Newsletter */}
        <div className="footer-col">
          <h3>Healthy Insights</h3>
          <p>Join our clinical newsletter for health advancements and exclusive research.</p>
          <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Professional email..." />
            <button type="submit" className="btn-footer">Connect</button>
          </form>
          <div className="social-links">
            <span>🐦</span><span>📘</span><span>📷</span><span>💼</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 Pharmacy Global Ecosystem. National Health Compliance No. 44102.</p>
        <div className="payment-badges">
          <span>💳 VISA</span>
          <span>💳 MASTERCARD</span>
          <span>📱 MOMO SECURE</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
