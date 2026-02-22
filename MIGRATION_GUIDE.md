# Migration Guide: localStorage to MongoDB

This guide explains the changes made to migrate from localStorage to MongoDB for user-specific data.

## What Changed

### Backend Changes

1. **MongoDB Connection** (`backend/server.js`)
   - Added MongoDB connection using Mongoose
   - Connection string: `MONGODB_URI` environment variable or `mongodb://localhost:27017/vibez`

2. **New API Routes**
   - `/api/likes` - Manage liked songs (GET, POST, DELETE)
   - `/api/comments` - Manage reviews/comments (GET, POST, DELETE)

3. **Updated Models**
   - `User` model now stores:
     - `likedSongs`: Array of full song objects
     - `comments`: Array of comment objects with songId, text, timestamp

4. **Authentication**
   - Updated to use MongoDB instead of in-memory storage
   - JWT tokens now use MongoDB user IDs

### Frontend Changes

1. **New API Files**
   - `src/api/authApi.js` - Real authentication API
   - `src/api/likesApi.js` - Likes management API
   - `src/api/commentsApi.js` - Comments/reviews API

2. **Updated Components**
   - `Login.jsx` - Now uses real API
   - `Signup.jsx` - Now uses real API
   - `PersistentAudioPlayer.jsx` - Uses API for likes and comments

## Setup Instructions

### 1. Install MongoDB

**Option A: Local MongoDB**
```bash
# Windows (using Chocolatey)
choco install mongodb

# macOS (using Homebrew)
brew install mongodb-community

# Linux (Ubuntu/Debian)
sudo apt-get install mongodb
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get your connection string

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/vibez
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vibez?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_change_this
JWT_EXPIRES_IN=7d
```

### 3. Start MongoDB

**Local MongoDB:**
```bash
# Windows
net start MongoDB

# macOS/Linux
mongod
```

**MongoDB Atlas:** No local setup needed, just use the connection string.

### 4. Run the Application

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
npm run dev
```

## API Endpoints

### Likes API

- `GET /api/likes` - Get user's liked songs (requires auth)
- `POST /api/likes` - Add song to liked songs (requires auth)
  - Body: `{ song: {...song object...} }`
- `DELETE /api/likes/:songId` - Remove song from liked songs (requires auth)
- `GET /api/likes/check/:songId` - Check if song is liked (requires auth)

### Comments API

- `GET /api/comments/song/:songId` - Get all comments for a song (public)
- `POST /api/comments` - Add a comment/review (requires auth)
  - Body: `{ songId, text, songName, artistName }`
- `GET /api/comments/user` - Get user's comments (requires auth)
- `DELETE /api/comments/:commentId` - Delete a comment (requires auth)

## Data Migration

If you have existing data in localStorage, you can migrate it:

1. Export data from localStorage:
```javascript
// In browser console
const likedSongs = JSON.parse(localStorage.getItem('likeData') || '[]');
const comments = JSON.parse(localStorage.getItem('songComments') || '[]');
console.log(JSON.stringify({ likedSongs, comments }, null, 2));
```

2. After logging in, the app will automatically use MongoDB. Old localStorage data will be ignored.

## Troubleshooting

### MongoDB Connection Issues

1. **Check if MongoDB is running:**
   ```bash
   # Windows
   sc query MongoDB
   
   # macOS/Linux
   ps aux | grep mongod
   ```

2. **Check connection string:**
   - Ensure `MONGODB_URI` in `.env` is correct
   - For Atlas, check username/password and network access

3. **Check logs:**
   - Backend console will show connection status
   - Look for "✅ MongoDB connected successfully" or error messages

### Authentication Issues

1. **Token not found:**
   - Make sure you're logged in
   - Check if token exists: `localStorage.getItem('token')`

2. **401 Unauthorized:**
   - Token may be expired
   - Try logging out and logging back in

### Data Not Saving

1. **Check network tab:**
   - Look for API calls to `/api/likes` or `/api/comments`
   - Check for error responses

2. **Check backend logs:**
   - Look for error messages in the backend console

## Benefits of MongoDB

1. **User-Specific Data:** Each user has their own liked songs and reviews
2. **Persistent Storage:** Data survives browser cache clearing
3. **Cross-Device Sync:** Same account works across devices (when implemented)
4. **Scalability:** Can handle thousands of users
5. **Data Integrity:** Database ensures data consistency

## Next Steps

- [ ] Set up MongoDB (local or Atlas)
- [ ] Configure `.env` file
- [ ] Test login/signup
- [ ] Test liking songs
- [ ] Test adding reviews
- [ ] Verify data in MongoDB

