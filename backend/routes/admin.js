const express = require('express');
const router = express.Router();
const { getAdminStats } = require('../controllers/adminController');
const { auth, authorize } = require('../middleware/auth');

router.get('/stats', auth, authorize('admin'), getAdminStats);

module.exports = router;
