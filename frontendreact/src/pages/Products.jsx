import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import "./Products.css";

const Products = () => {
    const navigate = useNavigate();
    const { addToCart } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);

    const [filters, setFilters] = useState({
        search: "",
        category: "",
        minPrice: "",
        maxPrice: ""
    });

    const categories = [
        "All",
        "Pain Relief",
        "Vitamins",
        "First Aid",
        "Skin Care",
        "Cold & Flu",
        "Digestive"
    ];

    useEffect(() => {
        fetch("http://localhost:4001/api/products")
            .then(res => res.json())
            .then(data => {
                setProducts(data);
                setFiltered(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        let result = products.filter(p => {
            const matchSearch = p.name.toLowerCase().includes(filters.search.toLowerCase());
            const matchCategory = filters.category && filters.category !== "All" ? p.category === filters.category : true;
            const matchMin = filters.minPrice ? p.price >= Number(filters.minPrice) : true;
            const matchMax = filters.maxPrice ? p.price <= Number(filters.maxPrice) : true;
            return matchSearch && matchCategory && matchMin && matchMax;
        });
        setFiltered(result);
    }, [filters, products]);

    const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

    if (loading) return (
        <div className="loading-state">
            <div className="loader"></div>
            <p>Loading Pharmaceutical Catalog...</p>
        </div>
    );

    return (
        <div className="products-page animate-fade">
            {/* PAGE HEADER */}
            <div className="products-header">
                <div className="header-content">
                    <h1>Complete Inventory</h1>
                    <p>Browse 10,000+ verified medications and health products.</p>
                </div>
            </div>

            <div className="products-container">
                {/* SIDEBAR FILTERS */}
                <div className="filters-sidebar glass-card">
                    <h3>Filter & Sort</h3>

                    <div className="filter-group">
                        <label>Search Product</label>
                        <input
                            type="text"
                            name="search"
                            placeholder="e.g. Paracetamol"
                            value={filters.search}
                            onChange={handleFilterChange}
                        />
                    </div>

                    <div className="filter-group">
                        <label>Category</label>
                        <select name="category" value={filters.category} onChange={handleFilterChange}>
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Price Range (RWF)</label>
                        <div className="price-inputs">
                            <input
                                type="number"
                                name="minPrice"
                                placeholder="Min"
                                value={filters.minPrice}
                                onChange={handleFilterChange}
                            />
                            <span style={{ color: '#aaa' }}>-</span>
                            <input
                                type="number"
                                name="maxPrice"
                                placeholder="Max"
                                value={filters.maxPrice}
                                onChange={handleFilterChange}
                            />
                        </div>
                    </div>

                    <div className="results-count">
                        Showing <strong>{filtered.length}</strong> products
                    </div>
                </div>

                {/* PRODUCTS GRID */}
                <div className="catalog-main">
                    {filtered.length === 0 ? (
                        <div className="no-results-state">
                            <span style={{ fontSize: '40px' }}>🔍</span>
                            <h3>No products found</h3>
                            <p>Try adjusting your search or filters.</p>
                            <button
                                className="btn-outline"
                                onClick={() => setFilters({ ...filters, search: "", category: "", minPrice: "", maxPrice: "" })}
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="catalog-grid">
                            {filtered.map(p => (
                                <div key={p._id} className="product-card catalog-card">
                                    <div className="product-image" onClick={() => navigate(`/product/${p._id}`)}>
                                        {p.imageUrl ? (
                                            <img src={p.imageUrl} alt={p.name} />
                                        ) : (
                                            <div className="no-image-placeholder">💊</div>
                                        )}
                                        {p.stock <= 5 && p.stock > 0 && <span className="stock-badge low">Low Stock</span>}
                                        {p.stock === 0 && <span className="stock-badge out">Out of Stock</span>}
                                    </div>
                                    <div className="product-info">
                                        <div onClick={() => navigate(`/product/${p._id}`)} style={{ cursor: 'pointer' }}>
                                            <span className="cat-tag">{p.category}</span>
                                            <h3>{p.name}</h3>
                                        </div>
                                        <div className="price-row">
                                            <span className="price-tag">{p.price.toLocaleString()} RWF</span>
                                            {(!user || user.role === 'customer') && (
                                                <button
                                                    className="btn-add-mini"
                                                    onClick={(e) => { e.stopPropagation(); addToCart(p); }}
                                                    disabled={p.stock <= 0}
                                                >
                                                    {p.stock > 0 ? "Add +" : "Empty"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Products;
