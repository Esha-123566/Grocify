
const pool = require('../config/db');

// ==========================================
// CREATE NEW ORDER
// ==========================================
const createOrder = async (req, res) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        const {
            name,
            phone,
            address,
            items,
            payment_method
        } = req.body;

        if (
            !name ||
            !phone ||
            !address ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: 'Please provide all required order details.'
            });
        }

        await client.query('BEGIN');
        transactionStarted = true;

        let subtotal = 0;
        const orderItems = [];

        // CHECK PRODUCT STOCK
        for (const item of items) {
            const productResult = await client.query(
                `SELECT *
                 FROM products
                 WHERE id = $1 AND active = TRUE
                 FOR UPDATE`,
                [item.id]
            );

            if (productResult.rows.length === 0) {
                throw new Error(
                    `Product with ID ${item.id} was not found.`
                );
            }

            const product = productResult.rows[0];

            if (
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0 ||
                item.quantity > product.stock
            ) {
                throw new Error(
                    `Insufficient stock for ${product.name}.`
                );
            }

            const price = Number(product.price);

            subtotal += price * item.quantity;

            orderItems.push({
                id: product.id,
                name: product.name,
                price,
                quantity: item.quantity
            });
        }

        // CALCULATE TOTAL
        const deliveryFee = 150;
        const total = subtotal + deliveryFee;

        // SAVE ORDER
        const orderResult = await client.query(
            `INSERT INTO orders
            (
                customer_name,
                subtotal,
                delivery_fee,
                total,
                address,
                phone,
                payment_method
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                name,
                subtotal,
                deliveryFee,
                total,
                address,
                phone,
                payment_method || 'COD'
            ]
        );

        const order = orderResult.rows[0];

        // SAVE ORDER ITEMS AND UPDATE STOCK
        for (const item of orderItems) {
            await client.query(
                `INSERT INTO order_items
                (order_id, product_id, name, price, quantity)
                VALUES ($1, $2, $3, $4, $5)`,
                [
                    order.id,
                    item.id,
                    item.name,
                    item.price,
                    item.quantity
                ]
            );

            await client.query(
                `UPDATE products
                 SET stock = stock - $1
                 WHERE id = $2`,
                [item.quantity, item.id]
            );
        }

        await client.query('COMMIT');
        transactionStarted = false;

        res.status(201).json({
            message: 'Order placed successfully!',
            order
        });

    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        console.error('Order Error:', error.message);

        res.status(400).json({
            message: error.message || 'Failed to place order.'
        });

    } finally {
        client.release();
    }
};


// ==========================================
// GET ALL ORDERS
// ==========================================
const getOrders = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                o.*,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'product_id', oi.product_id,
                            'name', oi.name,
                            'price', oi.price,
                            'quantity', oi.quantity
                        )
                    ) FILTER (WHERE oi.id IS NOT NULL),
                    '[]'
                ) AS items
            FROM orders o
            LEFT JOIN order_items oi
                ON o.id = oi.order_id
            GROUP BY o.id
            ORDER BY o.created_at DESC
        `);

        res.status(200).json({
            orders: result.rows
        });

    } catch (error) {
        console.error('Get Orders Error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch orders.'
        });
    }
};


// ==========================================
// UPDATE ORDER STATUS
// ==========================================
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            'Pending',
            'Processing',
            'Delivered',
            'Cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status.'
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Order not found.'
            });
        }

        res.status(200).json({
            message: 'Order status updated successfully!',
            order: result.rows[0]
        });

    } catch (error) {
        console.error('Update Order Status Error:', error.message);

        res.status(500).json({
            message: 'Failed to update order status.'
        });
    }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================
module.exports = {
    createOrder,
    getOrders,
    updateOrderStatus
};
