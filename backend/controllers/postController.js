const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.createPost = async (req, res) => {
  try {
    const { caption, location, tags } = req.body;
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ message: 'At least one media file is required' });
    const media = req.files.map(f => ({
      url: f.path,
      type: f.mimetype.startsWith('video') ? 'video' : 'image',
      publicId: f.filename
    }));
    const post = await Post.create({ user: req.user._id, media, caption, location, tags: tags ? tags.split(',').map(t => t.trim()) : [] });
    await post.populate('user', 'username avatar fullName');
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFeed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { page = 1, limit = 10 } = req.query;
    const posts = await Post.find({
      user: { $in: [...user.following, req.user._id] },
      isArchived: false
    })
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'username avatar fullName isVerified')
      .populate('comments.user', 'username avatar');
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'username avatar fullName isVerified')
      .populate('comments.user', 'username avatar')
      .populate('comments.replies.user', 'username avatar')
      .populate('likes', 'username avatar');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const isLiked = post.likes.includes(req.user._id);
    if (isLiked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.push(req.user._id);
      if (post.user.toString() !== req.user._id.toString()) {
        await Notification.create({ recipient: post.user, sender: req.user._id, type: 'like', post: post._id });
      }
    }
    await post.save();
    res.json({ liked: !isLiked, likeCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const comment = { user: req.user._id, text };
    post.comments.push(comment);
    await post.save();
    await post.populate('comments.user', 'username avatar');
    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({ recipient: post.user, sender: req.user._id, type: 'comment', post: post._id, comment: text });
    }
    res.json(post.comments[post.comments.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.user.toString() !== req.user._id.toString() && post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    post.comments.pull(req.params.commentId);
    await post.save();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.savePost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isSaved = user.savedPosts.includes(req.params.id);
    if (isSaved) {
      user.savedPosts.pull(req.params.id);
    } else {
      user.savedPosts.push(req.params.id);
    }
    await user.save();
    res.json({ saved: !isSaved });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.explorePost = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const posts = await Post.find({ isArchived: false })
      .sort('-likes -createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'username avatar');
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
