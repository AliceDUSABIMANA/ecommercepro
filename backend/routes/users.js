const express = require('express');
const router = express.Router();
const { getUsers, updateUserStatus, updateUserRole } = require('../controllers/userController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, authorize('admin'), getUsers);
router.put('/:id/status', auth, authorize('admin'), updateUserStatus);
router.put('/:id/role', auth, authorize('admin'), updateUserRole);

module.exports = router;
