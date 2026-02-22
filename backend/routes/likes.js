const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// Get user's liked songs
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('likedSongs');
    
    res.status(200).json({
      status: 'success',
      results: user.likedSongs.length,
      data: {
        songs: user.likedSongs
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Add song to liked songs
router.post('/', protect, async (req, res) => {
  try {
    const { song } = req.body;
    
    if (!song || !song.id) {
      return res.status(400).json({
        status: 'error',
        message: 'Song data is required'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Check if song is already liked
    const isAlreadyLiked = user.likedSongs.some(
      likedSong => likedSong.id === song.id
    );

    if (isAlreadyLiked) {
      return res.status(400).json({
        status: 'error',
        message: 'Song is already in your liked songs'
      });
    }

    // Add song to liked songs
    user.likedSongs.push(song);
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Song added to liked songs',
      data: {
        song
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Remove song from liked songs
router.delete('/:songId', protect, async (req, res) => {
  try {
    const { songId } = req.params;
    
    const user = await User.findById(req.user._id);
    
    // Check if song exists in liked songs
    const songIndex = user.likedSongs.findIndex(
      likedSong => likedSong.id === songId
    );

    if (songIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found in your liked songs'
      });
    }

    // Remove song from liked songs
    user.likedSongs.splice(songIndex, 1);
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Song removed from liked songs'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Check if song is liked
router.get('/check/:songId', protect, async (req, res) => {
  try {
    const { songId } = req.params;
    
    const user = await User.findById(req.user._id).select('likedSongs');
    
    const isLiked = user.likedSongs.some(
      likedSong => likedSong.id === songId
    );

    res.status(200).json({
      status: 'success',
      data: {
        isLiked
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;

