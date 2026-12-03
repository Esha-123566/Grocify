
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import '../styles/AdminSidebar.css';

import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Users,
    ArrowLeft,
    RefreshCw,
    Search,
    Plus,
    Pencil,
    Trash2,
    X,
    ImagePlus,
    LogOut
} from 'lucide-react';

import {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
} from '../services/productService';

import '../styles/AdminProducts.css';

const emptyForm = {
    name: '',
    description: '',
    category: 'Dairy',
    price: '',
    stock: '',
    low_stock_threshold: 5,
    image_url: ''
};

function AdminProducts() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    // LOGOUT
    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    // FETCH PRODUCTS
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getProducts();

            setProducts(
                Array.isArray(data)
                    ? data
                    : data.products || []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load products.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // SEARCH AND CATEGORY FILTER
    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesSearch =
                product.name?.toLowerCase().includes(search.toLowerCase()) ||
                product.category?.toLowerCase().includes(search.toLowerCase());

            const matchesCategory =
                selectedCategory === 'All' ||
                product.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [products, search, selectedCategory]);

    const categories = [
        'All',
        'Dairy',
        'Bakery',
        'Fruits',
        'Vegetables',
        'Grains',
        'Grocery'
    ];

    const formatPrice = price =>
        `Rs. ${Number(price || 0).toLocaleString('en-PK')}`;

    // OPEN ADD PRODUCT FORM
    const openAddModal = () => {
        setEditingProduct(null);
        setFormData(emptyForm);
        setError('');
        setShowModal(true);
    };

    // OPEN EDIT PRODUCT FORM
    const openEditModal = product => {
        setEditingProduct(product);

        setFormData({
            name: product.name || '',
            description: product.description || '',
            category: product.category || 'Dairy',
            price: product.price ?? '',
            stock: product.stock ?? '',
            low_stock_threshold: product.low_stock_threshold ?? 5,
            image_url: product.image_url || ''
        });

        setError('');
        setShowModal(true);
    };

    // FORM INPUT CHANGE
    const handleChange = event => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // SAVE PRODUCT
    const handleSubmit = async event => {
        event.preventDefault();

        try {
            setSaving(true);
            setError('');
            setSuccessMessage('');

            const productData = {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock),
                low_stock_threshold: Number(formData.low_stock_threshold)
            };

            if (
                !productData.name.trim() ||
                productData.price < 0 ||
                productData.stock < 0 ||
                !Number.isFinite(productData.price) ||
                !Number.isInteger(productData.stock) ||
                !Number.isInteger(productData.low_stock_threshold) ||
                productData.low_stock_threshold < 0
            ) {
                throw new Error('Please enter valid product details.');
            }

            if (editingProduct) {
                await updateProduct(editingProduct.id, productData);
                setSuccessMessage('Product updated successfully!');
            } else {
                await addProduct(productData);
                setSuccessMessage('Product added successfully!');
            }

            setShowModal(false);
            setFormData(emptyForm);
            setEditingProduct(null);

            await fetchProducts();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to save product.'
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE PRODUCT
    const handleDelete = async product => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) return;

        try {
            setError('');
            setSuccessMessage('');

            await deleteProduct(product.id);

            setProducts(previous =>
                previous.filter(item => item.id !== product.id)
            );

            setSuccessMessage('Product deleted successfully!');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete product.'
            );
        }
    };

    // LOW STOCK COUNT
    const lowStockCount = products.filter(
        product =>
            Number(product.stock) <=
            Number(product.low_stock_threshold ?? 5)
    ).length;

    return (
        <div className="admin-products-page">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <div className="admin-logo">
                    <span>🌿</span>
                    <h2>Grocify</h2>
                </div>

                <p className="sidebar-heading">MENU</p>

                <nav className="sidebar-nav">

                    <Link to="/admin" className="sidebar-link">
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </Link>

                    <Link to="/admin/orders" className="sidebar-link">
                        <ShoppingBag size={19} />
                        <span>Orders</span>
                    </Link>

                    <Link
                        to="/admin/products"
                        className="sidebar-link active"
                    >
                        <Package size={19} />
                        <span>Products</span>
                    </Link>

                    <Link to="/admin/customers" className="sidebar-link">
                        <Users size={19} />
                        <span>Customers</span>
                    </Link>

                </nav>

                <div className="sidebar-bottom">

                    <Link to="/" className="sidebar-link">
                        <ArrowLeft size={19} />
                        <span>Back to Store</span>
                    </Link>

                    {/* LOGOUT BUTTON */}
                    <button
                        type="button"
                        className="admin-logout-btn"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>

                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-products-main">

                <header className="products-page-header">

                    <div>
                        <span className="products-eyebrow">
                            GROcIFY MANAGEMENT
                        </span>

                        <h1>Products Management</h1>

                        <p>
                            Manage your grocery inventory and product details.
                        </p>
                    </div>

                    <div className="products-header-actions">

                        <button
                            type="button"
                            className="products-refresh-btn"
                            onClick={fetchProducts}
                            disabled={loading}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                        <button
                            type="button"
                            className="add-product-btn"
                            onClick={openAddModal}
                        >
                            <Plus size={18} />
                            Add Product
                        </button>

                    </div>

                </header>

                {/* SUMMARY CARDS */}
                <section className="products-summary">

                    <div className="products-summary-card">
                        <span>Total Products</span>
                        <h2>{products.length}</h2>
                    </div>

                    <div className="products-summary-card">
                        <span>Categories</span>
                        <h2>
                            {new Set(products.map(p => p.category)).size}
                        </h2>
                    </div>

                    <div className="products-summary-card">
                        <span>Low Stock Products</span>
                        <h2>{lowStockCount}</h2>
                    </div>

                </section>

                {/* PRODUCT TABLE */}
                <section className="products-management-card">

                    <div className="products-management-heading">
                        <div>
                            <h2>All Products</h2>
                            <p>
                                {filteredProducts.length} products found
                            </p>
                        </div>
                    </div>

                    {successMessage && (
                        <div className="products-success">
                            {successMessage}
                        </div>
                    )}

                    {error && !showModal && (
                        <div className="products-error">
                            {error}
                        </div>
                    )}

                    {/* SEARCH AND FILTER */}
                    <div className="products-toolbar">

                        <div className="products-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search products..."
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <select
                            className="products-category-filter"
                            value={selectedCategory}
                            onChange={event =>
                                setSelectedCategory(event.target.value)
                            }
                        >
                            {categories.map(category => (
                                <option key={category} value={category}>
                                    {category === 'All'
                                        ? 'All Categories'
                                        : category}
                                </option>
                            ))}
                        </select>

                    </div>

                    {/* PRODUCTS TABLE */}
                    {loading ? (

                        <p className="products-message">
                            Loading products...
                        </p>

                    ) : filteredProducts.length === 0 ? (

                        <p className="products-message">
                            No products found.
                        </p>

                    ) : (

                        <div className="products-table-wrapper">

                            <table className="admin-products-table">

                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Availability</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredProducts.map(product => (

                                        <tr key={product.id}>

                                            <td>
                                                <div className="admin-product-info">

                                                    {product.image_url ? (
                                                        <img
                                                            src={product.image_url}
                                                            alt={product.name}
                                                            onError={event => {
                                                                event.currentTarget.style.display = 'none';
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="product-placeholder">
                                                            <Package size={21} />
                                                        </div>
                                                    )}

                                                    <div>
                                                        <strong>{product.name}</strong>
                                                        <span>
                                                            ID: {product.id}
                                                        </span>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>{product.category}</td>

                                            <td>{formatPrice(product.price)}</td>

                                            <td>{product.stock}</td>

                                            <td>
                                                <span
                                                    className={
                                                        Number(product.stock) <=
                                                        Number(product.low_stock_threshold ?? 5)
                                                            ? 'stock-badge low-stock'
                                                            : 'stock-badge in-stock'
                                                    }
                                                >
                                                    {Number(product.stock) <=
                                                    Number(product.low_stock_threshold ?? 5)
                                                        ? 'Low Stock'
                                                        : 'In Stock'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="product-action-buttons">

                                                    <button
                                                        type="button"
                                                        className="edit-product-btn"
                                                        title="Edit Product"
                                                        onClick={() =>
                                                            openEditModal(product)
                                                        }
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-product-btn"
                                                        title="Delete Product"
                                                        onClick={() =>
                                                            handleDelete(product)
                                                        }
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

            {/* ADD / EDIT PRODUCT MODAL */}
            {showModal && (

                <div
                    className="product-modal-overlay"
                    onClick={() => setShowModal(false)}
                >

                    <div
                        className="product-modal"
                        onClick={event => event.stopPropagation()}
                    >

                        <div className="product-modal-header">

                            <div>
                                <h2>
                                    {editingProduct
                                        ? 'Edit Product'
                                        : 'Add New Product'}
                                </h2>

                                <p>
                                    Enter your grocery product information.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="product-modal-close"
                                onClick={() => setShowModal(false)}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        {error && (
                            <div className="products-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="product-form-group">
                                <label>Product Name *</label>

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="e.g. Fresh Milk"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="product-form-group">
                                <label>Description</label>

                                <textarea
                                    name="description"
                                    placeholder="Enter product description..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                />
                            </div>

                            <div className="product-form-row">

                                <div className="product-form-group">
                                    <label>Category *</label>

                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    >
                                        {categories
                                            .filter(category => category !== 'All')
                                            .map(category => (
                                                <option
                                                    key={category}
                                                    value={category}
                                                >
                                                    {category}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div className="product-form-group">
                                    <label>Price (Rs.) *</label>

                                    <input
                                        type="number"
                                        name="price"
                                        min="0"
                                        step="0.01"
                                        placeholder="250"
                                        value={formData.price}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                            </div>

                            <div className="product-form-row">

                                <div className="product-form-group">
                                    <label>Stock Quantity *</label>

                                    <input
                                        type="number"
                                        name="stock"
                                        min="0"
                                        step="1"
                                        placeholder="30"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="product-form-group">
                                    <label>Low Stock Alert</label>

                                    <input
                                        type="number"
                                        name="low_stock_threshold"
                                        min="0"
                                        step="1"
                                        value={formData.low_stock_threshold}
                                        onChange={handleChange}
                                    />
                                </div>

                            </div>

                            <div className="product-form-group">
                                <label>Product Image URL</label>

                                <div className="product-image-input">
                                    <ImagePlus size={18} />

                                    <input
                                        type="url"
                                        name="image_url"
                                        placeholder="https://example.com/image.jpg"
                                        value={formData.image_url}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="product-modal-actions">

                                <button
                                    type="button"
                                    className="cancel-product-btn"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-product-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingProduct
                                            ? 'Update Product'
                                            : 'Add Product'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminProducts;
