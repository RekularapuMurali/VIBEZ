const express = require('express');
const router = express.Router();
const Song = require('../models/Song');
const { protect } = require('../middleware/auth');

// Get all songs
router.get('/', async (req, res) => {
  try {
    const songs = await Song.find();
    
    res.status(200).json({
      status: 'success',
      results: songs.length,
      data: {
        songs
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get a single song
router.get('/:id', async (req, res) => {
  try {
    const song = await Song.findOne({ id: req.params.id });
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    res.status(200).json({
      status: 'success',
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

// Like a song
router.post('/:id/like', protect, async (req, res) => {
  try {
    const song = await Song.findOne({ id: req.params.id });
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    // Check if user already liked the song
    if (song.likes.includes(req.user.id)) {
      return res.status(400).json({
        status: 'error',
        message: 'You have already liked this song'
      });
    }
    
    // Add user to likes array
    song.likes.push(req.user.id);
    await song.save();
    
    // Add song to user's liked songs
    req.user.likedSongs.push(song._id);
    await req.user.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Song liked successfully',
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

// Unlike a song
router.delete('/:id/like', protect, async (req, res) => {
  try {
    const song = await Song.findOne({ id: req.params.id });
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    // Check if user has liked the song
    if (!song.likes.includes(req.user.id)) {
      return res.status(400).json({
        status: 'error',
        message: 'You have not liked this song'
      });
    }
    
    // Remove user from likes array
    song.likes = song.likes.filter(id => id.toString() !== req.user.id.toString());
    await song.save();
    
    // Remove song from user's liked songs
    req.user.likedSongs = req.user.likedSongs.filter(id => id.toString() !== song._id.toString());
    await req.user.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Song unliked successfully',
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

// Add a comment to a song
router.post('/:id/comments', protect, async (req, res) => {
  try {
    const song = await Song.findOne({ id: req.params.id });
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a comment'
      });
    }
    
    // Add comment
    song.comments.push({
      user: req.user.id,
      text
    });
    
    await song.save();
    
    res.status(201).json({
      status: 'success',
      message: 'Comment added successfully',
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

// Get user's liked songs
router.get('/user/liked', protect, async (req, res) => {
  try {
    // Populate the likedSongs field with song details
    await req.user.populate('likedSongs');
    
    res.status(200).json({
      status: 'success',
      results: req.user.likedSongs.length,
      data: {
        songs: req.user.likedSongs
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