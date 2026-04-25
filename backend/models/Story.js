const mongoose = require('mongoose');

const storySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  media: { url: { type: String, required: true }, type: { type: String, enum: ['image', 'video'], default: 'image' }, publicId: String },
  text: { content: String, color: { type: String, default: '#ffffff' }, position: { x: Number, y: Number } },
  viewers: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, viewedAt: { type: Date, default: Date.now } }],
  reactions: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, emoji: String }],
  expiresAt: { type: Date, default: () => new Date(+new Date() + 24 * 60 * 60 * 1000) },
  isHighlight: { type: Boolean, default: false },
  highlightCover: String,
  highlightTitle: String
}, { timestamps: true });

storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Story', storySchema);
