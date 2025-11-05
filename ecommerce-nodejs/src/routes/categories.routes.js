const express = require('express');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const controller = require('../controllers/category.controller');

const router = express.Router();

router.get('/', controller.listCategories);
router.post('/', authenticate, authorizeAdmin, controller.createCategory);
router.put('/:id', authenticate, authorizeAdmin, controller.updateCategory);
router.delete('/:id', authenticate, authorizeAdmin, controller.deleteCategory);

module.exports = router;



















