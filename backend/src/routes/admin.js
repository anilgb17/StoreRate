const express = require('express');
const router = express.Router();
const { getStats, getUsers, getUserById, addUser, addUserValidation, getAdminStores, addStore } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', addUserValidation, addUser);
router.get('/stores', getAdminStores);
router.post('/stores', addStore);

module.exports = router;
