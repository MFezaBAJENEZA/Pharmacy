import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import "./ProductDetails.css";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      // Fetch product details
      const prodRes = await axios.get(`http://localhost:4001/api/products/${id}`);
      setProduct(prodRes.data);

      // Fetch reviews
      const revRes = await axios.get(`http://localhost:4001/api/reviews/${id}`);
      setReviews(revRes.data);

      // Fetch related products (Optimized)
      const allRes = await axios.get(`http://localhost:4001/api/products`);
      const others = allRes.data.filter(p => p._id !== id);

      // Priority: Same Category -> Same Seller
      const categorical = others.filter(p => p.category === prodRes.data.category);
      const fromSeller = others.filter(p => p.sellerId?._id === prodRes.data.sellerId?._id && p.category !== prodRes.data.category);

      setRelated([...categorical, ...fromSeller].slice(0, 4));
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("Please login to write a review.");

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:4001/api/reviews', {
        productId: id,
        ...newReview
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert("✅ Review submitted successfully!");
      setNewReview({ rating: 5, comment: '' });
      fetchData(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit review. Note: You must have purchased this product to review it.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!product) return (
    <div className="loading-state">
      <div className="loader"></div>
      <p>Fetching product details...</p>
    </div>
  );

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="product-page animate-fade">
      <div className="breadcrumb">
        <span onClick={() => navigate('/')}>Home</span> / <span>{product.category}</span> / {product.name}
      </div>

      <div className="product-main-grid">
        <div className="product-gallery glass-card">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <div className="no-image-placeholder" style={{ fontSize: '120px' }}>💊</div>
          )}
        </div>

        <div className="product-summary glass-card">
          <div className="product-header">
            <span className="category-tag">{product.category}</span>
            <h1>{product.name}</h1>
            <div className="rating-summary">
              <span className="stars">{"★".repeat(Math.round(averageRating)) + "☆".repeat(5 - Math.round(averageRating))}</span>
              <span className="rating-text">({reviews.length} reviews)</span>
            </div>
          </div>

          <div className="product-price">
            <span className="price-value">{product.price.toLocaleString()}</span>
            <span className="currency">RWF</span>
          </div>

          <div className="product-meta">
            <div className="meta-item">
              <span className="label">Availability:</span>
              <span className={product.stock > 0 ? "value stock-in" : "value stock-out"}>
                {product.stock > 0 ? `In Stock (${product.stock} units)` : "Out of Stock"}
              </span>
            </div>
            <div className="meta-item">
              <span className="label">Store:</span>
              <span className="value">{product.sellerId?.storeName || "Premium Pharmacy"}</span>
            </div>
          </div>

          <div className="product-description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="actions-section">
            {(!user || user.role === 'customer') && (
              <>
                <button className="btn-premium add-to-cart-btn" onClick={() => addToCart(product)} disabled={product.stock <= 0}>
                  {product.stock > 0 ? "Add to Shopping Cart" : "Out of Stock"}
                </button>
                <button className="btn-secondary-light">Save to Wishlist</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="product-extra-info">
        <div className="tabs-header">
          <button className="tab-btn active">Verified Reviews</button>
          <button className="tab-btn">Clinical Usage</button>
        </div>

        <div className="reviews-container">
          {/* SUBMISSION FORM */}
          {user && user.role === 'customer' && (
            <div className="review-form-box glass-card animate-slide-up">
              <h3>Share Your Feedback</h3>
              <p>Help other patients by sharing your experience with this medication.</p>
              <form onSubmit={handleReviewSubmit}>
                <div className="rating-input">
                  <label>Your Rating</label>
                  <div className="stars-picker">
                    {[1, 2, 3, 4, 5].map(num => (
                      <span
                        key={num}
                        className={num <= newReview.rating ? "star active" : "star"}
                        onClick={() => setNewReview({ ...newReview, rating: num })}
                      >★</span>
                    ))}
                  </div>
                </div>
                <div className="input-group">
                  <label>Detailed Comment</label>
                  <textarea
                    placeholder="Describe the effectiveness, side effects, or results..."
                    value={newReview.comment}
                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn-premium" disabled={submitting}>
                  {submitting ? "Posting Review..." : "Submit Verified Review"}
                </button>
                <small style={{ display: 'block', marginTop: '10px', color: '#718096' }}>🛡️ Only purchasers can submit reviews.</small>
              </form>
            </div>
          )}

          <div className="tab-content glass-card">
            <div className="reviews-list">
              {reviews.length > 0 ? reviews.map(r => (
                <div key={r._id} className="review-card">
                  <div className="review-user">
                    <div className="avatar">{r.userId?.name?.charAt(0) || "U"}</div>
                    <div>
                      <strong>{r.userId?.name || "Verified Customer"}</strong>
                      <div className="starsSmall">{"★".repeat(r.rating) + "☆".repeat(5 - r.rating)}</div>
                    </div>
                  </div>
                  <p className="review-comment">{r.comment}</p>
                </div>
              )) : (
                <div className="no-reviews">
                  <p>No reviews yet. Be the first to share your experience!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="related-section">
        <h2>Clinically Related Products</h2>
        <div className="related-grid">
          {related.map(p => (
            <div key={p._id} className="related-card glass-card" onClick={() => navigate(`/product/${p._id}`)}>
              {p.imageUrl ? (
                <img src={p.imageUrl} alt={p.name} />
              ) : (
                <div className="no-image-placeholder" style={{ aspectRatio: '1/1', fontSize: '48px' }}>💊</div>
              )}
              <div className="related-info">
                <h4>{p.name}</h4>
                <div className="related-price">{p.price.toLocaleString()} RWF</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
