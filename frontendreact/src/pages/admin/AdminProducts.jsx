import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:4001/api/products');
            setProducts(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const deleteProductAdmin = async (productId) => {
        if (!window.confirm("Are you sure you want to delete this product globally?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:4001/api/products/${productId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProducts(products.filter(p => p._id !== productId));
            alert("Product deleted successfully");
        } catch (err) { alert("Failed to delete product"); }
    };

    if (loading) return <div className="loader"></div>;

    return (
        <div className="data-section animate-fade">
            <h3>Global Product Catalog</h3>
            <div className="table-wrapper">
                <table className="admin-table full-width">
                    <thead>
                        <tr>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Pharmacy</th>
                            <th>Stock</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p._id}>
                                <td>{p.name}</td>
                                <td>{p.category}</td>
                                <td>{p.price.toLocaleString()} RWF</td>
                                <td>{p.sellerId?.name || 'N/A'}</td>
                                <td>{p.stock}</td>
                                <td>
                                    <button className="action-btn danger" onClick={() => deleteProductAdmin(p._id)}>
                                        Delete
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

export default AdminProducts;
