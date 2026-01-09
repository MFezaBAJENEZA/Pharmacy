import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import "../DashboardModal.css";

const SellerInventory = () => {
    const { user } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        category: 'Pain Relief',
        price: '',
        stock: '',
        description: '',
        image: null
    });

    const categories = ['Pain Relief', 'Vitamins', 'First Aid', 'Skin Care', 'Cold & Flu', 'Digestive'];

    useEffect(() => {
        if (!user) return;
        fetchProducts();
    }, [user]);

    const fetchProducts = () => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        axios.get('http://localhost:4001/api/products', { headers })
            .then(res => {
                setProducts(res.data.filter(p => p.sellerId?._id === user?.id || p.sellerId === user?.id));
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const handleChange = (e) => {
        if (e.target.name === 'image') {
            setFormData({ ...formData, image: e.target.files[0] });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleEdit = (product) => {
        setEditingId(product._id);
        setFormData({
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            description: product.description || '',
            image: null
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:4001/api/products/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("✅ Product deleted!");
            fetchProducts();
        } catch (err) {
            console.error(err);
            alert("Failed to delete product.");
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ name: '', category: 'Pain Relief', price: '', stock: '', description: '', image: null });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const data = new FormData();
            data.append('name', formData.name);
            data.append('category', formData.category);
            data.append('price', formData.price);
            data.append('stock', formData.stock);
            data.append('description', formData.description);
            if (formData.image) {
                data.append('image', formData.image);
            }

            const config = { headers: { Authorization: `Bearer ${token}` } };

            if (editingId) {
                await axios.put(`http://localhost:4001/api/products/${editingId}`, data, config);
                alert("✅ Product Updated Successfully!");
            } else {
                await axios.post('http://localhost:4001/api/products', data, config);
                alert("✅ Product Added Successfully!");
            }

            closeModal();
            fetchProducts();
        } catch (err) {
            console.error(err);
            alert(editingId ? "Failed to update product." : "Failed to add product.");
        }
    };

    if (loading) return <div className="loader"></div>;

    return (
        <div className="data-section">
            <div className="section-header-row flex-between" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, padding: 0, border: 'none' }}>Inventory Management</h3>
                <button className="btn-premium" onClick={() => setShowModal(true)}>+ Add New Product</button>
            </div>

            <div className="table-wrapper">
                <table className="admin-table full-width">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p._id}>
                                <td style={{ fontWeight: '600' }}>{p.name}</td>
                                <td><span className="role-tag">{p.category}</span></td>
                                <td>{p.price.toLocaleString()} RWF</td>
                                <td>
                                    <span className={`badge ${p.stock < 10 ? 'cancelled' : p.stock < 50 ? 'pending' : 'active'}`}>
                                        {p.stock}
                                    </span>
                                </td>
                                <td>
                                    <div className="flex-row" style={{ gap: '8px', display: 'flex' }}>
                                        <button className="action-btn success" onClick={() => handleEdit(p)}>Edit</button>
                                        <button className="action-btn danger" onClick={() => handleDelete(p._id)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* PRODUCT MODAL (ADD/EDIT) */}
            {showModal && (
                <div className="modal-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex',
                    alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="glass-card animate-slide-up" style={{ width: '500px', padding: '30px', background: '#fff' }}>
                        <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0 }}>{editingId ? 'Edit Product' : 'Add New Item'}</h2>
                            <button onClick={closeModal} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>✕</button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>Product Name</label>
                                <input type="text" name="name" className="admin-select" style={{ width: '100%' }} value={formData.name} onChange={handleChange} required />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>Price (RWF)</label>
                                    <input type="number" name="price" className="admin-select" style={{ width: '100%' }} value={formData.price} onChange={handleChange} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>Stock Qty</label>
                                    <input type="number" name="stock" className="admin-select" style={{ width: '100%' }} value={formData.stock} onChange={handleChange} required />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>Category</label>
                                <select name="category" className="admin-select" style={{ width: '100%' }} value={formData.category} onChange={handleChange}>
                                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>Product Image</label>
                                <input type="file" name="image" className="admin-select" style={{ width: '100%' }} onChange={handleChange} accept="image/*" />
                                {editingId && <small style={{ color: '#666', display: 'block', marginTop: '4px' }}>Leave empty to keep current image</small>}
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px' }}>Description</label>
                                <textarea name="description" className="admin-select" style={{ width: '100%', minHeight: '80px' }} value={formData.description} onChange={handleChange} required />
                            </div>

                            <button type="submit" className="btn-premium" style={{ marginTop: '10px' }}>
                                {editingId ? 'Update Product' : 'Publish Product'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SellerInventory;
