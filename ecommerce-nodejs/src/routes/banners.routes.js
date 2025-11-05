const express = require('express');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { defineModels } = require('../models');

const { Banner } = defineModels();
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const banners = await Banner.findAll();
    return res.json(banners);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const banner = await Banner.create(req.body);
    return res.status(201).json(banner);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid data' });
  }
});

module.exports = router;



















