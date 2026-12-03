
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import '../styles/AdminSidebar.css';
import '../styles/Customers.css';

import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Users,
    ArrowLeft,
    RefreshCw,
    Search,
    UserRound,
    Phone,
    ShoppingCart,
    IndianRupee,
    LogOut
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/orders';

function Customers() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    // LOGOUT
    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    // FETCH CUSTOMERS
    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error('Failed to fetch customer information.');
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
        fetchCustomers();
    }, []);

    // CONVERT ORDERS INTO A UNIQUE CUSTOMER LIST
    const customers = useMemo(() => {
        const customerMap = new Map();

        orders.forEach((order) => {
            const name = order.customer_name || 'Customer';
            const phone = order.phone || 'Not provided';

            const key = phone !== 'Not provided'
                ? phone
                : name;

            if (!customerMap.has(key)) {
                customerMap.set(key, {
                    name,
                    phone,
                    totalOrders: 0,
                    totalSpent: 0,
                    lastOrder: order.created_at
                });
            }

            const customer = customerMap.get(key);

            customer.totalOrders += 1;

            if (order.status !== 'Cancelled') {
                customer.totalSpent += Number(order.total || 0);
            }

            if (
                order.created_at &&
                (!customer.lastOrder ||
                    new Date(order.created_at) > new Date(customer.lastOrder))
            ) {
                customer.lastOrder = order.created_at;
            }
        });

        return Array.from(customerMap.values());
    }, [orders]);

    // SEARCH CUSTOMERS
    const filteredCustomers = customers.filter((customer) => {
        const query = search.toLowerCase();

        return (
            customer.name.toLowerCase().includes(query) ||
            customer.phone.toLowerCase().includes(query)
        );
    });

    // CUSTOMER STATISTICS
    const totalSpent = customers.reduce(
        (total, customer) => total + customer.totalSpent,
        0
    );

    const totalCustomerOrders = customers.reduce(
        (total, customer) => total + customer.totalOrders,
        0
    );

    // FORMAT PRICE
    const formatPrice = (price) =>
        `Rs. ${Number(price || 0).toLocaleString('en-PK')}`;

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-PK', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="customers-dashboard">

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

                    <Link to="/admin/orders" className="sidebar-link">
                        <ShoppingBag size={19} />
                        <span>Orders</span>
                    </Link>

                    <Link to="/admin/products" className="sidebar-link">
                        <Package size={19} />
                        <span>Products</span>
                    </Link>

                    <Link
                        to="/admin/customers"
                        className="sidebar-link active"
                    >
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
            <main className="customers-main">

                <header className="customers-header">

                    <div>
                        <p className="customers-welcome">
                            CUSTOMER MANAGEMENT
                        </p>

                        <h1>Customers</h1>

                        <p>
                            View and manage your Grocify customers.
                        </p>
                    </div>

                    <button
                        className="customers-refresh-btn"
                        onClick={fetchCustomers}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </header>

                {/* SUMMARY CARDS */}
                <section className="customers-stats">

                    <div className="customer-stat-card">

                        <div className="customer-stat-icon">
                            <Users size={23} />
                        </div>

                        <div>
                            <p>Total Customers</p>
                            <h2>{customers.length}</h2>
                        </div>

                    </div>

                    <div className="customer-stat-card">

                        <div className="customer-stat-icon orders">
                            <ShoppingCart size={23} />
                        </div>

                        <div>
                            <p>Total Orders</p>
                            <h2>{totalCustomerOrders}</h2>
                        </div>

                    </div>

                    <div className="customer-stat-card">

                        <div className="customer-stat-icon revenue">
                            <IndianRupee size={23} />
                        </div>

                        <div>
                            <p>Customer Spending</p>
                            <h2>{formatPrice(totalSpent)}</h2>
                        </div>

                    </div>

                </section>

                {/* CUSTOMER TABLE */}
                <section className="customers-table-section">

                    <div className="customers-section-header">

                        <div>
                            <h2>All Customers</h2>
                            <p>
                                Customers who have placed orders in your store.
                            </p>
                        </div>

                    </div>

                    {/* SEARCH */}
                    <div className="customers-search">

                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by customer name or phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                    </div>

                    {error && (
                        <div className="customers-error">
                            {error}
                        </div>
                    )}

                    {loading ? (

                        <div className="customers-loading">
                            Loading customers...
                        </div>

                    ) : filteredCustomers.length === 0 ? (

                        <div className="customers-empty">

                            <UserRound size={40} />

                            <h3>No customers found</h3>

                            <p>
                                {search
                                    ? 'Try another name or phone number.'
                                    : 'Customers will appear here after placing orders.'}
                            </p>

                        </div>

                    ) : (

                        <div className="customers-table-container">

                            <table className="customers-table">

                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>Phone Number</th>
                                        <th>Total Orders</th>
                                        <th>Total Spent</th>
                                        <th>Last Order</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredCustomers.map((customer) => (

                                        <tr key={customer.phone + customer.name}>

                                            <td>
                                                <div className="customer-name-cell">

                                                    <div className="customer-avatar">
                                                        <UserRound size={19} />
                                                    </div>

                                                    <strong>
                                                        {customer.name}
                                                    </strong>

                                                </div>
                                            </td>

                                            <td>
                                                <div className="customer-phone-cell">
                                                    <Phone size={15} />
                                                    {customer.phone}
                                                </div>
                                            </td>

                                            <td>
                                                <span className="customer-orders-badge">
                                                    {customer.totalOrders}
                                                </span>
                                            </td>

                                            <td className="customer-spent">
                                                {formatPrice(customer.totalSpent)}
                                            </td>

                                            <td>
                                                {formatDate(customer.lastOrder)}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default Customers;
