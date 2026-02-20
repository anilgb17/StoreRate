const express = require('express');
const router = express.Router();
const { getStores, submitRating } = require('../controllers/storeController');
const { authenticate } = require('../middleware/auth');

// Any logged-in user can view stores
router.get('/', authenticate, getStores);

module.exports = router;
