const express = require('express');
const router = express.Router();
const { getSellers, getSellerProfile, updateSellerProfile, approveSeller } = require('../controllers/sellerController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, authorize('admin'), getSellers);
router.get('/profile', auth, authorize('seller'), getSellerProfile);
router.put('/profile', auth, authorize('seller'), updateSellerProfile);
router.put('/:id/approve', auth, authorize('admin'), approveSeller);

module.exports = router;
