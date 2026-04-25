const express = require('express');
const router = express.Router();
const { createStory, getStories, viewStory, deleteStory } = require('../controllers/storyController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/', protect, getStories);
router.post('/', protect, upload.single('media'), createStory);
router.post('/:id/view', protect, viewStory);
router.delete('/:id', protect, deleteStory);

module.exports = router;
