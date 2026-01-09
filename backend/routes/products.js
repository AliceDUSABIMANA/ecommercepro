const express = require('express');
const router = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getRelatedProducts, getSellerProducts } = require('../controllers/productController');
const { auth, authorize } = require('../middleware/auth');

const upload = require('../middleware/upload');

router.get('/', getProducts);
router.get('/me', auth, authorize('seller'), getSellerProducts);
router.get('/:id', getProduct);
router.get('/:id/related', getRelatedProducts);

router.post('/', auth, authorize('seller', 'admin'), upload.single('image'), createProduct);
router.put('/:id', auth, authorize('seller', 'admin'), upload.single('image'), updateProduct);
router.delete('/:id', auth, authorize('seller', 'admin'), deleteProduct);

module.exports = router;
