
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import {
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    ArrowLeft,
    Leaf
} from 'lucide-react';

import {
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart
} from '../features/cart/cartSlice';

import '../styles/Cart.css';

function Cart() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const cartItems = useSelector(
        (state) => state.cart.cartItems
    );

    const totalItems = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const subtotal = cartItems.reduce(
        (total, item) => total + Number(item.price) * item.quantity,
        0
    );

    const deliveryFee = cartItems.length > 0 ? 150 : 0;

    const grandTotal = subtotal + deliveryFee;

    return (
        <div className="cart-page">

            {/* NAVBAR */}
            <nav className="cart-navbar">
                <div className="brand">
                    <Leaf size={27} />
                    <span>Grocify</span>
                </div>

                <Link to="/#products" className="continue-shopping">
                    <ArrowLeft size={17} />
                    Continue Shopping
                </Link>
            </nav>

            {/* CART HEADING */}
            <div className="cart-heading">
                <span>YOUR SHOPPING BAG</span>
                <h1>My Shopping Cart</h1>
                <p>
                    Review your grocery items before placing your order.
                </p>
            </div>

            {cartItems.length === 0 ? (

                /* EMPTY CART */
                <div className="empty-cart">
                    <ShoppingCart size={65} />

                    <h2>Your cart is empty!</h2>

                    <p>
                        Looks like you haven't added any groceries yet.
                    </p>

                    <Link to="/#products" className="continue-btn">
                        Start Shopping
                    </Link>
                </div>

            ) : (

                /* CART CONTENT */
                <div className="cart-container">

                    <div className="cart-items-section">

                        <div className="cart-items-heading">
                            <h2>Cart Items ({totalItems})</h2>

                            <button
                                type="button"
                                onClick={() => dispatch(clearCart())}
                            >
                                Clear Cart
                            </button>
                        </div>

                        {cartItems.map((item) => (

                            <div className="cart-item" key={item.id}>

                                <div className="cart-item-image">
                                    <img
                                        src={
                                            item.image_url ||
                                            'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400'
                                        }
                                        alt={item.name}
                                    />
                                </div>

                                <div className="cart-item-details">

                                    <span>{item.category}</span>

                                    <h3>{item.name}</h3>

                                    <p>
                                        Rs. {Number(item.price).toFixed(2)}
                                    </p>

                                    <div className="quantity-controls">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                dispatch(decreaseQuantity(item.id))
                                            }
                                            disabled={item.quantity <= 1}
                                        >
                                            <Minus size={15} />
                                        </button>

                                        <strong>{item.quantity}</strong>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                dispatch(increaseQuantity(item.id))
                                            }
                                            disabled={item.quantity >= item.stock}
                                        >
                                            <Plus size={15} />
                                        </button>

                                    </div>

                                </div>

                                <div className="cart-item-right">

                                    <strong>
                                        Rs. {(Number(item.price) * item.quantity).toFixed(2)}
                                    </strong>

                                    <button
                                        type="button"
                                        className="remove-item"
                                        onClick={() =>
                                            dispatch(removeFromCart(item.id))
                                        }
                                    >
                                        <Trash2 size={17} />
                                        Remove
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                    {/* ORDER SUMMARY */}
                    <div className="order-summary">

                        <h2>Order Summary</h2>

                        <div className="summary-row">
                            <span>Total Items</span>
                            <strong>{totalItems}</strong>
                        </div>

                        <div className="summary-row">
                            <span>Subtotal</span>
                            <strong>Rs. {subtotal.toFixed(2)}</strong>
                        </div>

                        <div className="summary-row">
                            <span>Delivery Fee</span>
                            <strong>Rs. {deliveryFee.toFixed(2)}</strong>
                        </div>

                        <div className="summary-divider"></div>

                        <div className="summary-total">
                            <span>Grand Total</span>
                            <strong>Rs. {grandTotal.toFixed(2)}</strong>
                        </div>

                        <button
                            type="button"
                            className="checkout-btn"
                            onClick={() => navigate('/checkout')}
                        >
                            Proceed to Checkout
                        </button>

                        <p className="delivery-note">
                            Delivery fee is currently fixed at Rs. 150.
                        </p>

                    </div>

                </div>

            )}

            {/* FOOTER */}
            <footer className="cart-footer">
                <div className="brand">
                    <Leaf size={22} />
                    <span>Grocify</span>
                </div>

                <p>Your everyday grocery shopping destination.</p>

                <small>© 2026 Grocify. All rights reserved.</small>
            </footer>

        </div>
    );
}

export default Cart;
