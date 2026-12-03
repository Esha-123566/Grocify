
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import '../styles/AdminSidebar.css';
import '../styles/AdminDashboard.css';
import '../styles/Orders.css';

import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Users,
    ArrowLeft,
    RefreshCw,
    Search,
    Eye,
    X,
    MapPin,
    Phone,
    User,
    CalendarDays,
    LogOut
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/orders';

function Orders() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [updatingOrderId, setUpdatingOrderId] = useState(null);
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
                throw new Error('Unable to fetch orders.');
            }

            const data = await response.json();
            setOrders(data.orders || []);

        } catch (err) {
            setError(err.message || 'Something went wrong.');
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
            setUpdatingOrderId(orderId);
            setError('');
            setSuccessMessage('');

            const response = await fetch(
                `${API_URL}/${orderId}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to update order status.'
                );
            }

            setOrders(previous =>
                previous.map(order =>
                    order.id === orderId
                        ? { ...order, status: data.order.status }
                        : order
                )
            );

            setSelectedOrder(previous =>
                previous && previous.id === orderId
                    ? { ...previous, status: data.order.status }
                    : previous
            );

            setSuccessMessage(
                `Order #${orderId} updated to ${newStatus}.`
            );

        } catch (err) {
            setError(err.message || 'Failed to update order status.');
        } finally {
            setUpdatingOrderId(null);
        }
    };

    // FILTER AND SEARCH
    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const searchTerm = search.toLowerCase();

            const matchesSearch =
                String(order.id).includes(searchTerm) ||
                (order.customer_name || '').toLowerCase().includes(searchTerm) ||
                (order.phone || '').toLowerCase().includes(searchTerm);

            const matchesStatus =
                statusFilter === 'All' ||
                order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    // FORMAT PRICE
    const formatPrice = price =>
        `Rs. ${Number(price || 0).toLocaleString('en-PK')}`;

    // FORMAT DATE
    const formatDate = date =>
        date ? new Date(date).toLocaleDateString('en-GB') : '—';

    return (
        <div className="orders-page">

            {/* SHARED ADMIN SIDEBAR */}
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

                    <Link to="/admin/orders" className="sidebar-link active">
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
            <main className="orders-main">

                <header className="orders-page-header">

                    <div>
                        <span className="orders-eyebrow">
                            GROcIFY MANAGEMENT
                        </span>

                        <h1>Orders Management</h1>

                        <p>
                            View, track and manage all customer orders.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="refresh-btn"
                        onClick={fetchOrders}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh Orders
                    </button>

                </header>

                {/* SUMMARY */}
                <section className="orders-summary-cards">

                    <div className="orders-summary-card">
                        <span>Total Orders</span>
                        <h2>{orders.length}</h2>
                    </div>

                    <div className="orders-summary-card">
                        <span>Pending</span>
                        <h2>
                            {orders.filter(o => o.status === 'Pending').length}
                        </h2>
                    </div>

                    <div className="orders-summary-card">
                        <span>Processing</span>
                        <h2>
                            {orders.filter(o => o.status === 'Processing').length}
                        </h2>
                    </div>

                    <div className="orders-summary-card">
                        <span>Delivered</span>
                        <h2>
                            {orders.filter(o => o.status === 'Delivered').length}
                        </h2>
                    </div>

                </section>

                {/* ORDERS TABLE */}
                <section className="orders-management-card">

                    <div className="orders-management-heading">
                        <div>
                            <h2>All Orders</h2>
                            <p>
                                {filteredOrders.length} orders found
                            </p>
                        </div>
                    </div>

                    {successMessage && (
                        <p className="admin-success">{successMessage}</p>
                    )}

                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    {/* SEARCH AND FILTER */}
                    <div className="orders-toolbar">

                        <div className="orders-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search by order ID, customer or phone..."
                                value={search}
                                onChange={event => setSearch(event.target.value)}
                            />
                        </div>

                        <select
                            className="orders-filter"
                            value={statusFilter}
                            onChange={event => setStatusFilter(event.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>

                    </div>

                    {/* TABLE */}
                    {loading ? (

                        <p className="admin-message">Loading orders...</p>

                    ) : filteredOrders.length === 0 ? (

                        <p className="admin-message">
                            No matching orders found.
                        </p>

                    ) : (

                        <div className="orders-table-wrapper">

                            <table className="orders-table">

                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Phone</th>
                                        <th>Total</th>
                                        <th>Payment</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredOrders.map(order => (

                                        <tr key={order.id}>

                                            <td>#{order.id}</td>

                                            <td>
                                                {order.customer_name || 'Customer'}
                                            </td>

                                            <td>{order.phone}</td>

                                            <td>{formatPrice(order.total)}</td>

                                            <td>{order.payment_method}</td>

                                            <td>
                                                <select
                                                    className="order-status-select"
                                                    value={order.status || 'Pending'}
                                                    disabled={updatingOrderId === order.id}
                                                    onChange={event =>
                                                        handleStatusChange(
                                                            order.id,
                                                            event.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="Processing">Processing</option>
                                                    <option value="Delivered">Delivered</option>
                                                    <option value="Cancelled">Cancelled</option>
                                                </select>
                                            </td>

                                            <td>{formatDate(order.created_at)}</td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="view-order-btn"
                                                    onClick={() => setSelectedOrder(order)}
                                                >
                                                    <Eye size={15} />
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

            {/* ORDER DETAILS POPUP */}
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
                                <h2>Order Details</h2>
                                <p>Order #{selectedOrder.id}</p>
                            </div>

                            <button
                                type="button"
                                className="close-modal-btn"
                                onClick={() => setSelectedOrder(null)}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="order-detail-section">
                            <h3>Customer Information</h3>

                            <div className="order-detail-row">
                                <User size={17} />
                                <div>
                                    <span>Customer Name</span>
                                    <strong>
                                        {selectedOrder.customer_name || 'Customer'}
                                    </strong>
                                </div>
                            </div>

                            <div className="order-detail-row">
                                <Phone size={17} />
                                <div>
                                    <span>Phone Number</span>
                                    <strong>{selectedOrder.phone}</strong>
                                </div>
                            </div>

                            <div className="order-detail-row">
                                <MapPin size={17} />
                                <div>
                                    <span>Delivery Address</span>
                                    <strong>{selectedOrder.address}</strong>
                                </div>
                            </div>

                            <div className="order-detail-row">
                                <CalendarDays size={17} />
                                <div>
                                    <span>Order Date</span>
                                    <strong>{formatDate(selectedOrder.created_at)}</strong>
                                </div>
                            </div>
                        </div>

                        <div className="order-detail-section">
                            <h3>Ordered Products</h3>

                            {selectedOrder.items?.length > 0 ? (

                                <div className="order-products-list">

                                    {selectedOrder.items.map((item, index) => (

                                        <div
                                            className="order-product-item"
                                            key={`${item.product_id || item.name}-${index}`}
                                        >
                                            <div>
                                                <strong>{item.name}</strong>
                                                <span>Quantity: {item.quantity}</span>
                                            </div>

                                            <strong>
                                                {formatPrice(
                                                    Number(item.price) * Number(item.quantity)
                                                )}
                                            </strong>
                                        </div>

                                    ))}

                                </div>

                            ) : (
                                <p>No product details available.</p>
                            )}
                        </div>

                        <div className="order-detail-section">
                            <h3>Payment Summary</h3>

                            <div className="order-summary-row">
                                <span>Subtotal</span>
                                <strong>{formatPrice(selectedOrder.subtotal)}</strong>
                            </div>

                            <div className="order-summary-row">
                                <span>Delivery Fee</span>
                                <strong>{formatPrice(selectedOrder.delivery_fee)}</strong>
                            </div>

                            <div className="order-summary-row order-grand-total">
                                <span>Total Amount</span>
                                <strong>{formatPrice(selectedOrder.total)}</strong>
                            </div>

                            <div className="order-summary-row">
                                <span>Payment Method</span>
                                <strong>{selectedOrder.payment_method || 'COD'}</strong>
                            </div>

                            <div className="order-summary-row">
                                <span>Order Status</span>
                                <strong>{selectedOrder.status || 'Pending'}</strong>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="close-order-details-btn"
                            onClick={() => setSelectedOrder(null)}
                        >
                            Close Details
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Orders;
