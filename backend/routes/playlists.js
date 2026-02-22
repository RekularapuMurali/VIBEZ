const express = require('express');
const router = express.Router();

// Mock playlists data
const playlists = [
  {
    id: '1',
    name: 'My Favorites',
    description: 'A collection of my favorite songs',
    userId: '1',
    songs: ['1', '2'],
    coverImage: 'https://via.placeholder.com/300x300/1db954/ffffff?text=My+Favorites',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    name: 'Workout Mix',
    description: 'Perfect for working out',
    userId: '1',
    songs: ['3'],
    coverImage: 'https://via.placeholder.com/300x300/1db954/ffffff?text=Workout+Mix',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Get all playlists
router.get('/', async (req, res) => {
  try {
    const userId = '1'; // Mock user ID
    const userPlaylists = playlists.filter(playlist => playlist.userId === userId);
    
    res.status(200).json({
      status: 'success',
      results: userPlaylists.length,
      data: {
        playlists: userPlaylists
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
router.get('/:id', async (req, res) => {
  try {
    const playlist = playlists.find(p => p.id === req.params.id);
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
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
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = '1'; // Mock user ID
    
    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a playlist name'
      });
    }
    
    const newPlaylist = {
      id: (playlists.length + 1).toString(),
      name,
      description: description || '',
      userId,
      songs: [],
      coverImage: 'https://via.placeholder.com/300x300/1db954/ffffff?text=' + encodeURIComponent(name),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    playlists.push(newPlaylist);
    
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

// Add song to playlist
router.post('/:id/songs', async (req, res) => {
  try {
    const { songId } = req.body;
    const playlistId = req.params.id;
    
    const playlist = playlists.find(p => p.id === playlistId);
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    if (!songId) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a song ID'
      });
    }
    
    if (playlist.songs.includes(songId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Song is already in the playlist'
      });
    }
    
    playlist.songs.push(songId);
    playlist.updatedAt = new Date();
    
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

// Remove song from playlist
router.delete('/:id/songs/:songId', async (req, res) => {
  try {
    const playlistId = req.params.id;
    const songId = req.params.songId;
    
    const playlist = playlists.find(p => p.id === playlistId);
    
    if (!playlist) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    const songIndex = playlist.songs.indexOf(songId);
    
    if (songIndex === -1) {
      return res.status(400).json({
        status: 'error',
        message: 'Song is not in the playlist'
      });
    }
    
    playlist.songs.splice(songIndex, 1);
    playlist.updatedAt = new Date();
    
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

// Delete playlist
router.delete('/:id', async (req, res) => {
  try {
    const playlistId = req.params.id;
    const playlistIndex = playlists.findIndex(p => p.id === playlistId);
    
    if (playlistIndex === -1) {
      return res.status(404).json({
        status: 'error',
        message: 'Playlist not found'
      });
    }
    
    playlists.splice(playlistIndex, 1);
    
    res.status(200).json({
      status: 'success',
      message: 'Playlist deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router; 