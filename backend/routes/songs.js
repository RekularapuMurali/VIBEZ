const express = require('express');
const router = express.Router();

// Mock songs data
const songs = [
  {
    id: '1',
    title: 'Demo Song 1',
    artist: 'Demo Artist',
    album: 'Demo Album',
    duration: '3:45',
    url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    coverImage: 'https://via.placeholder.com/300x300/1db954/ffffff?text=Demo+Song+1',
    genre: 'Pop',
    year: 2024,
    likes: 42,
    plays: 1234
  },
  {
    id: '2',
    title: 'Demo Song 2',
    artist: 'Demo Artist',
    album: 'Demo Album',
    duration: '4:20',
    url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    coverImage: 'https://via.placeholder.com/300x300/1db954/ffffff?text=Demo+Song+2',
    genre: 'Rock',
    year: 2024,
    likes: 38,
    plays: 987
  },
  {
    id: '3',
    title: 'Demo Song 3',
    artist: 'Another Artist',
    album: 'Another Album',
    duration: '3:15',
    url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    coverImage: 'https://via.placeholder.com/300x300/1db954/ffffff?text=Demo+Song+3',
    genre: 'Jazz',
    year: 2023,
    likes: 55,
    plays: 2100
  }
];

// Mock likes data
const likes = [];

// Get all songs
router.get('/', async (req, res) => {
  try {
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
    const song = songs.find(s => s.id === req.params.id);
    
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
router.post('/:id/like', async (req, res) => {
  try {
    const songId = req.params.id;
    const userId = '1'; // Mock user ID
    
    const song = songs.find(s => s.id === songId);
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    // Check if user already liked the song
    const existingLike = likes.find(like => like.userId === userId && like.songId === songId);
    
    if (existingLike) {
      return res.status(400).json({
        status: 'error',
        message: 'You have already liked this song'
      });
    }
    
    // Create new like
    likes.push({
      id: (likes.length + 1).toString(),
      userId,
      songId,
      createdAt: new Date()
    });
    
    // Increment song likes
    song.likes += 1;
    
    res.status(200).json({
      status: 'success',
      message: 'Song liked successfully'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Unlike a song
router.delete('/:id/like', async (req, res) => {
  try {
    const songId = req.params.id;
    const userId = '1'; // Mock user ID
    
    const song = songs.find(s => s.id === songId);
    
    if (!song) {
      return res.status(404).json({
        status: 'error',
        message: 'Song not found'
      });
    }
    
    // Find and remove like
    const likeIndex = likes.findIndex(like => like.userId === userId && like.songId === songId);
    
    if (likeIndex === -1) {
      return res.status(400).json({
        status: 'error',
        message: 'You have not liked this song'
      });
    }
    
    likes.splice(likeIndex, 1);
    
    // Decrement song likes
    song.likes = Math.max(0, song.likes - 1);
    
    res.status(200).json({
      status: 'success',
      message: 'Song unliked successfully'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// Get liked songs
router.get('/user/liked', async (req, res) => {
  try {
    const userId = '1'; // Mock user ID
    const userLikes = likes.filter(like => like.userId === userId);
    const likedSongs = songs.filter(song => 
      userLikes.some(like => like.songId === song.id)
    );
    
    res.status(200).json({
      status: 'success',
      results: likedSongs.length,
      data: {
        songs: likedSongs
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