const express = require('express');
const router = express.Router();
const { getUserProfile, updateProfile, followUser, searchUsers, getSuggestions, getSavedPosts } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/search', protect, searchUsers);
router.get('/suggestions', protect, getSuggestions);
router.get('/saved', protect, getSavedPosts);
router.get('/:username', protect, getUserProfile);
router.put('/profile', protect, upload.single('avatar'), updateProfile);
router.post('/follow/:id', protect, followUser);

module.exports = router;
