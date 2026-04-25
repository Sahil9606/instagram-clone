const { Conversation } = require('../models/Message');

exports.getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'username avatar fullName isVerified')
      .sort('-updatedAt');
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOrCreateConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    let conv = await Conversation.findOne({ participants: { $all: [req.user._id, userId] }, isGroupChat: false })
      .populate('participants', 'username avatar fullName')
      .populate('messages.sender', 'username avatar');
    if (!conv) {
      conv = await Conversation.create({ participants: [req.user._id, userId] });
      await conv.populate('participants', 'username avatar fullName');
    }
    res.json(conv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const conv = await Conversation.findById(req.params.conversationId);
    if (!conv) return res.status(404).json({ message: 'Conversation not found' });
    if (!conv.participants.includes(req.user._id))
      return res.status(403).json({ message: 'Not authorized' });
    const message = { sender: req.user._id, content, ...(req.file && { media: { url: req.file.path, type: req.file.mimetype.startsWith('video') ? 'video' : 'image' } }) };
    conv.messages.push(message);
    await conv.save();
    await conv.populate('messages.sender', 'username avatar');
    res.json(conv.messages[conv.messages.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
