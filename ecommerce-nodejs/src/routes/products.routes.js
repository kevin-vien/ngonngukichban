const express = require('express');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const controller = require('../controllers/product.controller');

const router = express.Router();

// Routes cho các trang đặc biệt (phải đặt trước /:id)
router.get('/promotion', controller.getPromotionProducts);
router.get('/new', controller.getNewProducts);
router.get('/bestseller', controller.getBestsellerProducts);

// Routes chính
router.get('/', controller.listProducts);
router.get('/:id', controller.getProduct);
router.post('/', authenticate, authorizeAdmin, controller.createProduct);
router.put('/:id', authenticate, authorizeAdmin, controller.updateProduct);
router.delete('/:id', authenticate, authorizeAdmin, controller.deleteProduct);

module.exports = router;


















