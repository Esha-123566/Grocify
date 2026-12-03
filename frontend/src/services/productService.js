
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/products';

// Get products with search, filter, sorting and pagination
export const getProducts = async (params = {}) => {
    const response = await axios.get(API_URL, {
        params
    });

    return response.data;
};

// Add a new product
export const addProduct = async (productData) => {
    const response = await axios.post(API_URL, productData);
    return response.data;
};

// Update a product
export const updateProduct = async (id, productData) => {
    const response = await axios.put(`${API_URL}/${id}`, productData);
    return response.data;
};

// Delete a product
export const deleteProduct = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
};
