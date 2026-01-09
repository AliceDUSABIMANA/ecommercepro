const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getSellerOrders, getAllOrders, updateOrderStatus, updatePaymentStatus } = require('../controllers/orderController');
const { auth, authorize } = require('../middleware/auth');

router.post('/', auth, createOrder);
router.get('/myorders', auth, getMyOrders);
router.get('/seller', auth, authorize('seller'), getSellerOrders);
router.get('/', auth, authorize('admin'), getAllOrders);
router.put('/:id/status', auth, authorize('admin', 'seller'), updateOrderStatus);
router.put('/:id/payment', auth, authorize('admin'), updatePaymentStatus);

module.exports = router;
