const express = require('express');
const router = express.Router();
const { addReview, getProductReviews, deleteReview } = require('../controllers/reviewController');
const { auth, authorize } = require('../middleware/auth');

router.get('/:productId', getProductReviews);
router.post('/', auth, addReview);
router.delete('/:id', auth, deleteReview);

module.exports = router;
