const express = require('express');
const router = express.Router();
const { addCrop, getCrops } = require('../controllers/cropController');

// Add a new crop
router.post('/', addCrop);

// Get all crops
router.get('/', getCrops);

module.exports = router;