
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';

import {
    Search,
    ShoppingCart,
    Leaf,
    Truck,
    ShieldCheck,
    ChevronLeft,
    ChevronRight,
    Check,
    LogOut,
    User
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { fetchProducts } from '../features/products/productSlice';
import { addToCart } from '../features/cart/cartSlice';
import '../styles/Products.css';

const categoryImages = {
    Dairy: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400',
    Bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400',
    Fruits: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400',
    Vegetables: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400',
    Grains: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
    Grocery: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400'
};

const categories = [
    'Dairy',
    'Bakery',
    'Fruits',
    'Vegetables',
    'Grains',
    'Grocery'
];

const PRODUCTS_PER_PAGE = 4;

function Products() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { user, isAuthenticated, logout } = useAuth();

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [sortOption, setSortOption] = useState('');
    const [page, setPage] = useState(1);

    const {
        products,
        loading,
        error,
        totalProducts,
        totalPages
    } = useSelector((state) => state.products);

    const cartItems = useSelector(
        (state) => state.cart.cartItems
    );

    const cartCount = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // LOGOUT
    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    // FETCH PRODUCTS
    useEffect(() => {
        const timer = setTimeout(() => {
            const params = {
                search: search.trim(),
                category,
                page,
                limit: PRODUCTS_PER_PAGE
            };

            if (sortOption) {
                const [sort, order] = sortOption.split('_');
                params.sort = sort;
                params.order = order.toUpperCase();
            }

            dispatch(fetchProducts(params));
        }, 400);

        return () => clearTimeout(timer);
    }, [dispatch, search, category, sortOption, page]);

    const handleSearch = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleCategory = (value) => {
        setCategory(value);
        setPage(1);
    };

    const handleSort = (value) => {
        setSortOption(value);
        setPage(1);
    };

    const handleClearFilters = () => {
        setSearch('');
        setCategory('');
        setSortOption('');
        setPage(1);
    };

    // ADD PRODUCT TO CART
    const handleAddToCart = (product) => {
        if (product.stock <= 0) {
            return;
        }

        dispatch(addToCart(product));
    };

    return (
        <div className="grocify">

            {/* NAVBAR */}
            <nav className="navbar">

                <div className="brand">
                    <Leaf size={27} />
                    <span>Grocify</span>
                </div>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#categories">Categories</a>
                    <a href="#products">Shop</a>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                }}>

                    {!isAuthenticated ? (
                        <>
                            <Link
                                to="/login"
                                style={{
                                    color: '#267442',
                                    fontWeight: '700',
                                    textDecoration: 'none',
                                    fontSize: '14px'
                                }}
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                style={{
                                    padding: '10px 15px',
                                    background: '#267442',
                                    color: '#ffffff',
                                    borderRadius: '8px',
                                    textDecoration: 'none',
                                    fontWeight: '700',
                                    fontSize: '14px'
                                }}
                            >
                                Sign Up
                            </Link>
                        </>
                    ) : (
                        <>
                            <span style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: '#267442',
                                fontWeight: '700',
                                fontSize: '14px'
                            }}>
                                <User size={18} />
                                Hi, {user?.name}
                            </span>

                            {/* MATCHING ADMIN LOGOUT BUTTON */}
                            <button
                                type="button"
                                onClick={handleLogout}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    padding: '10px 13px',
                                    minHeight: '42px',
                                    border: '1px solid #f0dada',
                                    borderRadius: '8px',
                                    background: '#fff7f7',
                                    color: '#c04444',
                                    fontFamily: 'inherit',
                                    fontSize: '14px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#c04444';
                                    e.currentTarget.style.borderColor = '#c04444';
                                    e.currentTarget.style.color = '#ffffff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#fff7f7';
                                    e.currentTarget.style.borderColor = '#f0dada';
                                    e.currentTarget.style.color = '#c04444';
                                }}
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </>
                    )}

                    <button
                        type="button"
                        className="cart-button"
                        onClick={() => navigate('/cart')}
                    >
                        <ShoppingCart size={19} />
                        My Cart

                        <span style={{
                            background: '#ffffff',
                            color: '#267442',
                            borderRadius: '50%',
                            minWidth: '22px',
                            height: '22px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            marginLeft: '5px'
                        }}>
                            {cartCount}
                        </span>
                    </button>

                </div>
            </nav>

            {/* HERO */}
            <section className="hero" id="home">
                <div className="hero-content">
                    <span className="hero-tag">
                        FRESHNESS YOU CAN TRUST
                    </span>

                    <h1>
                        Fresh Groceries,<br />
                        Delivered to Your<br />
                        <span>Doorstep.</span>
                    </h1>

                    <p>
                        Shop quality groceries, fresh produce and everyday
                        essentials — all in one convenient place.
                    </p>

                    <a href="#products" className="shop-button">
                        Explore Products
                    </a>
                </div>

                <div className="hero-image"></div>
            </section>

            {/* BENEFITS */}
            <section className="benefits">
                <div>
                    <Truck />
                    <span>Convenient Shopping</span>
                </div>

                <div>
                    <Leaf />
                    <span>Fresh Quality Products</span>
                </div>

                <div>
                    <ShieldCheck />
                    <span>Reliable Service</span>
                </div>
            </section>

            {/* CATEGORIES */}
            <section className="category-section" id="categories">
                <div className="section-heading">
                    <span>EXPLORE OUR STORE</span>
                    <h2>Shop by Category</h2>
                    <p>
                        Everything you need for your everyday essentials.
                    </p>
                </div>

                <div className="category-grid">
                    {Object.entries(categoryImages).map(([name, image]) => (
                        <button
                            type="button"
                            className="category-card"
                            key={name}
                            onClick={() => {
                                handleCategory(name);

                                document.getElementById('products')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            <img src={image} alt={name} />
                            <h3>{name}</h3>
                        </button>
                    ))}
                </div>
            </section>

            {/* PRODUCTS */}
            <section className="product-section" id="products">

                <div className="section-heading">
                    <span>OUR SELECTION</span>
                    <h2>Popular Grocery Products</h2>
                    <p>
                        Discover quality products for your home.
                    </p>
                </div>

                {/* SEARCH, FILTER AND SORT */}
                <div className="search-controls">

                    <div className="search-box">
                        <Search size={20} />

                        <input
                            type="search"
                            placeholder="Search for groceries..."
                            value={search}
                            onChange={(e) => handleSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={category}
                        onChange={(e) => handleCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>

                        {categories.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sortOption}
                        onChange={(e) => handleSort(e.target.value)}
                    >
                        <option value="">Sort By</option>
                        <option value="price_ASC">Price: Low to High</option>
                        <option value="price_DESC">Price: High to Low</option>
                        <option value="name_ASC">Name: A to Z</option>
                        <option value="name_DESC">Name: Z to A</option>
                    </select>

                    <button
                        type="button"
                        className="clear-filter-btn"
                        onClick={handleClearFilters}
                    >
                        Clear Filters
                    </button>

                </div>

                {/* LOADING */}
                {loading && products.length === 0 && (
                    <p className="status-message">
                        Loading products...
                    </p>
                )}

                {/* ERROR */}
                {error && (
                    <p className="status-message">{error}</p>
                )}

                {/* NO PRODUCTS */}
                {!loading && !error && products.length === 0 && (
                    <p className="status-message">
                        No products found. Try another search or category.
                    </p>
                )}

                {/* PRODUCT GRID */}
                {products.length > 0 && (
                    <div className="product-grid">

                        {products.map((product) => {
                            const isInCart = cartItems.some(
                                (item) => item.id === product.id
                            );

                            return (
                                <div
                                    className="product-card"
                                    key={product.id}
                                >

                                    <div className="product-image">
                                        <img
                                            src={
                                                product.image_url ||
                                                categoryImages[product.category] ||
                                                categoryImages.Grocery
                                            }
                                            alt={product.name}
                                        />
                                    </div>

                                    <div className="product-info">

                                        <span className="product-category">
                                            {product.category}
                                        </span>

                                        <h3>{product.name}</h3>

                                        <p className="product-description">
                                            {product.description ||
                                                'Quality grocery essential'}
                                        </p>

                                        <div className="product-bottom">
                                            <strong>
                                                Rs. {Number(product.price).toFixed(2)}
                                            </strong>

                                            <button
                                                type="button"
                                                className="add-cart-btn"
                                                disabled={product.stock <= 0}
                                                onClick={() => handleAddToCart(product)}
                                            >
                                                {product.stock <= 0 ? (
                                                    'Unavailable'
                                                ) : isInCart ? (
                                                    <>
                                                        <Check size={16} />
                                                        Add More
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShoppingCart size={16} />
                                                        Add
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        <p className="stock-text">
                                            {product.stock > 0
                                                ? `${product.stock} available`
                                                : 'Out of stock'}
                                        </p>

                                    </div>
                                </div>
                            );
                        })}

                    </div>
                )}

                {/* PAGINATION */}
                {!error && totalProducts > 0 && (
                    <div style={{
                        marginTop: '40px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '18px'
                    }}>

                        <p style={{
                            color: '#718077',
                            fontSize: '14px'
                        }}>
                            Showing {products.length} of {totalProducts} products
                        </p>

                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            flexWrap: 'wrap'
                        }}>

                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((prev) => prev - 1)}
                                style={{
                                    padding: '11px 15px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    border: '1px solid #dce6dd',
                                    borderRadius: '8px',
                                    background: page <= 1 ? '#f0f2f0' : '#ffffff',
                                    color: page <= 1 ? '#aab3ab' : '#267442',
                                    cursor: page <= 1 ? 'not-allowed' : 'pointer'
                                }}
                            >
                                <ChevronLeft size={17} />
                                Previous
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((pageNumber) => (
                                <button
                                    type="button"
                                    key={pageNumber}
                                    onClick={() => setPage(pageNumber)}
                                    style={{
                                        width: '42px',
                                        height: '42px',
                                        border: '1px solid #267442',
                                        borderRadius: '8px',
                                        background: page === pageNumber
                                            ? '#267442'
                                            : '#ffffff',
                                        color: page === pageNumber
                                            ? '#ffffff'
                                            : '#267442',
                                        fontWeight: '700',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {pageNumber}
                                </button>
                            ))}

                            <button
                                type="button"
                                disabled={page >= totalPages}
                                onClick={() => setPage((prev) => prev + 1)}
                                style={{
                                    padding: '11px 15px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    border: '1px solid #dce6dd',
                                    borderRadius: '8px',
                                    background: page >= totalPages
                                        ? '#f0f2f0'
                                        : '#ffffff',
                                    color: page >= totalPages
                                        ? '#aab3ab'
                                        : '#267442',
                                    cursor: page >= totalPages
                                        ? 'not-allowed'
                                        : 'pointer'
                                }}
                            >
                                Next
                                <ChevronRight size={17} />
                            </button>

                        </div>
                    </div>
                )}

            </section>

            {/* FOOTER */}
            <footer className="footer">
                <div className="brand">
                    <Leaf size={23} />
                    <span>Grocify</span>
                </div>

                <p>
                    Your everyday grocery shopping destination.
                </p>

                <small>
                    © 2026 Grocify. All rights reserved.
                </small>
            </footer>

        </div>
    );
}

export default Products;
