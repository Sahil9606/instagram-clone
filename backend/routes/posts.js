const express = require('express');
const router = express.Router();
const { createPost, getFeed, getPost, likePost, addComment, deleteComment, savePost, deletePost, explorePost } = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/feed', protect, getFeed);
router.get('/explore', protect, explorePost);
router.post('/', protect, upload.array('media', 10), createPost);
router.get('/:id', protect, getPost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, likePost);
router.post('/:id/save', protect, savePost);
router.post('/:id/comments', protect, addComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);

module.exports = router;
