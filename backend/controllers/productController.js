
const pool = require('../config/db');

// GET products with search, filter, sort and pagination
const getProducts = async (req, res) => {
    try {
        const {
            search = '',
            category = '',
            sort = 'id',
            order = 'ASC',
            page = 1,
            limit = 10
        } = req.query;

        const allowedSort = ['id', 'name', 'price', 'stock', 'created_at'];
        const sortColumn = allowedSort.includes(sort) ? sort : 'id';
        const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        const pageNumber = Math.max(parseInt(page) || 1, 1);
        const limitNumber = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
        const offset = (pageNumber - 1) * limitNumber;

        const result = await pool.query(
            `SELECT * FROM products
             WHERE active = TRUE
             AND name ILIKE $1
             AND ($2 = '' OR category = $2)
             ORDER BY ${sortColumn} ${sortOrder}
             LIMIT $3 OFFSET $4`,
            [`%${search}%`, category, limitNumber, offset]
        );

        const countResult = await pool.query(
            `SELECT COUNT(*) FROM products
             WHERE active = TRUE
             AND name ILIKE $1
             AND ($2 = '' OR category = $2)`,
            [`%${search}%`, category]
        );

        res.json({
            success: true,
            totalProducts: Number(countResult.rows[0].count),
            currentPage: pageNumber,
            totalPages: Math.ceil(
                Number(countResult.rows[0].count) / limitNumber
            ),
            products: result.rows
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch products'
        });
    }
};


// CREATE product
const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            price,
            stock,
            low_stock_threshold,
            image_url
        } = req.body;

        if (!name || !category || price === undefined || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Name, category, price and stock are required'
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            !Number.isFinite(Number(stock)) ||
            Number(price) < 0 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Enter a valid price and stock quantity'
            });
        }

        const result = await pool.query(
            `INSERT INTO products
            (name, description, category, price, stock,
             low_stock_threshold, image_url)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                name,
                description || '',
                category,
                price,
                stock,
                low_stock_threshold ?? 5,
                image_url || ''
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Product added successfully!',
            product: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to add product'
        });
    }
};


// UPDATE product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            description,
            category,
            price,
            stock,
            low_stock_threshold,
            image_url
        } = req.body;

        if (
            !name || !category ||
            price === undefined || stock === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name, category, price and stock are required'
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            !Number.isFinite(Number(stock)) ||
            Number(price) < 0 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Enter a valid price and stock quantity'
            });
        }

        const result = await pool.query(
            `UPDATE products
             SET name = $1,
                 description = $2,
                 category = $3,
                 price = $4,
                 stock = $5,
                 low_stock_threshold = $6,
                 image_url = $7
             WHERE id = $8
             RETURNING *`,
            [
                name,
                description || '',
                category,
                price,
                stock,
                low_stock_threshold ?? 5,
                image_url || '',
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product updated successfully!',
            product: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to update product'
        });
    }
};


// DELETE product
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM products WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully!'
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to delete product'
        });
    }
};


module.exports = {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct
};
