
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// ROUTES
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);

// HOME ROUTE
app.get('/', (req, res) => {
    res.send('Welcome to Grocify Backend!');
});

// DATABASE CONNECTION TEST
app.get('/api/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            message: 'PostgreSQL connected successfully!',
            time: result.rows[0].now
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Grocify server running on port ${PORT}`);
});
