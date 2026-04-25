const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')
      .populate('followers', 'username avatar fullName')
      .populate('following', 'username avatar fullName');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const posts = await Post.find({ user: user._id, isArchived: false }).sort('-createdAt').populate('user', 'username avatar');
    res.json({ user, posts, postCount: posts.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { fullName, bio, website, isPrivate } = req.body;
    const updates = { fullName, bio, website, isPrivate };
    if (req.file) updates.avatar = req.file.path;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.followUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot follow yourself' });
    const userToFollow = await User.findById(req.params.id);
    if (!userToFollow) return res.status(404).json({ message: 'User not found' });
    const isFollowing = userToFollow.followers.includes(req.user._id);
    if (isFollowing) {
      await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: req.params.id } });
      res.json({ message: 'Unfollowed', following: false });
    } else {
      await User.findByIdAndUpdate(req.params.id, { $addToSet: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: req.params.id } });
      await Notification.create({ recipient: req.params.id, sender: req.user._id, type: 'follow' });
      res.json({ message: 'Followed', following: true });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const users = await User.find({
      $or: [{ username: { $regex: q, $options: 'i' } }, { fullName: { $regex: q, $options: 'i' } }]
    }).select('username fullName avatar isVerified').limit(20);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSuggestions = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const suggestions = await User.find({
      _id: { $nin: [...user.following, req.user._id] }
    }).select('username fullName avatar isVerified followers').limit(5);
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSavedPosts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedPosts',
      populate: { path: 'user', select: 'username avatar' }
    });
    res.json(user.savedPosts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
