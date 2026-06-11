const Post = require('../models/Post');
const Comment = require('../models/Comment');

// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Post content is required.' });
    }

    const post = await Post.create({ userId: req.user._id, content });
    await post.populate('userId', 'username email');

    res.status(201).json({ message: 'Post created!', post });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/posts
// @access  Public
const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('userId', 'username')
      .sort({ createdAt: -1 });

    res.status(200).json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/posts/:id
// @access  Public
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('userId', 'username');

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const comments = await Comment.find({ postId: post._id })
      .populate('userId', 'username')
      .sort({ createdAt: -1 });

    res.status(200).json({ post, comments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post.' });
    }

    await Post.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ postId: req.params.id });

    res.status(200).json({ message: 'Post deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/posts/:id/like
// @access  Private
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const alreadyLiked = post.likes.includes(req.user._id);

    if (alreadyLiked) {
      await Post.findByIdAndUpdate(req.params.id, {
        $pull: { likes: req.user._id },
      });
      return res.status(200).json({ message: 'Post unliked.', liked: false });
    } else {
      await Post.findByIdAndUpdate(req.params.id, {
        $addToSet: { likes: req.user._id },
      });
      return res.status(200).json({ message: 'Post liked!', liked: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPost, getAllPosts, getPostById, deletePost, toggleLike };
