# 🎵 VIBEZ - Music Streaming Web Application

A modern, full-stack music streaming web application built with React and Node.js. VIBEZ provides a seamless music listening experience with features like playlists, recently played tracks, song suggestions, live lyrics and more.



## ✨ Features

### 🎶 Core Features
- **Music Streaming**: High-quality audio streaming with persistent audio player
- **Playlists**: Create, manage, and share custom playlists
- **Recently Played**: Automatic tracking of your listening history
- **Song Suggestions**: AI-powered recommendations based on your preferences
- **Library Management**: Organize your favorite songs and albums
- **Live Lyrics**: View synchronized lyrics while listening
- **Import Songs**: Upload and manage your personal music collection
- **Download**: Download your favorite tracks for offline listening

### 🎨 User Interface
- **Modern UI/UX**: Beautiful, responsive design with smooth animations
- **Dark Theme**: Eye-friendly dark mode interface
- **Persistent Player**: Audio player that stays accessible across all pages
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Interactive Elements**: Smooth transitions and animations powered by Framer Motion and GSAP

### 🔐 Authentication & User Management
- User registration and login
- Session management
- Protected routes
- User preferences storage

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **GSAP** - Advanced animation library
- **Axios** - HTTP client
- **FFmpeg** - Audio processing and metadata handling
- **React Hot Toast** - Toast notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (optional, currently using mock data)
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### External APIs
- **JioSaavn API** - Music data and streaming

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)

## 🚀 Installation

### 1. Navigate to Project Directory
```bash
cd VIBEZ
```

### 2. Install Frontend Dependencies
```bash
npm install
```

**Note**: If you encounter issues with native dependencies (like `iconv`), you can skip build scripts:
```bash
npm install --ignore-scripts
```

### 3. Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

## ⚙️ Configuration

### Environment Variables (Optional)

The application can run with mock data without database configuration. However, if you want to use a MongoDB database:

1. Create a `.env` file in the `backend` directory:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

2. Update the backend configuration in `backend/server.js` if needed.

## 🏃 Running the Project

### Development Mode

You need to run both the frontend and backend servers simultaneously.

#### Terminal 1 - Backend Server
```bash
cd backend
npm start
```

The backend server will start on `http://localhost:3000`

#### Terminal 2 - Frontend Server
```bash
npm run dev
```

The frontend server will start on `http://localhost:5173`

### Access the Application

Open your browser and navigate to: **http://localhost:5173**

### Alternative: Development with Auto-reload

For backend auto-reload (requires nodemon):
```bash
cd backend
npm run dev
```

## 📁 Project Structure

```
VIBEZ/
├── backend/                 # Backend server
│   ├── middleware/          # Authentication middleware
│   ├── models/              # Database models (User, Song, Playlist, Like)
│   ├── routes/              # API routes
│   │   ├── auth.js          # Authentication routes
│   │   ├── songs.js         # Song-related routes
│   │   └── playlists.js     # Playlist routes
│   └── server.js            # Express server entry point
│
├── public/                  # Static assets
│   ├── ffmpeg/              # FFmpeg core files
│   └── [images, gifs]       # Public images and assets
│
├── src/                     # Frontend source code
│   ├── api/                 # API utilities
│   ├── components/          # React components
│   │   ├── Home.jsx         # Home page
│   │   ├── Songs.jsx        # Songs listing
│   │   ├── Playlist.jsx     # Playlist management
│   │   ├── PersistentAudioPlayer.jsx  # Audio player
│   │   └── [other components]
│   ├── context/             # React Context providers
│   │   └── AudioPlayerContext.jsx
│   ├── utils/               # Utility functions
│   │   ├── audioUtils.js    # Audio processing utilities
│   │   └── audioUtils2.js   # Additional audio utilities
│   ├── App.jsx              # Main app component
│   └── main.jsx             # Entry point
│
├── index.html               # HTML template
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── package.json            # Frontend dependencies
```

## 🎯 Available Scripts

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run check-db` - Check MongoDB version compatibility

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Songs
- `GET /api/songs` - Get all songs
- `GET /api/songs/:id` - Get song by ID
- `GET /api/songs/:id/suggestions` - Get song suggestions

### Playlists
- `GET /api/playlists` - Get all playlists
- `POST /api/playlists` - Create playlist
- `GET /api/playlists/:id` - Get playlist by ID
- `PUT /api/playlists/:id` - Update playlist
- `DELETE /api/playlists/:id` - Delete playlist

## 🐛 Troubleshooting

### Common Issues

#### 1. CSP (Content Security Policy) Errors
If you see CSP violations in the console, the CSP has been configured in `index.html`. The current configuration allows:
- Media from HTTPS sources
- Connections to localhost and HTTPS APIs
- Inline scripts and styles (for development)

#### 2. Port Already in Use
If port 3000 or 5173 is already in use:
- **Backend**: Change `PORT` in `backend/.env` or `backend/server.js`
- **Frontend**: Update `vite.config.js` server port

#### 3. Module Not Found Errors
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# For backend
cd backend
rm -rf node_modules package-lock.json
npm install
```

#### 4. Native Module Build Errors
If you encounter errors with native modules (like `iconv`):
```bash
npm install --ignore-scripts
```

#### 5. Audio Playback Issues
- Ensure browser allows autoplay (may require user interaction)
- Check browser console for CORS or network errors
- Verify external API endpoints are accessible

#### 6. API 500 Errors
- Check if the external JioSaavn API is accessible
- Verify network connectivity
- Check backend server logs for detailed error messages

## 🔒 Security Notes

- The application uses Content Security Policy (CSP) headers for security
- Passwords are hashed using bcryptjs
- JWT tokens are used for authentication
- CORS is configured for cross-origin requests

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📝 License

ISC License

## 🙏 Acknowledgments

- JioSaavn API for music data
- All open-source contributors and libraries used in this project

## 📞 Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Enjoy your music with VIBEZ! 🎵**

