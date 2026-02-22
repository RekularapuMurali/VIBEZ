const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// Get comments for a song
router.get('/song/:songId', async (req, res) => {
  try {
    const { songId } = req.params;
    
    // Get all users and find comments for this song
    const users = await User.find({ 'comments.songId': songId })
      .select('name email comments');
    
    const comments = [];
    users.forEach(user => {
      user.comments.forEach(comment => {
        if (comment.songId === songId) {
          comments.push({
            id: comment._id,
            text: comment.text,
            songId: comment.songId,
            songName: comment.songName,
            artistName: comment.artistName,
            timestamp: comment.createdAt,
            user: {
              id: user._id,
              name: user.name,
              email: user.email
            }
          });
        }
      });
    });

    // Sort by timestamp (newest first)
    comments.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.status(200).json({
      status: 'success',
      results: comments.length,
      data: {
        comments
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Add a comment/review
router.post('/', protect, async (req, res) => {
  try {
    const { songId, text, songName, artistName } = req.body;
    
    if (!songId || !text) {
      return res.status(400).json({
        status: 'error',
        message: 'Song ID and comment text are required'
      });
    }

    const user = await User.findById(req.user._id);
    
    const comment = {
      songId,
      text,
      songName: songName || 'Unknown Song',
      artistName: artistName || 'Unknown Artist',
      createdAt: new Date()
    };

    user.comments.push(comment);
    await user.save();

    const savedComment = user.comments[user.comments.length - 1];

    res.status(201).json({
      status: 'success',
      message: 'Comment added successfully',
      data: {
        comment: {
          id: savedComment._id,
          songId: savedComment.songId,
          text: savedComment.text,
          songName: savedComment.songName,
          artistName: savedComment.artistName,
          timestamp: savedComment.createdAt,
          user: {
            id: user._id,
            name: user.name,
            email: user.email
          }
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get user's comments
router.get('/user', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('comments name email');
    
    res.status(200).json({
      status: 'success',
      results: user.comments.length,
      data: {
        comments: user.comments.map(comment => ({
          id: comment._id,
          songId: comment.songId,
          text: comment.text,
          songName: comment.songName,
          artistName: comment.artistName,
          timestamp: comment.createdAt,
          user: {
            id: user._id,
            name: user.name,
            email: user.email
          }
        }))
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Delete a comment
router.delete('/:commentId', protect, async (req, res) => {
  try {
    const { commentId } = req.params;
    
    const user = await User.findById(req.user._id);
    
    const commentIndex = user.comments.findIndex(
      comment => comment._id.toString() === commentId
    );

    if (commentIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'Comment not found'
      });
    }

    user.comments.splice(commentIndex, 1);
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;

