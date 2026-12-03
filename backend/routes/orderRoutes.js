
const express = require('express');
const router = express.Router();

const {
    createOrder,
    getOrders,
    updateOrderStatus
} = require('../controllers/orderController');

// GET ALL ORDERS
router.get('/', getOrders);

// CREATE NEW ORDER
router.post('/', createOrder);

// UPDATE ORDER STATUS
router.put('/:id/status', updateOrderStatus);

module.exports = router;
