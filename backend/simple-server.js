const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Backend server is running!' });
});

// Auth routes
app.get('/api/auth/me', (req, res) => {
  res.json({
    status: 'success',
    data: {
      user: {
        id: '1',
        name: 'Demo User',
        email: 'demo@example.com'
      }
    }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email === 'demo@example.com' && password === 'password') {
    res.json({
      status: 'success',
      token: 'mock-jwt-token',
      data: {
        user: {
          id: '1',
          name: 'Demo User',
          email: 'demo@example.com'
        }
      }
    });
  } else {
    res.status(401).json({
      status: 'error',
      message: 'Incorrect email or password'
    });
  }
});

// Songs routes
app.get('/api/songs', (req, res) => {
  res.json({
    status: 'success',
    results: 3,
    data: {
      songs: [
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
      ]
    }
  });
});

// Playlists routes
app.get('/api/playlists', (req, res) => {
  res.json({
    status: 'success',
    results: 2,
    data: {
      playlists: [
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
      ]
    }
  });
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Simple server running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('- GET  /');
  console.log('- GET  /api/auth/me');
  console.log('- POST /api/auth/login');
  console.log('- GET  /api/songs');
  console.log('- GET  /api/playlists');
});
