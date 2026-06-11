const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateProfile,
  followUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/profile', protect, updateProfile);
router.put('/:id/follow', protect, followUser);

module.exports = router;
