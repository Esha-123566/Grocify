
import { configureStore } from '@reduxjs/toolkit';

import productReducer from '../features/products/productSlice';
import cartReducer from '../features/cart/cartSlice';

// LOAD CART FROM LOCAL STORAGE
const loadCartFromStorage = () => {
    try {
        const savedCart = localStorage.getItem('grocifyCart');

        if (savedCart) {
            return JSON.parse(savedCart);
        }

        return [];
    } catch (error) {
        console.error('Could not load cart:', error);
        return [];
    }
};

const preloadedState = {
    cart: {
        cartItems: loadCartFromStorage()
    }
};

// CREATE REDUX STORE
export const store = configureStore({
    reducer: {
        products: productReducer,
        cart: cartReducer
    },
    preloadedState
});

// SAVE CART WHENEVER IT CHANGES
store.subscribe(() => {
    try {
        const cartItems = store.getState().cart.cartItems;

        localStorage.setItem(
            'grocifyCart',
            JSON.stringify(cartItems)
        );
    } catch (error) {
        console.error('Could not save cart:', error);
    }
});
