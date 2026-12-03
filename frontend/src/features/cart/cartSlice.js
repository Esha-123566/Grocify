
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    cartItems: []
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,

    reducers: {

        // ADD PRODUCT TO CART
        addToCart: (state, action) => {
            const product = action.payload;

            if (product.stock <= 0) {
                return;
            }

            const existingItem = state.cartItems.find(
                (item) => item.id === product.id
            );

            if (existingItem) {
                if (existingItem.quantity < product.stock) {
                    existingItem.quantity += 1;
                }
            } else {
                state.cartItems.push({
                    ...product,
                    quantity: 1
                });
            }
        },

        // INCREASE QUANTITY
        increaseQuantity: (state, action) => {
            const item = state.cartItems.find(
                (item) => item.id === action.payload
            );

            if (item && item.quantity < item.stock) {
                item.quantity += 1;
            }
        },

        // DECREASE QUANTITY
        decreaseQuantity: (state, action) => {
            const item = state.cartItems.find(
                (item) => item.id === action.payload
            );

            if (item && item.quantity > 1) {
                item.quantity -= 1;
            }
        },

        // REMOVE PRODUCT FROM CART
        removeFromCart: (state, action) => {
            state.cartItems = state.cartItems.filter(
                (item) => item.id !== action.payload
            );
        },

        // CLEAR ENTIRE CART
        clearCart: (state) => {
            state.cartItems = [];
        }

    }
});

export const {
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
