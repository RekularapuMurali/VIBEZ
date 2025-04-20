const express = require('express');
const router = express.Router();
const Playlist = require('../models/Playlist');
const Song = require('../models/Song');
const { protect } = require('../middleware/auth');

// Get all playlists for the current user
router.get('/', protect, async (req, res) => {
  try {
    const playlists = await Playlist.find({ user: req.user.id });
    
    res.status(200).json({
      status: 'success',
      results: playlists.length,
      data: {
        playlists
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get a single playlist
router.get('/:id', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).populate('songs');
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    // Check if the playlist belongs to the user
    if (playlist.user.toString() !== req.user.id && !playlist.isPublic) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to access this playlist'
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: {
        playlist
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Create a new playlist
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;
    
    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a playlist name'
      });
    }
    
    const newPlaylist = await Playlist.create({
      name,
      description,
      isPublic: isPublic || false,
      user: req.user.id
    });
    
    res.status(201).json({
      status: 'success',
      data: {
        playlist: newPlaylist
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Update a playlist
router.patch('/:id', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    // Check if the playlist belongs to the user
    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to update this playlist'
      });
    }
    
    // Update fields
    const { name, description, isPublic } = req.body;
    
    if (name) playlist.name = name;
    if (description !== undefined) playlist.description = description;
    if (isPublic !== undefined) playlist.isPublic = isPublic;
    
    await playlist.save();
    
    res.status(200).json({
      status: 'success',
      data: {
        playlist
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Delete a playlist
router.delete('/:id', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    // Check if the playlist belongs to the user
    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this playlist'
      });
    }
    
    await playlist.remove();
    
    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Add a song to a playlist
router.post('/:id/songs', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    // Check if the playlist belongs to the user
    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to update this playlist'
      });
    }
    
    const { songId } = req.body;
    
    if (!songId) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a song ID'
      });
    }
    
    // Check if the song exists
    const song = await Song.findOne({ id: songId });
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    // Check if the song is already in the playlist
    if (playlist.songs.includes(song._id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Song is already in the playlist'
      });
    }
    
    // Add song to playlist
    playlist.songs.push(song._id);
    await playlist.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Song added to playlist successfully',
      data: {
        playlist
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Remove a song from a playlist
router.delete('/:id/songs/:songId', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    // Check if the playlist belongs to the user
    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to update this playlist'
      });
    }
    
    const songId = req.params.songId;
    
    // Check if the song exists
    const song = await Song.findOne({ id: songId });
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    // Check if the song is in the playlist
    if (!playlist.songs.includes(song._id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Song is not in the playlist'
      });
    }
    
    // Remove song from playlist
    playlist.songs = playlist.songs.filter(id => id.toString() !== song._id.toString());
    await playlist.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Song removed from playlist successfully',
      data: {
        playlist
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