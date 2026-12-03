
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, CheckCircle } from 'lucide-react';

import { clearCart } from '../features/cart/cartSlice';
import { placeOrder } from '../services/orderService';

import '../styles/Checkout.css';

function Checkout() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const cartItems = useSelector(
        (state) => state.cart.cartItems
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [completedOrder, setCompletedOrder] = useState(null);

    const subtotal = cartItems.reduce(
        (total, item) => total + Number(item.price) * item.quantity,
        0
    );

    const deliveryFee = 150;
    const grandTotal = subtotal + deliveryFee;

    const handlePlaceOrder = async (event) => {
        event.preventDefault();

        setLoading(true);
        setError('');

        const formData = new FormData(event.currentTarget);

        const orderData = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            payment_method: 'COD',
            items: cartItems.map((item) => ({
                id: item.id,
                quantity: item.quantity
            }))
        };

        try {
            const response = await placeOrder(orderData);

            setCompletedOrder(response.order);
            dispatch(clearCart());

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to place your order. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    // ORDER SUCCESS SCREEN
    if (completedOrder) {
        return (
            <div className="checkout-empty">
                <CheckCircle size={65} color="#287447" />

                <h2>Order Placed Successfully!</h2>

                <p>
                    Thank you for shopping with Grocify.
                </p>

                <p>
                    Your Order Number: #{completedOrder.id}
                </p>

                <p>
                    Total Amount: Rs. {Number(completedOrder.total).toFixed(2)}
                </p>

                <p>
                    Payment Method: Cash on Delivery
                </p>

                <Link to="/" className="checkout-back-btn">
                    Continue Shopping
                </Link>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="checkout-empty">
                <ShoppingBag size={55} />
                <h2>Your cart is empty</h2>
                <p>Add some products before proceeding to checkout.</p>

                <Link to="/" className="checkout-back-btn">
                    Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="checkout-page">

            <header className="checkout-navbar">
                <Link to="/" className="checkout-brand">
                    <ShoppingBag size={27} />
                    <span>Grocify</span>
                </Link>

                <button
                    className="back-to-cart"
                    onClick={() => navigate('/cart')}
                >
                    <ArrowLeft size={17} />
                    Back to Cart
                </button>
            </header>

            <main className="checkout-container">

                <div className="checkout-heading">
                    <h1>Checkout</h1>
                    <p>Complete your details to place your order.</p>
                </div>

                <div className="checkout-layout">

                    <section className="checkout-form-section">

                        <h2>Delivery Information</h2>

                        <form
                            className="checkout-form"
                            onSubmit={handlePlaceOrder}
                        >

                            <label htmlFor="customerName">
                                Full Name
                            </label>

                            <input
                                type="text"
                                id="customerName"
                                name="name"
                                placeholder="Enter your full name"
                                required
                            />

                            <label htmlFor="phone">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                placeholder="03XXXXXXXXX"
                                required
                            />

                            <label htmlFor="address">
                                Delivery Address
                            </label>

                            <textarea
                                id="address"
                                name="address"
                                placeholder="Enter your complete delivery address"
                                rows="4"
                                required
                            />

                            <h2 className="payment-heading">
                                Payment Method
                            </h2>

                            <div className="payment-option">
                                <input
                                    type="radio"
                                    id="cod"
                                    name="payment"
                                    value="COD"
                                    defaultChecked
                                />

                                <label htmlFor="cod">
                                    Cash on Delivery
                                </label>
                            </div>

                            <p className="payment-note">
                                Pay in cash when your groceries arrive.
                            </p>

                            {error && (
                                <p style={{
                                    color: '#dc2626',
                                    marginBottom: '15px',
                                    fontSize: '14px'
                                }}>
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="place-order-btn"
                                disabled={loading}
                            >
                                {loading ? 'Placing Order...' : 'Place Order'}
                            </button>

                        </form>
                    </section>

                    <aside className="checkout-summary">

                        <h2>Order Summary</h2>

                        <div className="checkout-items">

                            {cartItems.map((item) => (
                                <div
                                    className="checkout-item"
                                    key={item.id}
                                >
                                    <div>
                                        <h4>{item.name}</h4>
                                        <p>Qty: {item.quantity}</p>
                                    </div>

                                    <span>
                                        Rs. {(Number(item.price) * item.quantity).toFixed(2)}
                                    </span>
                                </div>
                            ))}

                        </div>

                        <div className="checkout-summary-row">
                            <span>Subtotal</span>
                            <span>Rs. {subtotal.toFixed(2)}</span>
                        </div>

                        <div className="checkout-summary-row">
                            <span>Delivery Fee</span>
                            <span>Rs. {deliveryFee.toFixed(2)}</span>
                        </div>

                        <div className="checkout-total">
                            <span>Total</span>
                            <strong>Rs. {grandTotal.toFixed(2)}</strong>
                        </div>

                    </aside>

                </div>
            </main>
        </div>
    );
}

export default Checkout;
