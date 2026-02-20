const express = require('express');
const router = express.Router();
const { register, login, updatePassword, registerValidation, loginValidation, passwordValidation } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.patch('/password', authenticate, passwordValidation, updatePassword);

module.exports = router;
