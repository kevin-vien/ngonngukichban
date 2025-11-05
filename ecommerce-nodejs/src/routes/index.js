const express = require('express');
const authRoutes = require('./auth.routes');
const productRoutes = require('./products.routes');
const categoryRoutes = require('./categories.routes');
const orderRoutes = require('./orders.routes');
const reviewRoutes = require('./reviews.routes');
const bannerRoutes = require('./banners.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/reviews', reviewRoutes);
router.use('/banners', bannerRoutes);

module.exports = router;


