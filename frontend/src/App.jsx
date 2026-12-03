
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Customer pages
import Products from './pages/Products';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';

// Authentication pages
import Login from './pages/Login';
import Register from './pages/Register';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';
import Orders from './pages/Orders';
import AdminProducts from './pages/AdminProducts';
import Customers from './pages/Customers';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    {/* LOGIN AND REGISTRATION */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* CUSTOMER STORE */}
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <Products />
                            </ProtectedRoute>
                        }
                    />

                    {/* CUSTOMER SHOPPING PAGES */}
                    <Route
                        path="/cart"
                        element={
                            <ProtectedRoute>
                                <Cart />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/checkout"
                        element={
                            <ProtectedRoute>
                                <Checkout />
                            </ProtectedRoute>
                        }
                    />

                    {/* ADMIN PAGES */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute adminOnly>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/orders"
                        element={
                            <ProtectedRoute adminOnly>
                                <Orders />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/products"
                        element={
                            <ProtectedRoute adminOnly>
                                <AdminProducts />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/customers"
                        element={
                            <ProtectedRoute adminOnly>
                                <Customers />
                            </ProtectedRoute>
                        }
                    />

                    {/* UNKNOWN URL */}
                    <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
