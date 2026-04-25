const Story = require('../models/Story');
const User = require('../models/User');

exports.createStory = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Media file required' });
    const story = await Story.create({
      user: req.user._id,
      media: { url: req.file.path, type: req.file.mimetype.startsWith('video') ? 'video' : 'image', publicId: req.file.filename },
      text: req.body.text ? JSON.parse(req.body.text) : undefined
    });
    await story.populate('user', 'username avatar');
    res.status(201).json(story);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStories = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const followingIds = [...user.following, req.user._id];
    const stories = await Story.find({
      user: { $in: followingIds },
      expiresAt: { $gt: new Date() },
      isHighlight: false
    }).populate('user', 'username avatar').sort('createdAt');

    const groupedStories = followingIds.reduce((acc, userId) => {
      const userStories = stories.filter(s => s.user._id.toString() === userId.toString());
      if (userStories.length > 0) {
        acc.push({ user: userStories[0].user, stories: userStories, hasUnseen: userStories.some(s => !s.viewers.find(v => v.user.toString() === req.user._id.toString())) });
      }
      return acc;
    }, []);

    res.json(groupedStories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.viewStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: 'Story not found' });
    const alreadyViewed = story.viewers.find(v => v.user.toString() === req.user._id.toString());
    if (!alreadyViewed) {
      story.viewers.push({ user: req.user._id });
      await story.save();
    }
    res.json({ message: 'Viewed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await story.deleteOne();
    res.json({ message: 'Story deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
