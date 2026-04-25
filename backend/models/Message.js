const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String },
  media: { url: String, type: { type: String, enum: ['image', 'video'] } },
  postShare: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
  read: { type: Boolean, default: false },
  readAt: Date,
  reactions: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, emoji: String }],
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  messages: [messageSchema],
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  isGroupChat: { type: Boolean, default: false },
  groupName: String,
  groupAvatar: String,
}, { timestamps: true });

module.exports = { Conversation: mongoose.model('Conversation', conversationSchema) };
