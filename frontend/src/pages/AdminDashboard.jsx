
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import '../styles/AdminSidebar.css';
import '../styles/AdminDashboard.css';

import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Users,
    IndianRupee,
    RefreshCw,
    ArrowLeft,
    Eye,
    X,
    MapPin,
    Phone,
    User,
    CalendarDays,
    LogOut
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/orders';

function AdminDashboard() {
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);

    // LOGOUT
    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    // FETCH ORDERS
    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error('Failed to fetch orders.');
            }

            const data = await response.json();
            setOrders(data.orders || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // UPDATE ORDER STATUS
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            const response = await fetch(`${API_URL}/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Could not update order status.'
                );
            }

            setOrders(previousOrders =>
                previousOrders.map(order =>
                    order.id === orderId
                        ? { ...order, status: newStatus }
                        : order
                )
            );

            setSelectedOrder(previousOrder =>
                previousOrder && previousOrder.id === orderId
                    ? { ...previousOrder, status: newStatus }
                    : previousOrder
            );

        } catch (err) {
            alert(err.message);
        }
    };

    // DASHBOARD CALCULATIONS
    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
        order => order.status === 'Pending'
    ).length;

    const totalRevenue = orders
        .filter(order => order.status !== 'Cancelled')
        .reduce(
            (total, order) => total + Number(order.total || 0),
            0
        );

    const formatPrice = price =>
        `Rs. ${Number(price || 0).toLocaleString('en-PK')}`;

    const formatDate = date => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-PK', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="admin-dashboard">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <div className="admin-logo">
                    <span>🌿</span>
                    <h2>Grocify</h2>
                </div>

                <p className="sidebar-heading">MENU</p>

                <nav className="sidebar-nav">

                    <Link to="/admin" className="sidebar-link active">
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </Link>

                    <Link to="/admin/orders" className="sidebar-link">
                        <ShoppingBag size={19} />
                        <span>Orders</span>
                    </Link>

                    <Link to="/admin/products" className="sidebar-link">
                        <Package size={19} />
                        <span>Products</span>
                    </Link>

                    <Link to="/admin/customers" className="sidebar-link">
                        <Users size={19} />
                        <span>Customers</span>
                    </Link>

                </nav>

                {/* BOTTOM SIDEBAR SECTION */}
                <div className="sidebar-bottom">

                    <Link to="/" className="sidebar-link">
                        <ArrowLeft size={19} />
                        <span>Back to Store</span>
                    </Link>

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
            <main className="admin-main">

                <header className="admin-header">

                    <div>
                        <p className="admin-welcome">
                            Welcome back{user?.name ? `, ${user.name}` : ''}!
                        </p>

                        <h1>Dashboard Overview</h1>

                        <p className="admin-subtitle">
                            Here's what's happening with your store today.
                        </p>
                    </div>

                    <button
                        className="refresh-btn"
                        onClick={fetchOrders}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </header>

                {/* STATISTICS */}
                <section className="stats-grid">

                    <div className="stat-card">

                        <div className="stat-icon orders-icon">
                            <ShoppingBag size={23} />
                        </div>

                        <div>
                            <p>Total Orders</p>
                            <h2>{totalOrders}</h2>
                        </div>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon pending-icon">
                            <Package size={23} />
                        </div>

                        <div>
                            <p>Pending Orders</p>
                            <h2>{pendingOrders}</h2>
                        </div>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon revenue-icon">
                            <IndianRupee size={23} />
                        </div>

                        <div>
                            <p>Total Revenue</p>
                            <h2>{formatPrice(totalRevenue)}</h2>
                        </div>

                    </div>

                </section>

                {/* RECENT ORDERS */}
                <section className="recent-orders-section">

                    <div className="section-header">

                        <div>
                            <h2>Recent Orders</h2>
                            <p>
                                Manage and monitor your customer orders.
                            </p>
                        </div>

                        <Link
                            to="/admin/orders"
                            className="view-all-btn"
                        >
                            View All Orders
                        </Link>

                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {loading ? (

                        <div className="loading-message">
                            Loading orders...
                        </div>

                    ) : orders.length === 0 ? (

                        <div className="empty-orders">
                            <ShoppingBag size={35} />
                            <h3>No orders yet</h3>
                            <p>Customer orders will appear here.</p>
                        </div>

                    ) : (

                        <div className="orders-table-container">

                            <table className="orders-table">

                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {orders.slice(0, 10).map(order => (

                                        <tr key={order.id}>

                                            <td>#{order.id}</td>

                                            <td>
                                                {order.customer_name || 'Customer'}
                                            </td>

                                            <td>
                                                {formatDate(order.created_at)}
                                            </td>

                                            <td>
                                                {formatPrice(order.total)}
                                            </td>

                                            <td>

                                                <select
                                                    className={`status-select ${String(
                                                        order.status || 'Pending'
                                                    ).toLowerCase()}`}
                                                    value={order.status || 'Pending'}
                                                    onChange={event =>
                                                        handleStatusChange(
                                                            order.id,
                                                            event.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="Pending">
                                                        Pending
                                                    </option>

                                                    <option value="Processing">
                                                        Processing
                                                    </option>

                                                    <option value="Delivered">
                                                        Delivered
                                                    </option>

                                                    <option value="Cancelled">
                                                        Cancelled
                                                    </option>

                                                </select>

                                            </td>

                                            <td>

                                                <button
                                                    className="view-order-btn"
                                                    onClick={() =>
                                                        setSelectedOrder(order)
                                                    }
                                                    title="View order details"
                                                >
                                                    <Eye size={17} />
                                                    View
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

            {/* ORDER DETAILS MODAL */}
            {selectedOrder && (

                <div
                    className="order-modal-overlay"
                    onClick={() => setSelectedOrder(null)}
                >

                    <div
                        className="order-modal"
                        onClick={event => event.stopPropagation()}
                    >

                        <div className="order-modal-header">

                            <div>
                                <p>ORDER DETAILS</p>
                                <h2>Order #{selectedOrder.id}</h2>
                            </div>

                            <button
                                className="modal-close-btn"
                                onClick={() => setSelectedOrder(null)}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <div className="order-modal-body">

                            <div className="order-detail-grid">

                                <div className="order-detail-item">
                                    <User size={18} />

                                    <div>
                                        <span>Customer</span>
                                        <strong>
                                            {selectedOrder.customer_name || 'Customer'}
                                        </strong>
                                    </div>
                                </div>

                                <div className="order-detail-item">
                                    <Phone size={18} />

                                    <div>
                                        <span>Phone</span>
                                        <strong>{selectedOrder.phone}</strong>
                                    </div>
                                </div>

                                <div className="order-detail-item">
                                    <MapPin size={18} />

                                    <div>
                                        <span>Delivery Address</span>
                                        <strong>{selectedOrder.address}</strong>
                                    </div>
                                </div>

                                <div className="order-detail-item">
                                    <CalendarDays size={18} />

                                    <div>
                                        <span>Order Date</span>
                                        <strong>
                                            {formatDate(selectedOrder.created_at)}
                                        </strong>
                                    </div>
                                </div>

                            </div>

                            <h3 className="modal-section-title">
                                Ordered Products
                            </h3>

                            <div className="modal-products-list">

                                {(selectedOrder.items || []).map((item, index) => (

                                    <div
                                        className="modal-product-row"
                                        key={`${item.product_id || item.name}-${index}`}
                                    >

                                        <div>
                                            <strong>{item.name}</strong>
                                            <span>
                                                Quantity: {item.quantity}
                                            </span>
                                        </div>

                                        <strong>
                                            {formatPrice(
                                                Number(item.price) *
                                                Number(item.quantity)
                                            )}
                                        </strong>

                                    </div>

                                ))}

                            </div>

                            <div className="order-total-breakdown">

                                <div>
                                    <span>Subtotal</span>
                                    <strong>
                                        {formatPrice(selectedOrder.subtotal)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Delivery Fee</span>
                                    <strong>
                                        {formatPrice(selectedOrder.delivery_fee)}
                                    </strong>
                                </div>

                                <div className="grand-total">
                                    <span>Total Amount</span>
                                    <strong>
                                        {formatPrice(selectedOrder.total)}
                                    </strong>
                                </div>

                            </div>

                            <div className="order-payment-info">
                                <span>Payment Method</span>
                                <strong>
                                    {selectedOrder.payment_method || 'COD'}
                                </strong>
                            </div>

                            <div className="modal-status-section">

                                <label>Update Order Status</label>

                                <select
                                    className="modal-status-select"
                                    value={selectedOrder.status || 'Pending'}
                                    onChange={event =>
                                        handleStatusChange(
                                            selectedOrder.id,
                                            event.target.value
                                        )
                                    }
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminDashboard;
