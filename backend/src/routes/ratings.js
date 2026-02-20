const express = require('express');
const router = express.Router();
const { submitRating } = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize('user'), submitRating);

module.exports = router;
