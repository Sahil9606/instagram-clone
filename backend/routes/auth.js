const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', [
  body('username').trim().isLength({ min: 3, max: 30 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('fullName').trim().notEmpty()
], register);

router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
