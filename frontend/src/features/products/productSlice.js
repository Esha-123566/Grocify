
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
} from '../../services/productService';

// FETCH PRODUCTS
export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async (params = {}, { rejectWithValue }) => {
        try {
            const response = await getProducts(params);
            return response;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch products'
            );
        }
    }
);

// ADD PRODUCT
export const createProduct = createAsyncThunk(
    'products/createProduct',
    async (productData, { rejectWithValue }) => {
        try {
            return await addProduct(productData);
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to add product'
            );
        }
    }
);

// UPDATE PRODUCT
export const editProduct = createAsyncThunk(
    'products/editProduct',
    async ({ id, productData }, { rejectWithValue }) => {
        try {
            return await updateProduct(id, productData);
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to update product'
            );
        }
    }
);

// DELETE PRODUCT
export const removeProduct = createAsyncThunk(
    'products/removeProduct',
    async (id, { rejectWithValue }) => {
        try {
            await deleteProduct(id);
            return id;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to delete product'
            );
        }
    }
);

// INITIAL STATE
const initialState = {
    products: [],
    totalProducts: 0,
    currentPage: 1,
    totalPages: 1,
    loading: false,
    error: null
};

// PRODUCT SLICE
const productSlice = createSlice({
    name: 'products',
    initialState,

    reducers: {
        clearProductError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        builder

            // FETCH PRODUCTS
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload.products;
                state.totalProducts = action.payload.totalProducts;
                state.currentPage = action.payload.currentPage;
                state.totalPages = action.payload.totalPages;
            })

            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to fetch products';
            })

            // ADD PRODUCT
            .addCase(createProduct.fulfilled, (state, action) => {
                state.products.unshift(action.payload.product);
                state.totalProducts += 1;
            })

            .addCase(createProduct.rejected, (state, action) => {
                state.error = action.payload;
            })

            // UPDATE PRODUCT
            .addCase(editProduct.fulfilled, (state, action) => {
                const updatedProduct = action.payload.product;

                const index = state.products.findIndex(
                    (product) => product.id === updatedProduct.id
                );

                if (index !== -1) {
                    state.products[index] = updatedProduct;
                }
            })

            .addCase(editProduct.rejected, (state, action) => {
                state.error = action.payload;
            })

            // DELETE PRODUCT
            .addCase(removeProduct.fulfilled, (state, action) => {
                state.products = state.products.filter(
                    (product) => product.id !== action.payload
                );

                state.totalProducts = Math.max(
                    0,
                    state.totalProducts - 1
                );
            })

            .addCase(removeProduct.rejected, (state, action) => {
                state.error = action.payload;
            });
    }
});

export const { clearProductError } = productSlice.actions;

export default productSlice.reducer;
