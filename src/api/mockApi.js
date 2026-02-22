// Mock API service that simulates backend responses
const mockUsers = [
  {
    id: '1',
    name: 'Demo User',
    email: 'demo@example.com',
    password: 'password' // In real app, this would be hashed
  }
];

const mockSongs = [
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

const mockPlaylists = [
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

const mockLikes = [];

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Auth API
export const authApi = {
  login: async (email, password) => {
    await delay(500); // Simulate network delay
    
    const user = mockUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
      const token = 'mock-jwt-token-' + Date.now();
      return {
        status: 'success',
        token,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email
          }
        }
      };
    } else {
      throw new Error('Incorrect email or password');
    }
  },

  signup: async (name, email, password) => {
    await delay(500);
    
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      throw new Error('Email already in use');
    }
    
    const newUser = {
      id: (mockUsers.length + 1).toString(),
      name,
      email,
      password
    };
    
    mockUsers.push(newUser);
    
    const token = 'mock-jwt-token-' + Date.now();
    return {
      status: 'success',
      token,
      data: {
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email
        }
      }
    };
  },

  getMe: async () => {
    await delay(300);
    const user = mockUsers[0]; // Return demo user
    return {
      status: 'success',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      }
    };
  }
};

// Songs API
export const songsApi = {
  getAll: async () => {
    await delay(300);
    return {
      status: 'success',
      results: mockSongs.length,
      data: {
        songs: mockSongs
      }
    };
  },

  getById: async (id) => {
    await delay(200);
    const song = mockSongs.find(s => s.id === id);
    
    if (!song) {
      throw new Error('Song not found');
    }
    
    return {
      status: 'success',
      data: {
        song
      }
    };
  },

  like: async (songId) => {
    await delay(200);
    const song = mockSongs.find(s => s.id === songId);
    
    if (!song) {
      throw new Error('Song not found');
    }
    
    const existingLike = mockLikes.find(like => like.songId === songId && like.userId === '1');
    if (existingLike) {
      throw new Error('You have already liked this song');
    }
    
    mockLikes.push({
      id: (mockLikes.length + 1).toString(),
      userId: '1',
      songId,
      createdAt: new Date()
    });
    
    song.likes += 1;
    
    return {
      status: 'success',
      message: 'Song liked successfully'
    };
  },

  unlike: async (songId) => {
    await delay(200);
    const song = mockSongs.find(s => s.id === songId);
    
    if (!song) {
      throw new Error('Song not found');
    }
    
    const likeIndex = mockLikes.findIndex(like => like.songId === songId && like.userId === '1');
    if (likeIndex === -1) {
      throw new Error('You have not liked this song');
    }
    
    mockLikes.splice(likeIndex, 1);
    song.likes = Math.max(0, song.likes - 1);
    
    return {
      status: 'success',
      message: 'Song unliked successfully'
    };
  },

  getLiked: async () => {
    await delay(300);
    const userLikes = mockLikes.filter(like => like.userId === '1');
    const likedSongs = mockSongs.filter(song => 
      userLikes.some(like => like.songId === song.id)
    );
    
    return {
      status: 'success',
      results: likedSongs.length,
      data: {
        songs: likedSongs
      }
    };
  }
};

// Playlists API
export const playlistsApi = {
  getAll: async () => {
    await delay(300);
    const userPlaylists = mockPlaylists.filter(playlist => playlist.userId === '1');
    
    return {
      status: 'success',
      results: userPlaylists.length,
      data: {
        playlists: userPlaylists
      }
    };
  },

  getById: async (id) => {
    await delay(200);
    const playlist = mockPlaylists.find(p => p.id === id);
    
    if (!playlist) {
      throw new Error('Playlist not found');
    }
    
    return {
      status: 'success',
      data: {
        playlist
      }
    };
  },

  create: async (name, description) => {
    await delay(300);
    
    const newPlaylist = {
      id: (mockPlaylists.length + 1).toString(),
      name,
      description: description || '',
      userId: '1',
      songs: [],
      coverImage: 'https://via.placeholder.com/300x300/1db954/ffffff?text=' + encodeURIComponent(name),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    mockPlaylists.push(newPlaylist);
    
    return {
      status: 'success',
      data: {
        playlist: newPlaylist
      }
    };
  },

  addSong: async (playlistId, songId) => {
    await delay(200);
    const playlist = mockPlaylists.find(p => p.id === playlistId);
    
    if (!playlist) {
      throw new Error('Playlist not found');
    }
    
    if (playlist.songs.includes(songId)) {
      throw new Error('Song is already in the playlist');
    }
    
    playlist.songs.push(songId);
    playlist.updatedAt = new Date();
    
    return {
      status: 'success',
      message: 'Song added to playlist successfully',
      data: {
        playlist
      }
    };
  },

  removeSong: async (playlistId, songId) => {
    await delay(200);
    const playlist = mockPlaylists.find(p => p.id === playlistId);
    
    if (!playlist) {
      throw new Error('Playlist not found');
    }
    
    const songIndex = playlist.songs.indexOf(songId);
    if (songIndex === -1) {
      throw new Error('Song is not in the playlist');
    }
    
    playlist.songs.splice(songIndex, 1);
    playlist.updatedAt = new Date();
    
    return {
      status: 'success',
      message: 'Song removed from playlist successfully',
      data: {
        playlist
      }
    };
  },

  delete: async (playlistId) => {
    await delay(200);
    const playlistIndex = mockPlaylists.findIndex(p => p.id === playlistId);
    
    if (playlistIndex === -1) {
      throw new Error('Playlist not found');
    }
    
    mockPlaylists.splice(playlistIndex, 1);
    
    return {
      status: 'success',
      message: 'Playlist deleted successfully'
    };
  }
};
