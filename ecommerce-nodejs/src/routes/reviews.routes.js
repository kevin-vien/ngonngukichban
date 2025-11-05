const express = require('express');
const { authenticate } = require('../middleware/auth');
const { defineModels } = require('../models');

const { Review } = defineModels();
const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const { product_id, rating, comment } = req.body;
    const review = await Review.create({ product_id, user_id: req.user.user_id, rating, comment });
    return res.status(201).json(review);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid data' });
  }
});

router.get('/:product_id', async (req, res) => {
  try {
    const reviews = await Review.findAll({ where: { product_id: req.params.product_id } });
    return res.json(reviews);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;



















