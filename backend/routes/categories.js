const express = require('express');
const router = express.Router();
const { getCategories, createCategory, deleteCategory, updateCategory } = require('../controllers/categoryController');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getCategories);

// Admin only routes
router.post('/', auth, authorize('admin'), upload.single('image'), createCategory);
router.put('/:id', auth, authorize('admin'), upload.single('image'), updateCategory);
router.delete('/:id', auth, authorize('admin'), deleteCategory);

module.exports = router;
