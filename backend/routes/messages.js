const express = require('express');
const router = express.Router();
const { getConversations, getOrCreateConversation, sendMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/conversations', protect, getConversations);
router.get('/conversations/:userId', protect, getOrCreateConversation);
router.post('/conversations/:conversationId', protect, upload.single('media'), sendMessage);

module.exports = router;
