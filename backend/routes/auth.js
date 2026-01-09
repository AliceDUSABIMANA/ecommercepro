const express = require('express');
const router = express.Router();
const { signup, login, getMe, forgotPassword, verifyOTP, resetPassword, googleLogin } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', auth, getMe);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', resetPassword);
router.post('/google', googleLogin);

module.exports = router;
